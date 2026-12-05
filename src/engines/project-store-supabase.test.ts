import test from 'node:test';
import assert from 'node:assert/strict';
import { sha256Hex, type ContainerFiles } from './container.ts';
import { ProjectManifestSchema, type ProjectManifest } from './project.ts';
import { ProjectStoreError } from './project-store.ts';
import {
  SupabaseProjectStore,
  normalizeInstant,
  objectPathFor,
  type ProjectBackend,
  type ProjectRow,
} from './project-store-supabase.ts';
import { createSupabaseBackend, type SupabaseClientLike, type SupabaseQueryLike } from './supabase-backend.ts';

const COMPOSITION = new TextEncoder().encode('figcraft-native-document-v1');

function manifest(overrides: Record<string, unknown> = {}): ProjectManifest {
  return ProjectManifestSchema.parse({
    schemaVersion: 1,
    projectId: 'prj_01J8Z4K2',
    title: 'Affiche concert',
    createdAt: '2026-12-04T17:00:00Z',
    updatedAt: '2026-12-04T17:10:00Z',
    canvas: { width: 2480, height: 3508, unit: 'px', colorProfile: 'srgb' },
    engines: [
      { id: 'figcraft', version: '0.19.0', commit: '113ad665e38b', craftLibsRev: 'd45308b704a4c60e3538c38294b911ba6fa514f0' },
    ],
    documents: [
      {
        id: 'doc_comp',
        engine: 'figcraft',
        role: 'composition',
        path: 'composition/main.figcraft',
        schemaVersion: '1',
        sha256: sha256Hex(COMPOSITION),
        bytes: COMPOSITION.byteLength,
      },
    ],
    links: [],
    assets: [],
    previews: [],
    ...overrides,
  });
}

function files(): ContainerFiles {
  return new Map([['composition/main.figcraft', COMPOSITION]]);
}

class FakeBackend implements ProjectBackend {
  rows = new Map<string, ProjectRow>();
  objects = new Map<string, Uint8Array>();
  uploads = 0;

  async selectOne(projectId: string) {
    return this.rows.get(projectId) ?? null;
  }
  async listAll() {
    return [...this.rows.values()];
  }
  async insertRow(row: ProjectRow) {
    if (this.rows.has(row.id)) return 'conflict' as const;
    this.rows.set(row.id, structuredClone(row));
    return 'inserted' as const;
  }
  async updateRow(row: ProjectRow, expectedUpdatedAt: string) {
    const current = this.rows.get(row.id);
    if (!current || current.updated_at !== expectedUpdatedAt) return 'conflict' as const;
    this.rows.set(row.id, structuredClone(row));
    return 'updated' as const;
  }
  async deleteRow(projectId: string) {
    return this.rows.delete(projectId);
  }
  async uploadObject(path: string, bytes: Uint8Array) {
    this.uploads += 1;
    this.objects.set(path, bytes);
  }
  async downloadObject(path: string) {
    const object = this.objects.get(path);
    if (!object) throw new Error(`objet absent : ${path}`);
    return object;
  }
  async removeObject(path: string) {
    this.objects.delete(path);
  }
}

async function rejectsWith(promise: Promise<unknown>, code: string, pattern?: RegExp) {
  try {
    await promise;
  } catch (error) {
    assert.ok(error instanceof ProjectStoreError, `erreur inattendue : ${error}`);
    assert.equal(error.code, code);
    if (pattern) assert.match(error.message, pattern);
    return error;
  }
  throw new Error(`aucune erreur levée, ${code} attendue`);
}

test('sauvegarde puis relecture via un backend Supabase', async () => {
  const backend = new FakeBackend();
  const store = new SupabaseProjectStore(backend);
  const saved = await store.save({ manifest: manifest(), files: files() });

  assert.equal(saved.updatedAt, '2026-12-04T17:10:00.000Z');
  const row = backend.rows.get('prj_01J8Z4K2');
  assert.ok(row);
  assert.equal(row.revision, 1);
  assert.equal(row.object_path, objectPathFor('prj_01J8Z4K2', sha256Hex(saved.bytes)));
  assert.deepEqual([...backend.objects.keys()], [row.object_path]);

  const loaded = await store.load('prj_01J8Z4K2');
  assert.equal(sha256Hex(loaded.bytes), sha256Hex(saved.bytes));
  assert.equal(loaded.manifest.title, 'Affiche concert');
  assert.equal(loaded.readOnly, false);
});

test('chaque révision a son objet adressé par contenu, sans écrasement', async () => {
  const backend = new FakeBackend();
  const store = new SupabaseProjectStore(backend);
  const first = await store.save({ manifest: manifest(), files: files() });
  const firstPath = backend.rows.get('prj_01J8Z4K2')!.object_path;
  assert.equal(firstPath, objectPathFor('prj_01J8Z4K2', sha256Hex(first.bytes)));

  await store.save({
    manifest: manifest({ updatedAt: '2026-12-04T18:00:00Z' }),
    files: files(),
    expectedUpdatedAt: '2026-12-04T17:10:00.000Z',
  });
  const secondPath = backend.rows.get('prj_01J8Z4K2')!.object_path;
  assert.notEqual(secondPath, firstPath, 'un conteneur différent a une empreinte différente');
  assert.deepEqual([...backend.objects.keys()].sort(), [firstPath, secondPath].sort(), 'l\'ancien objet reste intact');
  assert.equal(backend.rows.get('prj_01J8Z4K2')?.revision, 2);
  assert.equal((await store.load('prj_01J8Z4K2')).manifest.updatedAt, '2026-12-04T18:00:00.000Z');
});

