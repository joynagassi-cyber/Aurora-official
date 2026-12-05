import { randomUUID } from 'node:crypto';
import { constants } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  packProject,
  readManifest,
  unpackProject,
  type ContainerFiles,
} from './container.ts';
import { ProjectManifestSchema, type ProjectManifest } from './project.ts';

/**
 * Stockage de projets `.miracraft` : écriture atomique, verrou de projet et
 * détection d'écriture concurrente (docs/miracraft/integration/project-format.md §5).
 */

export type ProjectStoreErrorCode = 'CONFLICT' | 'LOCKED' | 'NOT_FOUND' | 'INVALID';

export class ProjectStoreError extends Error {
  readonly code: ProjectStoreErrorCode;
  readonly details: string[];

  constructor(code: ProjectStoreErrorCode, message: string, details: string[] = []) {
    super(message);
    this.name = 'ProjectStoreError';
    this.code = code;
    this.details = details;
  }
}

export type ProjectSummary = {
  projectId: string;
  title: string;
  updatedAt: string;
  bytes: number;
};

export type StoredProject = {
  projectId: string;
  bytes: Uint8Array;
  manifest: ProjectManifest;
  files: ContainerFiles;
  readOnly: boolean;
  warnings: string[];
};

export type SaveInput = {
  manifest: ProjectManifest;
  files: ContainerFiles;
  /** `updatedAt` lu à l'ouverture : une valeur différente signale une écriture concurrente. */
  expectedUpdatedAt?: string;
};

export type SaveResult = {
  projectId: string;
  bytes: Uint8Array;
  updatedAt: string;
};

export interface ProjectStore {
  list(): Promise<ProjectSummary[]>;
  load(projectId: string): Promise<StoredProject>;
  save(input: SaveInput): Promise<SaveResult>;
  remove(projectId: string): Promise<void>;
}

const PROJECT_ID = /^prj_[A-Za-z0-9-]{4,64}$/;

export function assertProjectId(projectId: string): string {
  if (!PROJECT_ID.test(projectId)) {
    throw new ProjectStoreError('INVALID', `projectId invalide : ${projectId}`);
  }
  return projectId;
}

/**
 * Règles d'écriture communes à tous les stockages : le manifeste doit être valide,
 * l'horodatage doit avancer et l'écrivain doit connaître la version qu'il remplace.
 */
export function assertWritable(previous: ProjectManifest | null, next: unknown, expectedUpdatedAt?: string): ProjectManifest {
  const parsed = ProjectManifestSchema.safeParse(next);
  if (!parsed.success) {
    throw new ProjectStoreError(
      'INVALID',
      'manifeste invalide',
      parsed.error.issues.map((issue) => `${issue.path.join('.') || '<racine>'}: ${issue.message}`),
    );
  }
  const manifest = parsed.data;
  if (!previous) return manifest;

  if (expectedUpdatedAt && expectedUpdatedAt !== previous.updatedAt) {
    throw new ProjectStoreError(
      'CONFLICT',
      `écriture concurrente : version attendue ${expectedUpdatedAt}, version stockée ${previous.updatedAt}`,
      [previous.updatedAt, expectedUpdatedAt],
    );
  }
  if (Date.parse(manifest.updatedAt) <= Date.parse(previous.updatedAt)) {
    throw new ProjectStoreError(
      'CONFLICT',
      `updatedAt doit avancer : stocké ${previous.updatedAt}, nouveau ${manifest.updatedAt}`,
    );
  }
  return manifest;
}

/** Stockage en mémoire : même sémantique de conflit, sans verrou ni disque. */
export class MemoryProjectStore implements ProjectStore {
  private readonly projects = new Map<string, { bytes: Uint8Array; manifest: ProjectManifest }>();

  async list(): Promise<ProjectSummary[]> {
    return [...this.projects.entries()]
      .map(([projectId, project]) => ({
        projectId,
        title: project.manifest.title,
        updatedAt: project.manifest.updatedAt,
        bytes: project.bytes.byteLength,
      }))
      .sort((a, b) => a.projectId.localeCompare(b.projectId));
  }

  async load(projectId: string): Promise<StoredProject> {
    assertProjectId(projectId);
    const stored = this.projects.get(projectId);
    if (!stored) throw new ProjectStoreError('NOT_FOUND', `projet inconnu : ${projectId}`);
    const opened = unpackProject(stored.bytes);
    if (!opened.ok) throw new ProjectStoreError('INVALID', 'conteneur illisible', opened.errors);
    return {
      projectId,
      bytes: stored.bytes,
      manifest: opened.manifest,
      files: opened.files,
      readOnly: opened.readOnly,
      warnings: opened.warnings,
    };
  }

  async save(input: SaveInput): Promise<SaveResult> {
    const previous = this.projects.get(input.manifest.projectId)?.manifest ?? null;
    const manifest = assertWritable(previous, input.manifest, input.expectedUpdatedAt);
    const packed = packProject(manifest, input.files);
    this.projects.set(manifest.projectId, { bytes: packed.bytes, manifest });
    return { projectId: manifest.projectId, bytes: packed.bytes, updatedAt: manifest.updatedAt };
  }

