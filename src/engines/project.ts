import { z } from 'zod';
import { EngineIdSchema } from './contract.ts';

/** Conteneur .miracraft. Voir docs/miracraft/integration/project-format.md. */
export const PROJECT_SCHEMA_VERSION = 1;

export const PROJECT_ROOTS = {
  composition: 'composition',
  raster: 'raster',
  vector: 'vector',
  assets: 'assets',
  previews: 'previews',
} as const;

export type DocumentRole = keyof Pick<typeof PROJECT_ROOTS, 'composition' | 'raster' | 'vector'>;

/** Un rôle documentaire impose son moteur : c'est la règle de spécialisation d'ADR-031. */
export const ROLE_ENGINE: Record<DocumentRole, 'figcraft' | 'photocraft' | 'vectorcraft'> = {
  composition: 'figcraft',
  raster: 'photocraft',
  vector: 'vectorcraft',
};

const ProjectIdSchema = z
  .string()
  .regex(/^prj_[A-Za-z0-9-]{4,64}$/, 'projectId attendu au format prj_<identifiant>');

const TimestampSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/, 'horodatage UTC ISO-8601 attendu');

const Sha256Schema = z.string().regex(/^[0-9a-f]{64}$/, 'sha256 attendu en hexadécimal minuscule');

export const ProjectPathSchema = z
  .string()
  .min(1)
  .max(240)
  .regex(/^[a-z0-9._-]+(\/[a-z0-9._-]+)*$/, 'chemin relatif normalisé attendu')
  .refine((value) => !value.startsWith('/'), 'chemin absolu interdit')
  .refine((value) => !value.split('/').includes('..'), 'chemin remontant interdit')
  .refine((value) => !value.includes('\\'), 'séparateur inverse interdit');

const ProvenanceSchema = z.object({
  origin: z.enum(['user', 'generated', 'derived', 'imported']),
  attribution: z.string().max(400).optional(),
  license: z.string().max(120).optional(),
});

export const EngineRecordSchema = z.object({
  id: EngineIdSchema,
  version: z.string().min(1).max(40),
  commit: z.string().min(7).max(40),
  craftLibsRev: z.string().regex(/^[0-9a-f]{7,40}$/, 'révision craft-libs invalide'),
});

export const DocumentRecordSchema = z.object({
  id: z.string().min(3).max(120),
  engine: EngineIdSchema,
  role: z.enum(['composition', 'raster', 'vector']),
  path: ProjectPathSchema,
  schemaVersion: z.string().min(1).max(40),
  sha256: Sha256Schema,
  bytes: z.number().int().positive(),
});

export const LinkRecordSchema = z.object({
  id: z.string().min(3).max(120),
  documentId: z.string().min(3).max(120),
  compositionNodeId: z.string().min(1).max(120),
  previewAssetId: z.string().min(3).max(120).optional(),
  label: z.string().max(160).optional(),
});

export const AssetRecordSchema = z.object({
  id: z.string().min(3).max(120),
  path: ProjectPathSchema,
  mimeType: z.string().min(1).max(120),
  sha256: Sha256Schema,
  bytes: z.number().int().positive(),
  provenance: ProvenanceSchema.optional(),
});

export const PreviewRecordSchema = z.object({
  id: z.string().min(3).max(120),
  path: ProjectPathSchema,
  sha256: Sha256Schema,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  format: z.enum(['png', 'webp', 'jpeg']),
});

export const ProjectManifestSchema = z.object({
  schemaVersion: z.number().int().positive(),
  projectId: ProjectIdSchema,
  title: z.string().min(1).max(160),
  createdAt: TimestampSchema,
  updatedAt: TimestampSchema,
  canvas: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
    unit: z.enum(['px', 'mm']),
    colorProfile: z.string().min(1).max(60),
  }),
  engines: z.array(EngineRecordSchema).min(1),
  documents: z.array(DocumentRecordSchema).min(1),
  links: z.array(LinkRecordSchema).default([]),
  assets: z.array(AssetRecordSchema).default([]),
  previews: z.array(PreviewRecordSchema).default([]),
});