test('une écriture concurrente est refusée sans toucher la ligne', async () => {
  const backend = new FakeBackend();
  const store = new SupabaseProjectStore(backend);
  await store.save({ manifest: manifest(), files: files() });
  const before = structuredClone(backend.rows.get('prj_01J8Z4K2'));

  await rejectsWith(
    store.save({
      manifest: manifest({ title: 'Écrasé', updatedAt: '2026-12-04T18:00:00Z' }),
      files: new Map([['composition/main.figcraft', new TextEncoder().encode('autre contenu')]]),
      expectedUpdatedAt: '2026-12-04T16:00:00.000Z',
    }),
    'CONFLICT',
    /écriture concurrente/,
  );
  assert.deepEqual(backend.rows.get('prj_01J8Z4K2'), before);
  assert.equal((await store.load('prj_01J8Z4K2')).manifest.title, 'Affiche concert');
});

test('la casse de la ligne (CAS) protège même sans expectedUpdatedAt', async () => {
  const backend = new FakeBackend();
  const store = new SupabaseProjectStore(backend);
  await store.save({ manifest: manifest(), files: files() });

  // Un autre écrivain modifie la ligne entre la lecture et l'écriture.
  const originalUpdate = backend.updateRow.bind(backend);
  backend.updateRow = async () => {
    backend.rows.get('prj_01J8Z4K2')!.updated_at = '2026-12-04T19:00:00.000Z';
    return originalUpdate(backend.rows.get('prj_01J8Z4K2')!, '2026-12-04T17:10:00.000Z');
  };

  await rejectsWith(
    store.save({ manifest: manifest({ updatedAt: '2026-12-04T20:00:00Z' }), files: files() }),
    'CONFLICT',
  );
});

test('updatedAt doit avancer et le projectId est validé', async () => {
  const backend = new FakeBackend();
  const store = new SupabaseProjectStore(backend);
  await store.save({ manifest: manifest(), files: files() });
  await rejectsWith(store.save({ manifest: manifest(), files: files() }), 'CONFLICT', /updatedAt doit avancer/);
  await rejectsWith(store.load('../evil'), 'INVALID');
});

test('un objet dont l\'empreinte ne correspond pas est refusé', async () => {
  const backend = new FakeBackend();
  const store = new SupabaseProjectStore(backend);
  const saved = await store.save({ manifest: manifest(), files: files() });
  const row = backend.rows.get('prj_01J8Z4K2')!;
  const tampered = new Uint8Array(saved.bytes);
  tampered[40] = tampered[40] ^ 0xff;
  backend.objects.set(row.object_path, tampered);

  await rejectsWith(store.load('prj_01J8Z4K2'), 'INVALID', /corrompu/);
});

test('une ligne désynchronisée du conteneur est refusée', async () => {
  const backend = new FakeBackend();
  const store = new SupabaseProjectStore(backend);
  await store.save({ manifest: manifest(), files: files() });
  backend.rows.get('prj_01J8Z4K2')!.updated_at = '2026-12-04T23:00:00.000Z';

  await rejectsWith(store.load('prj_01J8Z4K2'), 'INVALID', /désynchronisés/);
});

test('un conteneur invalide n\'est jamais envoyé', async () => {
  const backend = new FakeBackend();
  const store = new SupabaseProjectStore(backend);
  await assert.rejects(
    store.save({ manifest: manifest(), files: new Map([['composition/main.figcraft', new TextEncoder().encode('x')]]) }),
    /empreinte|taille/,
  );
  assert.equal(backend.uploads, 0);
  assert.equal(backend.rows.size, 0);
});

test('list trie du plus récent au plus ancien et remove supprime ligne et objet', async () => {
  const backend = new FakeBackend();
  const store = new SupabaseProjectStore(backend);
  await store.save({ manifest: manifest(), files: files() });
  await store.save({
    manifest: manifest({ projectId: 'prj_02ABCDE', title: 'Expo', updatedAt: '2026-12-04T18:00:00Z' }),
    files: files(),
  });

  assert.deepEqual((await store.list()).map((summary) => summary.title), ['Expo', 'Affiche concert']);

  await store.remove('prj_02ABCDE');
  assert.equal(backend.rows.size, 1);
  assert.deepEqual([...backend.objects.keys()], [backend.rows.get('prj_01J8Z4K2')!.object_path]);
  await rejectsWith(store.remove('prj_02ABCDE'), 'NOT_FOUND');
  await rejectsWith(store.load('prj_02ABCDE'), 'NOT_FOUND');
});