  async remove(projectId: string): Promise<void> {
    assertProjectId(projectId);
    if (!this.projects.delete(projectId)) {
      throw new ProjectStoreError('NOT_FOUND', `projet inconnu : ${projectId}`);
    }
  }
}

export type FileProjectStoreOptions = {
  rootDir: string;
  /** Au-delà, un verrou laissé par un processus mort est repris. */
  staleLockMs?: number;
};

/**
 * Stockage sur disque : fichier temporaire dans le même répertoire, `fsync`, puis
 * renommage atomique ; un verrou `projectId.lock` sérialise les écrivains.
 */
export class FileProjectStore implements ProjectStore {
  private readonly rootDir: string;
  private readonly staleLockMs: number;

  constructor(options: FileProjectStoreOptions) {
    this.rootDir = options.rootDir;
    this.staleLockMs = options.staleLockMs ?? 30_000;
  }

  private projectFile(projectId: string): string {
    return path.join(this.rootDir, `${assertProjectId(projectId)}.miracraft`);
  }

  private lockFile(projectId: string): string {
    return path.join(this.rootDir, `${assertProjectId(projectId)}.lock`);
  }

  async list(): Promise<ProjectSummary[]> {
    await fs.mkdir(this.rootDir, { recursive: true });
    const names = await fs.readdir(this.rootDir);
    const summaries: ProjectSummary[] = [];
    for (const name of names.filter((entry) => entry.endsWith('.miracraft')).sort()) {
      const projectId = name.slice(0, -'.miracraft'.length);
      const bytes = new Uint8Array(await fs.readFile(path.join(this.rootDir, name)));
      const read = readManifest(bytes);
      if (!read.ok) continue;
      summaries.push({ projectId, title: read.manifest.title, updatedAt: read.manifest.updatedAt, bytes: bytes.byteLength });
    }
    return summaries;
  }

  async load(projectId: string): Promise<StoredProject> {
    const file = this.projectFile(projectId);
    let bytes: Uint8Array;
    try {
      bytes = new Uint8Array(await fs.readFile(file));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new ProjectStoreError('NOT_FOUND', `projet inconnu : ${projectId}`);
      }
      throw error;
    }
    const opened = unpackProject(bytes);
    if (!opened.ok) throw new ProjectStoreError('INVALID', `conteneur illisible : ${projectId}`, opened.errors);
    return {
      projectId,
      bytes,
      manifest: opened.manifest,
      files: opened.files,
      readOnly: opened.readOnly,
      warnings: opened.warnings,
    };
  }

  async save(input: SaveInput): Promise<SaveResult> {
    const projectId = assertProjectId(input.manifest.projectId);
    await fs.mkdir(this.rootDir, { recursive: true });
    const lock = this.lockFile(projectId);

    await this.acquireLock(lock, projectId);
    try {
      const previous = await this.readPreviousManifest(projectId);
      const manifest = assertWritable(previous, input.manifest, input.expectedUpdatedAt);
      const packed = packProject(manifest, input.files);
      await writeAtomic(this.projectFile(projectId), packed.bytes);
      return { projectId, bytes: packed.bytes, updatedAt: manifest.updatedAt };
    } finally {
      await fs.rm(lock, { force: true });
    }
  }

  async remove(projectId: string): Promise<void> {
    try {
      await fs.rm(this.projectFile(projectId));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new ProjectStoreError('NOT_FOUND', `projet inconnu : ${projectId}`);
      }
      throw error;
    }
  }

  private async readPreviousManifest(projectId: string): Promise<ProjectManifest | null> {
    try {
      const bytes = new Uint8Array(await fs.readFile(this.projectFile(projectId)));
      const read = readManifest(bytes);
      return read.ok ? read.manifest : null;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw error;
    }
  }

  private async acquireLock(lockPath: string, projectId: string): Promise<void> {
    const payload = JSON.stringify({ pid: process.pid, at: new Date().toISOString() });
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        await fs.writeFile(lockPath, payload, { flag: 'wx' });
        return;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
        const stat = await fs.stat(lockPath).catch(() => null);
        if (stat && Date.now() - stat.mtimeMs > this.staleLockMs) {
          await fs.rm(lockPath, { force: true });
          continue;
        }
        throw new ProjectStoreError('LOCKED', `projet verrouillé : ${projectId}`);
      }
    }
    throw new ProjectStoreError('LOCKED', `projet verrouillé : ${projectId}`);
  }
}

async function writeAtomic(target: string, bytes: Uint8Array): Promise<void> {
  const directory = path.dirname(target);
  const temporary = path.join(directory, `.${path.basename(target)}.${randomUUID()}.tmp`);
  const handle = await fs.open(temporary, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL);
  try {
    await handle.writeFile(bytes);
    await handle.sync();
  } catch (error) {
    await handle.close();
    await fs.rm(temporary, { force: true });
    throw error;
  }
  await handle.close();
  try {
    await fs.rename(temporary, target);
  } catch (error) {
    await fs.rm(temporary, { force: true });
    throw error;
  }
  // Le renommage n'est durable qu'une fois le répertoire synchronisé (POSIX).
  const dir = await fs.open(directory, 'r').catch(() => null);
  if (dir) {
    await dir.sync().catch(() => undefined);
    await dir.close();
  }
}
