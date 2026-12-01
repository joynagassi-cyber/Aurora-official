import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { getIconifyAsset, permitDesignAssetRequest, searchDesignAssets } from './server/design-assets.mjs'

const API_PATH = '/api/copilotkit'
const BACKGROUND_PATH = '/api/agnes/background'
const DESIGN_ASSET_PATH = '/api/design-assets'

function sendJson(response: import('node:http').ServerResponse, status: number, body: unknown) {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')
  response.end(JSON.stringify(body))
}

async function readJson(request: import('node:http').IncomingMessage, maxBytes = 8_000) {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size > maxBytes) throw new Error('Request body is too large.')
    chunks.push(Buffer.from(chunk))
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>
}

function apiSafetyPlugin(): Plugin {
  return {
    name: 'aurora-api-safety',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const requestUrl = new URL(request.url || '/', 'http://localhost')
        const pathname = requestUrl.pathname
        if (pathname === BACKGROUND_PATH || pathname === API_PATH || pathname.startsWith(`${API_PATH}/`)) {
          sendJson(response, 503, { error: 'Agnes endpoints are disabled until server-side authentication and per-user quotas are configured.' })
          return
        }
        if (!pathname.startsWith(`${DESIGN_ASSET_PATH}/`)) { next(); return }
        const isSearch = pathname === `${DESIGN_ASSET_PATH}/search`
        const isIcon = pathname === `${DESIGN_ASSET_PATH}/icon`
        if (!isSearch && !isIcon) { sendJson(response, 404, { error: 'Design asset endpoint not found.' }); return }
        if ((isSearch && request.method !== 'GET') || (isIcon && request.method !== 'POST')) { sendJson(response, 405, { error: 'Method not allowed.' }); return }
        const key = request.socket.remoteAddress || 'unknown'
        if (!permitDesignAssetRequest(key)) { sendJson(response, 429, { error: 'Design asset search limit reached. Try again in one minute.' }); return }
        void (async () => {
          try {
            if (isSearch) {
              const result = await searchDesignAssets({ source: requestUrl.searchParams.get('source') || 'iconify', query: requestUrl.searchParams.get('query') || '' })
              sendJson(response, 200, result)
              return
            }
            const body = await readJson(request)
            if (typeof body.iconId !== 'string') throw new Error('Invalid Iconify icon ID.')
            const result = await getIconifyAsset({ iconId: body.iconId })
            sendJson(response, 200, result)
          } catch (error) {
            const message = error instanceof Error ? error.message : 'Design asset request failed.'
            const badRequest = message.includes('must be') || message.includes('must contain') || message.includes('Unsupported design asset source') || message.includes('Invalid Iconify') || message.includes('too large') || message.includes('JSON')
            sendJson(response, badRequest ? 400 : 502, { error: message })
          }
        })()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), apiSafetyPlugin()],
  server: { host: '0.0.0.0', allowedHosts: true },
  preview: { host: '0.0.0.0', allowedHosts: true },
})
