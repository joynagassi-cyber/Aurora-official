import { clone, createDemoDocument, makeId, type GraphicDocument } from './model'

const STORAGE_KEY = 'miracraft.workspace.documents.v1'
let documents = loadDocuments()
const listeners = new Set<() => void>()

function loadDocuments(): GraphicDocument[] {
  if (typeof window === 'undefined') return [createDemoDocument()]
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as GraphicDocument[]
      if (Array.isArray(parsed) && parsed.every((item) => item && typeof item.id === 'string' && Array.isArray(item.pages))) return parsed
    }
  } catch { /* recover with a clearly labeled local demo project */ }
  const initial = [createDemoDocument()]
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial)) } catch { /* in-memory fallback */ }
  return initial
}

function publish(next: GraphicDocument[]) {
  documents = next
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(documents)) } catch { /* caller exposes the real save status */ }
  listeners.forEach((listener) => listener())
}

export function getWorkspaceDocuments() {
  return documents
}

export function subscribeWorkspaceDocuments(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getWorkspaceDocument(id?: string) {
  return documents.find((item) => item.id === id) ?? documents[0] ?? createDemoDocument()
}

export function saveWorkspaceDocument(document: GraphicDocument) {
  publish(documents.some((item) => item.id === document.id)
    ? documents.map((item) => item.id === document.id ? clone(document) : item)
    : [clone(document), ...documents])
}

export function createWorkspaceDocument(title = 'Nouveau projet') {
  const source = createDemoDocument()
  const document: GraphicDocument = {
    ...source,
    id: makeId('project'),
    title,
    revision: 1,
    updatedAt: new Date().toISOString(),
    pages: source.pages.map((page) => ({ ...page, id: makeId('page'), name: page.mode === 'brand' ? 'Identité' : 'Visuel', objects: page.objects.map((object) => ({ ...object, id: makeId('object') })) })),
  }
  publish([document, ...documents])
  return document
}

export function duplicateWorkspaceDocument(document: GraphicDocument, title?: string) {
  const copy = clone(document)
  copy.id = makeId('project')
  copy.title = title ?? `${document.title} — branche`
  copy.revision = 1
  copy.updatedAt = new Date().toISOString()
  copy.pages = copy.pages.map((page) => ({ ...page, id: makeId('page'), objects: page.objects.map((object) => ({ ...object, id: makeId('object') })) }))
  publish([copy, ...documents])
  return copy
}

export function removeWorkspaceDocument(id: string) {
  if (documents.length <= 1) return false
  publish(documents.filter((item) => item.id !== id))
  return true
}