export type ProjectManifest = z.infer<typeof ProjectManifestSchema>;
export type DocumentRecord = z.infer<typeof DocumentRecordSchema>;
export type LinkRecord = z.infer<typeof LinkRecordSchema>;

export type ManifestValidation =
  | { ok: true; manifest: ProjectManifest; warnings: string[] }
  | { ok: false; errors: string[] };

export function isSafeProjectPath(path: string): boolean {
  return ProjectPathSchema.safeParse(path).success;
}

export function assertSafeProjectPath(path: string): string {
  return ProjectPathSchema.parse(path);
}

export function documentRootForRole(role: DocumentRole): string {
  return `${PROJECT_ROOTS[role]}/`;
}

/**
 * Valide le manifeste et les invariants du conteneur : une composition unique,
 * cohérence rôle/moteur, unicité des identifiants et des chemins, liens résolus.
 * Aucun document natif n'est ouvert ici ; c'est un contrôle de structure.
 */
export function validateProjectManifest(input: unknown): ManifestValidation {
  const parsed = ProjectManifestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => `${issue.path.join('.') || '<racine>'}: ${issue.message}`),
    };
  }

  const manifest = parsed.data;
  const errors: string[] = [];
  const warnings: string[] = [];

  if (manifest.schemaVersion !== PROJECT_SCHEMA_VERSION) {
    errors.push(`schemaVersion ${manifest.schemaVersion} non supportée (attendu ${PROJECT_SCHEMA_VERSION})`);
  }

  const compositions = manifest.documents.filter((doc) => doc.role === 'composition');
  if (compositions.length !== 1) {
    errors.push(`exactement une composition attendue, ${compositions.length} trouvée(s)`);
  }

  const seenIds = new Set<string>();
  const seenPaths = new Set<string>();
  const allRecords: { id: string; path: string }[] = [
    ...manifest.documents,
    ...manifest.assets,
    ...manifest.previews,
    ...manifest.links.map((link) => ({ id: link.id, path: '' })),
  ];
  for (const record of allRecords) {
    if (seenIds.has(record.id)) errors.push(`identifiant dupliqué : ${record.id}`);
    seenIds.add(record.id);
    if (!record.path) continue;
    if (seenPaths.has(record.path)) errors.push(`chemin dupliqué : ${record.path}`);
    seenPaths.add(record.path);
  }

  const engines = new Set(manifest.engines.map((engine) => engine.id));
  for (const doc of manifest.documents) {
    if (!engines.has(doc.engine)) {
      errors.push(`document ${doc.id} : moteur ${doc.engine} absent de engines`);
    }
    const expectedEngine = ROLE_ENGINE[doc.role];
    if (doc.engine !== expectedEngine) {
      errors.push(`document ${doc.id} : rôle ${doc.role} exige le moteur ${expectedEngine}`);
    }
    const root = documentRootForRole(doc.role);
    if (!doc.path.startsWith(root)) {
      errors.push(`document ${doc.id} : chemin hors de ${root}`);
    }
  }

  const documentIds = new Set(manifest.documents.map((doc) => doc.id));
  const assetIds = new Set(manifest.assets.map((asset) => asset.id));
  for (const link of manifest.links) {
    if (!documentIds.has(link.documentId)) {
      errors.push(`lien ${link.id} : document ${link.documentId} absent (lien orphelin)`);
    }
    if (link.previewAssetId && !assetIds.has(link.previewAssetId)) {
      errors.push(`lien ${link.id} : aperçu ${link.previewAssetId} absent`);
    }
  }

  for (const preview of manifest.previews) {
    if (!preview.path.startsWith(`${PROJECT_ROOTS.previews}/`)) {
      errors.push(`aperçu ${preview.id} : chemin hors de ${PROJECT_ROOTS.previews}/`);
    }
  }
  for (const asset of manifest.assets) {
    if (!asset.path.startsWith(`${PROJECT_ROOTS.assets}/`) && !asset.path.startsWith(`${PROJECT_ROOTS.previews}/`)) {
      errors.push(`asset ${asset.id} : chemin hors de assets/ ou previews/`);
    }
  }

  if (Date.parse(manifest.updatedAt) < Date.parse(manifest.createdAt)) {
    errors.push('updatedAt antérieur à createdAt');
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, manifest, warnings };
}
