import { nanoid } from 'nanoid'
import type { Project } from '../types'

const STORAGE_KEY = 'aurora.projects.v1'

export interface ProjectStore {
  list(): Project[]
  get(id: string): Project | undefined
  create(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Project
  rename(id: string, title: string): void
  touch(id: string): void
  remove(id: string): void
}

const seedProjects: Project[] = [
  { id: 'demo-story', typeId: 'graphics', formatId: 'story', title: 'Story de lancement', createdAt: '2026-11-27T10:00:00.000Z', updatedAt: '2026-11-29T14:20:00.000Z', thumbSeed: 1 },
  { id: 'demo-logo', typeId: 'logos', startId: 'logo-sq', title: 'Aurora — Identité visuelle', createdAt: '2026-11-24T09:00:00.000Z', updatedAt: '2026-11-28T11:35:00.000Z', thumbSeed: 2 },
  { id: 'demo-motion', typeId: 'logomotion', startId: 'lm-16-9', title: 'Signature animée', createdAt: '2026-11-21T08:00:00.000Z', updatedAt: '2026-11-26T16:10:00.000Z', thumbSeed: 3 },
]

type Listener = () => void
let snapshot: Project[] = loadInitialProjects()
const listeners = new Set<Listener>()

function loadInitialProjects(): Project[] {
  if (typeof window === 'undefined') return seedProjects
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const projects = JSON.parse(raw) as Project[]
      if (Array.isArray(projects)) {
        const migrated = projects.map((project) => project.id === 'demo-logo' ? { ...project, title: 'Aurora — Identité visuelle' } : project)
        if (JSON.stringify(migrated) !== raw) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated))
        return migrated
      }
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedProjects))
  } catch {
    // A corrupt or unavailable localStorage value falls back to the in-memory demo set.
  }
  return seedProjects
}

function publish(projects: Project[]) {
  snapshot = projects
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
  } catch {
    // Keep the in-memory session usable if browser storage is unavailable.
  }
  listeners.forEach((listener) => listener())
}

export const projectStore: ProjectStore = {
  list: () => [...snapshot].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  get: (id) => snapshot.find((project) => project.id === id),
  create: (input) => {
    const now = new Date().toISOString()
    const project: Project = { ...input, id: nanoid(), createdAt: now, updatedAt: now }
    publish([project, ...snapshot])
    return project
  },
  rename: (id, title) => publish(snapshot.map((project) => project.id === id ? { ...project, title, updatedAt: new Date().toISOString() } : project)),
  touch: (id) => publish(snapshot.map((project) => project.id === id ? { ...project, updatedAt: new Date().toISOString() } : project)),
  remove: (id) => publish(snapshot.filter((project) => project.id !== id)),
}

export const subscribeProjects = (listener: Listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getProjectsSnapshot = () => snapshot
