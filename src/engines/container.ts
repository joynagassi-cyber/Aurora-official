import { zipSync, unzipSync } from 'fflate';
import {
  PROJECT_SCHEMA_VERSION,
  ProjectManifestSchema,
  validateProjectManifest,
  type ProjectManifest,
} from './project.ts';

/**
 * Conteneur .miracraft : archive ZIP décrite par docs/miracraft/integration/project-format.md.
 * Module pur (octets en entrée, octets en sortie) : le stockage et l'écriture atomique
 * appartiennent à la couche appelante.
 */

export const MANIFEST_ENTRY = 'manifest.json';

export const CONTAINER_LIMITS = {
  maxProjectBytes: 512 * 1024 * 1024,
  maxEntryBytes: 256 * 1024 * 1024,
  maxEntries: 10_000,
} as const;

/** Horodatage figé : deux sauvegardes identiques doivent produire les mêmes octets (PF-001). */
const FIXED_MTIME = new Date(Date.UTC(1980, 0, 1));

const ENTRY_NAME = /^[a-z0-9._-]+(\/[a-z0-9._-]+)*\/?$/;

export type ContainerFiles = Map<string, Uint8Array>;

export class ContainerError extends Error {
  readonly errors: string[];

  constructor(errors: string[]) {
    super(errors.join(' ; '));
    this.name = 'ContainerError';
    this.errors = errors;
  }
}

export type PackResult = { bytes: Uint8Array; entries: string[]; warnings: string[] };

export type UnpackResult =
  | { ok: true; manifest: ProjectManifest; files: ContainerFiles; entries: string[]; warnings: string[]; readOnly: boolean }
  | { ok: false; errors: string[] };

export type ManifestRead =
  | { ok: true; manifest: ProjectManifest; schemaVersion: number }
  | { ok: false; errors: string[] };

export type UnpackOptions = {
  maxProjectBytes?: number;
  maxEntryBytes?: number;
  maxEntries?: number;
};

/** Nom d'entrée sûr : relatif, ASCII minuscule, sans `..` ni séparateur inverse (PF-003, PF-010). */
export function isSafeEntryName(name: string): boolean {
  if (!name || name.startsWith('/') || name.includes('\\') || name.includes('..')) return false;
  if (name === MANIFEST_ENTRY) return true;
  return ENTRY_NAME.test(name);
}

/**
 * Sauvegarde un projet : manifeste en `deflate`, documents natifs en `store`,
 * entrées triées et horodatage figé pour un résultat reproductible.
 */
export function packProject(manifestInput: unknown, files: ContainerFiles): PackResult {
  const validation = validateProjectManifest(manifestInput);
  if (!validation.ok) {
    throw new ContainerError(validation.errors);
  }
  const manifest = validation.manifest;

  const errors: string[] = [];
  const warnings: string[] = [];
  const referenced = new Set<string>();

  const binaryRecords = [
    ...manifest.documents.map((doc) => ({ path: doc.path, sha256: doc.sha256, bytes: doc.bytes, what: `document ${doc.id}` })),
    ...manifest.assets.map((asset) => ({ path: asset.path, sha256: asset.sha256, bytes: asset.bytes, what: `asset ${asset.id}` })),
    ...manifest.previews.map((preview) => ({ path: preview.path, sha256: preview.sha256, bytes: 0, what: `aperçu ${preview.id}` })),
  ];

  for (const record of binaryRecords) {
    referenced.add(record.path);
    if (!isSafeEntryName(record.path)) {
      errors.push(`${record.what} : chemin d'entrée invalide ${record.path}`);
      continue;
    }
    const data = files.get(record.path);
    if (!data) {
      errors.push(`${record.what} : octets absents pour ${record.path}`);
      continue;
    }
    if (data.byteLength > CONTAINER_LIMITS.maxEntryBytes) {
      errors.push(`${record.what} : ${data.byteLength} octets au-delà de la limite`);
      continue;
    }
    if (record.bytes > 0 && data.byteLength !== record.bytes) {
      errors.push(`${record.what} : taille ${data.byteLength} différente du manifeste (${record.bytes})`);
      continue;
    }
    const actual = sha256Hex(data);
    if (actual !== record.sha256) {
      errors.push(`${record.what} : empreinte ${actual.slice(0, 12)}… différente du manifeste (${record.sha256.slice(0, 12)}…)`);
    }
  }

  for (const path of files.keys()) {
    if (!referenced.has(path)) warnings.push(`fichier non référencé ignoré : ${path}`);
  }

  if (errors.length > 0) {
    throw new ContainerError(errors);
  }

  const manifestBytes = new TextEncoder().encode(`${JSON.stringify(manifest, null, 2)}\n`);
  const entries: Record<string, [Uint8Array, { level: 0 | 6; mtime: Date }]> = {
    [MANIFEST_ENTRY]: [manifestBytes, { level: 6, mtime: FIXED_MTIME }],
  };
  for (const path of [...referenced].sort()) {
    const data = files.get(path);
    if (data) entries[path] = [data, { level: 0, mtime: FIXED_MTIME }];
  }

  const bytes = zipSync(entries, { level: 6 });
  return { bytes, entries: Object.keys(entries), warnings };
}

/**
 * Ouvre un conteneur : tailles et noms contrôlés avant décompression, manifeste validé
 * avant toute ouverture de moteur, empreintes vérifiées (PF-003, PF-004, PF-005).
 */
