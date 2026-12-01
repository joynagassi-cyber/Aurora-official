import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { getIconifyAsset, permitDesignAssetRequest, searchDesignAssets } from './design-assets.mjs';

const host = '0.0.0.0';
const port = Number.parseInt(process.env.PORT || '3000', 10);
const distDirectory = resolve(process.cwd(), 'dist');
const indexFile = resolve(distDirectory, 'index.html');

if (!existsSync(indexFile)) {
  console.error('Missing dist/index.html. Run the production build before starting Aurora.');
  process.exit(1);
}

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function sendJson(response, statusCode, body) {
  const payload = JSON.stringify(body);
  response.writeHead(statusCode, {
    'Content-Length': Buffer.byteLength(payload),
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(payload);
}

async function readJson(request, maxBytes = 16_000) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBytes) throw new Error('Request body is too large.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}


function serveFile(request, response, filename, pathname) {
  const details = statSync(filename);
  response.writeHead(200, {
    'Content-Length': details.size,
    'Content-Type': contentTypes[extname(filename).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': pathname.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  createReadStream(filename).pipe(response);
}

const server = createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname);
  } catch {
    sendJson(response, 400, { error: 'Invalid request path.' });
    return;
  }

  if (pathname === '/healthz') {
    sendJson(response, 200, { status: 'ok', runtime: 'disabled', providerConfigured: false });
    return;
  }

  if (pathname === '/api/agnes/background' || pathname === '/api/copilotkit' || pathname.startsWith('/api/copilotkit/')) {
    sendJson(response, 503, { error: 'Agnes endpoints are disabled until server-side authentication and per-user quotas are configured.' });
    return;
  }

  if (pathname.startsWith('/api/design-assets/')) {
    const isSearch = pathname === '/api/design-assets/search';
    const isIcon = pathname === '/api/design-assets/icon';
    if (!isSearch && !isIcon) {
      sendJson(response, 404, { error: 'Design asset endpoint not found.' });
      return;
    }
    if ((isSearch && request.method !== 'GET') || (isIcon && request.method !== 'POST')) {
      sendJson(response, 405, { error: 'Method not allowed.' });
      return;
    }
    const key = request.socket.remoteAddress || 'unknown';
    if (!permitDesignAssetRequest(key)) {
      sendJson(response, 429, { error: 'Design asset search limit reached. Try again in one minute.' });
      return;
    }
    void (async () => {
      try {
        const url = new URL(request.url || '/', 'http://localhost');
        if (pathname === '/api/design-assets/search' && request.method === 'GET') {
          const result = await searchDesignAssets({
            source: url.searchParams.get('source') || 'iconify',
            query: url.searchParams.get('query') || '',
          });
          sendJson(response, 200, result);
          return;
        }
        if (pathname === '/api/design-assets/icon' && request.method === 'POST') {
          const body = await readJson(request, 8_000);
          if (typeof body.iconId !== 'string') throw new Error('Invalid Iconify icon ID.');
          const result = await getIconifyAsset({ iconId: body.iconId });
          sendJson(response, 200, result);
          return;
        }
        sendJson(response, 404, { error: 'Design asset endpoint not found.' });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Design asset request failed.';
        const badRequest = message.includes('must be') || message.includes('must contain') || message.includes('Unsupported design asset source') || message.includes('Invalid Iconify') || message.includes('Request body is too large') || message.includes('JSON');
        sendJson(response, badRequest ? 400 : 502, { error: message });
      }
    })();
    return;
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    sendJson(response, 405, { error: 'Method not allowed.' });
    return;
  }

  const requestedFile = resolve(distDirectory, `.${pathname}`);
  const isWithinDist = requestedFile === distDirectory || requestedFile.startsWith(`${distDirectory}${sep}`);
  if (!isWithinDist) {
    sendJson(response, 400, { error: 'Invalid request path.' });
    return;
  }

  if (existsSync(requestedFile) && statSync(requestedFile).isFile()) {
    serveFile(request, response, requestedFile, pathname);
    return;
  }

  if (pathname.startsWith('/api/')) {
    sendJson(response, 404, { error: 'API route not found.' });
    return;
  }

  serveFile(request, response, indexFile, '/index.html');
});

server.listen(port, host, () => {
  console.log(`Aurora listening on ${host}:${port}`);
  console.log('Agnes runtime disabled pending server-side authentication and per-user quotas.');
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