test('normalizeInstant ramène les horodatages en UTC comparable', () => {
  assert.equal(normalizeInstant('2026-12-04T18:10:00+01:00'), '2026-12-04T17:10:00.000Z');
  assert.equal(normalizeInstant('2026-12-04T17:10:00Z'), '2026-12-04T17:10:00.000Z');
  assert.throws(() => normalizeInstant('hier'), ProjectStoreError);
});

type SpyResult = { single?: Record<string, unknown> | null; list?: Record<string, unknown>[]; error?: { code?: string; message: string } | null };

class SpyQuery {
  readonly ops: unknown[][] = [];
  private readonly result: SpyResult;
  constructor(result: SpyResult) {
    this.result = result;
  }
  select(columns?: string) { this.ops.push(['select', columns]); return this }
  insert(row: unknown) { this.ops.push(['insert', row]); return this }
  update(patch: unknown) { this.ops.push(['update', patch]); return this }
  delete() { this.ops.push(['delete']); return this }
  eq(column: string, value: unknown) { this.ops.push(['eq', column, value]); return this }
  order(column: string, options?: { ascending?: boolean }) { this.ops.push(['order', column, options]); return this }
  async maybeSingle() {
    return { data: this.result.single ?? null, error: this.result.error ?? null };
  }
  then<TResult1 = unknown, TResult2 = never>(
    onfulfilled?: ((value: { data: Record<string, unknown>[]; error: { code?: string; message: string } | null }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ) {
    return Promise.resolve({ data: this.result.list ?? [], error: this.result.error ?? null }).then(onfulfilled, onrejected);
  }
}

function spyClient(result: SpyResult, storage: { uploads?: unknown[][]; download?: Uint8Array } = {}) {
  const queries: SpyQuery[] = [];
  const storageOps: unknown[][] = [];
  const client: SupabaseClientLike = {
    from(table: string) {
      const query = new SpyQuery(result);
      (query.ops as unknown[][]).unshift(['from', table]);
      queries.push(query);
      return query as unknown as SupabaseQueryLike;
    },
    storage: {
      from(bucket: string) {
        return {
          async upload(path: string, data: Uint8Array, options?: { upsert?: boolean; contentType?: string }) {
            storageOps.push(['upload', bucket, path, data.byteLength, options]);
            return { error: null };
          },
          async download(path: string) {
            storageOps.push(['download', bucket, path]);
            const bytes = storage.download ?? new Uint8Array();
            return { data: new Blob([bytes as BlobPart]), error: null };
          },
          async remove(paths: string[]) {
            storageOps.push(['remove', bucket, paths]);
            return { error: null };
          },
        };
      },
    },
  };
  return { client, queries, storageOps };
}

test('le backend cible la table, les filtres et le bucket attendus', async () => {
  const row: ProjectRow = {
    id: 'prj_01J8Z4K2', title: 'Affiche', updated_at: '2026-12-04T17:10:00.000Z', revision: 2,
    object_path: 'prj_01J8Z4K2/abc.miracraft', bytes: 10, sha256: 'a'.repeat(64), manifest: manifest(),
  };
  const spy = spyClient({ single: row as unknown as Record<string, unknown> });
  const backend = createSupabaseBackend(spy.client);

  assert.deepEqual(await backend.selectOne('prj_01J8Z4K2'), row);
  assert.deepEqual(spy.queries[0].ops, [['from', 'miracraft_projects'], ['select', '*'], ['eq', 'id', 'prj_01J8Z4K2']]);

  assert.equal(await backend.updateRow(row, '2026-12-04T17:10:00.000Z'), 'updated');
  assert.deepEqual(spy.queries[1].ops.slice(1), [
    ['update', row],
    ['eq', 'id', 'prj_01J8Z4K2'],
    ['eq', 'updated_at', '2026-12-04T17:10:00.000Z'],
    ['select', 'id'],
  ]);

  await backend.uploadObject(row.object_path, new Uint8Array([1, 2, 3]));
  assert.deepEqual(spy.storageOps[0], ['upload', 'miracraft-projects', row.object_path, 3, { upsert: true, contentType: 'application/zip' }]);

  assert.equal((await backend.downloadObject(row.object_path)).byteLength, 0);
  assert.deepEqual(spy.storageOps[1], ['download', 'miracraft-projects', row.object_path]);
});

test('le backend traduit une violation d\'unicité en conflit', async () => {
  const spy = spyClient({ error: { code: '23505', message: 'duplicate key value violates unique constraint' } });
  const backend = createSupabaseBackend(spy.client);
  const row: ProjectRow = {
    id: 'prj_01J8Z4K2', title: 'Affiche', updated_at: '2026-12-04T17:10:00.000Z', revision: 1,
    object_path: 'prj_01J8Z4K2/abc.miracraft', bytes: 10, sha256: 'a'.repeat(64), manifest: manifest(),
  };
  assert.equal(await backend.insertRow(row), 'conflict');

  const missing = createSupabaseBackend(spyClient({ single: null }).client);
  assert.equal(await missing.updateRow(row, '2026-12-04T17:10:00.000Z'), 'conflict');
  assert.equal(await missing.deleteRow(row.id), false);
});