export function unpackProject(input: Uint8Array, options: UnpackOptions = {}): UnpackResult {
  const maxProjectBytes = options.maxProjectBytes ?? CONTAINER_LIMITS.maxProjectBytes;
  const maxEntryBytes = options.maxEntryBytes ?? CONTAINER_LIMITS.maxEntryBytes;
  const maxEntries = options.maxEntries ?? CONTAINER_LIMITS.maxEntries;

  if (input.byteLength > maxProjectBytes) {
    return { ok: false, errors: [`conteneur de ${input.byteLength} octets au-delà de la limite ${maxProjectBytes}`] };
  }

  const errors: string[] = [];
  const names: string[] = [];
  let archive: Record<string, Uint8Array>;
  try {
    archive = unzipSync(input, {
      filter: (file) => {
        if (!isSafeEntryName(file.name)) {
          errors.push(`entrée refusée : ${file.name}`);
          return false;
        }
        if (names.length >= maxEntries) {
          errors.push(`plus de ${maxEntries} entrées`);
          return false;
        }
        if (file.originalSize > maxEntryBytes) {
          errors.push(`entrée ${file.name} : ${file.originalSize} octets au-delà de la limite`);
          return false;
        }
        names.push(file.name);
        return true;
      },
    });
  } catch (error) {
    return { ok: false, errors: [`archive ZIP illisible : ${(error as Error).message}`] };
  }
  if (errors.length > 0) return { ok: false, errors };

  const manifestBytes = archive[MANIFEST_ENTRY];
  if (!manifestBytes) return { ok: false, errors: ['manifest.json absent du conteneur'] };

  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(manifestBytes));
  } catch (error) {
    return { ok: false, errors: [`manifest.json illisible : ${(error as Error).message}`] };
  }

  const parsed = ProjectManifestSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.map((issue) => `${issue.path.join('.') || '<racine>'}: ${issue.message}`) };
  }
  // Majeure inconnue : lecture au mieux, écriture refusée (PF-008).
  const readOnly = parsed.data.schemaVersion !== PROJECT_SCHEMA_VERSION;
  const validation = validateProjectManifest(raw);
  if (!validation.ok) {
    const blocking = readOnly
      ? validation.errors.filter((error) => !error.startsWith('schemaVersion'))
      : validation.errors;
    if (blocking.length > 0) return { ok: false, errors: blocking };
  }
  const manifest = parsed.data;
  const warnings = validation.ok ? [...validation.warnings] : [];

  const files: ContainerFiles = new Map();
  const records = [
    ...manifest.documents.map((doc) => ({ path: doc.path, sha256: doc.sha256, bytes: doc.bytes, what: `document ${doc.id}` })),
    ...manifest.assets.map((asset) => ({ path: asset.path, sha256: asset.sha256, bytes: asset.bytes, what: `asset ${asset.id}` })),
    ...manifest.previews.map((preview) => ({ path: preview.path, sha256: preview.sha256, bytes: 0, what: `aperçu ${preview.id}` })),
  ];
  for (const record of records) {
    const data = archive[record.path];
    if (!data) {
      errors.push(`${record.what} : entrée ${record.path} absente`);
      continue;
    }
    if (record.bytes > 0 && data.byteLength !== record.bytes) {
      errors.push(`${record.what} : taille ${data.byteLength} différente du manifeste (${record.bytes})`);
      continue;
    }
    const actual = sha256Hex(data);
    if (actual !== record.sha256) {
      errors.push(`${record.what} : empreinte ${actual.slice(0, 12)}… différente du manifeste`);
      continue;
    }
    files.set(record.path, data);
  }
  if (errors.length > 0) return { ok: false, errors };

  const referenced = new Set(records.map((record) => record.path));
  for (const name of names) {
    if (name === MANIFEST_ENTRY || referenced.has(name) || name.endsWith('/')) continue;
    warnings.push(`entrée non référencée par le manifeste : ${name}`);
  }

  return { ok: true, manifest, files, entries: names, warnings, readOnly };
}

/**
 * Lit le manifeste seul : lister des projets ne doit pas échouer parce qu'un aperçu
 * est corrompu, et ne doit pas gonfler les documents natifs en mémoire.
 */
export function readManifest(input: Uint8Array): ManifestRead {
  let archive: Record<string, Uint8Array>;
  try {
    archive = unzipSync(input, { filter: (file) => file.name === MANIFEST_ENTRY });
  } catch (error) {
    return { ok: false, errors: [`archive ZIP illisible : ${(error as Error).message}`] };
  }
  const bytes = archive[MANIFEST_ENTRY];
  if (!bytes) return { ok: false, errors: ['manifest.json absent du conteneur'] };
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(bytes));
  } catch (error) {
    return { ok: false, errors: [`manifest.json illisible : ${(error as Error).message}`] };
  }
  const parsed = ProjectManifestSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => `${issue.path.join('.') || '<racine>'}: ${issue.message}`),
    };
  }
  return { ok: true, manifest: parsed.data, schemaVersion: parsed.data.schemaVersion };
}

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

/**
 * SHA-256 synchrone, sans dépendance : le même code sert au navigateur et aux tests,
 * et l'intégrité du conteneur ne dépend pas d'une API asynchrone.
 */
export function sha256Hex(data: Uint8Array): string {
  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const bitLength = data.length * 8;
  const padded = new Uint8Array((((data.length + 9 + 63) >> 6) << 6));
  padded.set(data);
  padded[data.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(bitLength / 0x100000000));
  view.setUint32(padded.length - 4, bitLength >>> 0);

  const w = new Uint32Array(64);
  for (let offset = 0; offset < padded.length; offset += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(offset + i * 4);
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i += 1) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + s1 + ch + K[i] + w[i]) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (s0 + maj) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }
    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + hh) >>> 0;
  }

  return [...h].map((word) => word.toString(16).padStart(8, '0')).join('');
}

function rotr(value: number, bits: number): number {
  return ((value >>> bits) | (value << (32 - bits))) >>> 0;
}
