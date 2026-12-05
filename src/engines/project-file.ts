import { packProject, unpackProject, type ContainerFiles } from './container.ts';
import type { ProjectManifest } from './project.ts';

/**
 * Opérations de fichier `.miracraft` côté application : ouvrir un conteneur choisi
 * par l'utilisateur, l'inspecter et le retélécharger sans passer par un moteur.
 */

export type OpenedProject = {
  manifest: ProjectManifest;
  files: ContainerFiles;
  readOnly: boolean;
  warnings: string[];
  bytes: number;
};

export type OpenProjectResult = { ok: true; project: OpenedProject } | { ok: false; errors: string[] };

export type ProjectRow = { label: string; value: string };

export function openProjectContainer(bytes: Uint8Array): OpenProjectResult {
  if (bytes.byteLength === 0) return { ok: false, errors: ['fichier vide'] };
  const opened = unpackProject(bytes);
  if (!opened.ok) return { ok: false, errors: opened.errors };
  return {
    ok: true,
    project: {
      manifest: opened.manifest,
      files: opened.files,
      readOnly: opened.readOnly,
      warnings: opened.warnings,
      bytes: bytes.byteLength,
    },
  };
}

export function saveProjectContainer(project: OpenedProject): { fileName: string; bytes: Uint8Array } {
  const packed = packProject(project.manifest, project.files);
  return { fileName: projectDownloadName(project.manifest), bytes: packed.bytes };
}

export function projectDownloadName(manifest: Pick<ProjectManifest, 'title' | 'projectId'>): string {
  return `${slugify(manifest.title) || slugify(manifest.projectId) || 'projet'}.miracraft`;
}

/** Nom de fichier ASCII minuscule, sans accent ni espace (règle §2 du format). */
export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function describeProject(manifest: ProjectManifest): ProjectRow[] {
  const canvas = `${formatNumber(manifest.canvas.width)} × ${formatNumber(manifest.canvas.height)} ${manifest.canvas.unit} · ${manifest.canvas.colorProfile}`;
  const engines = manifest.engines.map((engine) => `${engine.id} ${engine.version}`).join(', ');
  const roles = countBy(manifest.documents.map((document) => document.role));
  const documents = `${manifest.documents.length} (${roles})`;
  return [
    { label: 'Titre', value: manifest.title },
    { label: 'Canvas', value: canvas },
    { label: 'Moteurs', value: engines },
    { label: 'Documents', value: documents },
    { label: 'Liens', value: String(manifest.links.length) },
    { label: 'Assets', value: String(manifest.assets.length) },
    { label: 'Aperçus', value: String(manifest.previews.length) },
    { label: 'Modifié le', value: manifest.updatedAt },
  ];
}

function countBy(values: string[]): string {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()].map(([role, count]) => `${count} ${role}`).join(', ');
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}
