import { packProject, sha256Hex, unpackProject } from './container.ts';
import type { ProjectManifest } from './project.ts';
import {
  assertProjectId,
  assertWritable,
  ProjectStoreError,
  type ProjectStore,
  type ProjectSummary,
  type SaveInput,
  type SaveResult,
  type StoredProject,
} from './project-store.ts';

/**
 * Stockage Supabase : la ligne de table est le point de commit, l'objet est
 * immuable et adressé par son empreinte (project-format.md §5).
 */

export type ProjectRow = {
  id: string;
  title: string;
  updated_at: string;
  revision: number;
  object_path: string;
  bytes: number;
  sha256: string;
  manifest: unknown;
};

export type ProjectBackend = {
  selectOne(projectId: string): Promise<ProjectRow | null>;
  listAll(): Promise<ProjectRow[]>;
  insertRow(row: ProjectRow): Promise<'inserted' | 'conflict'>;
  /** Ne doit modifier la ligne que si `expectedUpdatedAt` correspond encore. */
  updateRow(row: ProjectRow, expectedUpdatedAt: string): Promise<'updated' | 'conflict'>;
  deleteRow(projectId: string): Promise<boolean>;
  uploadObject(path: string, bytes: Uint8Array): Promise<void>;
  downloadObject(path: string): Promise<Uint8Array>;
  removeObject(path: string): Promise<void>;
};

export class SupabaseProjectStore implements ProjectStore {
  private readonly backend: ProjectBackend;

  constructor(backend: ProjectBackend) {
    this.backend = backend;
  }

  async list(): Promise<ProjectSummary[]> {
    const rows = await this.backend.listAll();
    return rows
      .map((row) => ({ projectId: row.id, title: row.title, updatedAt: row.updated_at, bytes: row.bytes }))
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0));
  }

  async load(projectId: string): Promise<StoredProject> {
    assertProjectId(projectId);
    const row = await this.backend.selectOne(projectId);
    if (!row) throw new ProjectStoreError('NOT_FOUND', `projet inconnu : ${projectId}`);

    const bytes = await this.backend.downloadObject(row.object_path);
    const digest = sha256Hex(bytes);
    if (digest !== row.sha256) {
      throw new ProjectStoreError('INVALID', `objet corrompu pour ${projectId}`, [
        `attendu ${row.sha256}`,
        `obtenu ${digest}`,
      ]);
    }
    const opened = unpackProject(bytes);
    if (!opened.ok) throw new ProjectStoreError('INVALID', `conteneur illisible : ${projectId}`, opened.errors);
    if (opened.manifest.updatedAt !== row.updated_at) {
      throw new ProjectStoreError('INVALID', `ligne et conteneur désynchronisés pour ${projectId}`, [
        `ligne ${row.updated_at}`,
        `conteneur ${opened.manifest.updatedAt}`,
      ]);
    }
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
    const previous = await this.backend.selectOne(projectId);
    const expected = input.expectedUpdatedAt ? normalizeInstant(input.expectedUpdatedAt) : undefined;
    const validated = assertWritable(previous ? (previous.manifest as ProjectManifest) : null, input.manifest, expected);
    // La ligne et le conteneur doivent porter exactement la même chaîne d'horodatage.
    const manifest: ProjectManifest = { ...validated, updatedAt: normalizeInstant(validated.updatedAt) };

    const packed = packProject(manifest, input.files);
    const sha256 = sha256Hex(packed.bytes);
    // Objet immuable et adressé par le contenu : réécrire le même projet ne crée
    // pas de doublon, et un conflit de ligne laisse simplement un objet partagé.
    const objectPath = objectPathFor(projectId, sha256);
    await this.backend.uploadObject(objectPath, packed.bytes);

    const row: ProjectRow = {
      id: projectId,
      title: manifest.title,
      updated_at: normalizeInstant(manifest.updatedAt),
      revision: (previous?.revision ?? 0) + 1,
      object_path: objectPath,
      bytes: packed.bytes.byteLength,
      sha256,
      manifest,
    };

    const outcome = previous
      ? await this.backend.updateRow(row, previous.updated_at)
      : await this.backend.insertRow(row);

    if (outcome === 'conflict') {
      throw new ProjectStoreError('CONFLICT', `écriture concurrente sur ${projectId}`, [
        `version stockée ${previous?.updated_at ?? 'aucune'}`,
      ]);
    }
    return { projectId, bytes: packed.bytes, updatedAt: row.updated_at };
  }

  async remove(projectId: string): Promise<void> {
    assertProjectId(projectId);
    const row = await this.backend.selectOne(projectId);
    if (!row) throw new ProjectStoreError('NOT_FOUND', `projet inconnu : ${projectId}`);
    // La ligne disparaît d'abord : un lecteur voit NOT_FOUND, jamais un objet manquant.
    const deleted = await this.backend.deleteRow(projectId);
    if (!deleted) throw new ProjectStoreError('NOT_FOUND', `projet inconnu : ${projectId}`);
    await this.backend.removeObject(row.object_path);
  }
}

export function objectPathFor(projectId: string, sha256: string): string {
  return `${assertProjectId(projectId)}/${sha256}.miracraft`;
}

/** Les horodatages sont comparés comme des chaînes : les normaliser en UTC. */
export function normalizeInstant(value: string): string {
  const time = Date.parse(value);
  if (Number.isNaN(time)) throw new ProjectStoreError('INVALID', `horodatage invalide : ${value}`);
  return new Date(time).toISOString();
}
