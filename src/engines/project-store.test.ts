import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { sha256Hex, type ContainerFiles } from './container.ts';
import { ProjectManifestSchema, type ProjectManifest } from './project.ts';
import {
  FileProjectStore,
  MemoryProjectStore,
  ProjectStoreError,
  assertProjectId,
  type ProjectStore,
} from './project-store.ts';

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

async function withStore(run: (store: ProjectStore, dir: string) => Promise<void>): Promise<void> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'miracraft-store-'));
  try {
    await run(new FileProjectStore({ rootDir: dir }), dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

async function rejectsWith(promise: Promise<unknown>, code: string, pattern?: RegExp): Promise<ProjectStoreError> {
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

test('sauvegarde puis relecture restituent le même conteneur', async () => {
  await withStore(async (store, dir) => {
    const saved = await store.save({ manifest: manifest(), files: files() });
    assert.equal(saved.updatedAt, '2026-12-04T17:10:00Z');

    const loaded = await store.load('prj_01J8Z4K2');
    assert.equal(sha256Hex(loaded.bytes), sha256Hex(saved.bytes));
    assert.equal(loaded.readOnly, false);
    assert.equal(loaded.manifest.title, 'Affiche concert');
    assert.equal(sha256Hex(loaded.files.get('composition/main.figcraft')!), sha256Hex(COMPOSITION));

    const names = await fs.readdir(dir);
    assert.deepEqual(names.sort(), ['prj_01J8Z4K2.miracraft']);
  });
});

test('list expose titre et horodatage sans ouvrir les documents', async () => {
  await withStore(async (store, dir) => {
    await store.save({ manifest: manifest(), files: files() });
    await store.save({
      manifest: manifest({ projectId: 'prj_02ABCDE', title: 'Affiche expo', updatedAt: '2026-12-04T18:00:00Z' }),
      files: files(),
    });
    await fs.writeFile(path.join(dir, 'corrompu.miracraft'), 'pas un zip');

    const summaries = await store.list();
    assert.deepEqual(
      summaries.map((summary) => [summary.projectId, summary.title]),
      [
        ['prj_01J8Z4K2', 'Affiche concert'],
        ['prj_02ABCDE', 'Affiche expo'],
      ],
    );
    assert.ok(summaries.every((summary) => summary.bytes > 0));
  });
});

test('une écriture concurrente est signalée, pas écrasée', async () => {
  await withStore(async (store) => {
    await store.save({ manifest: manifest(), files: files() });

    const stale = await rejectsWith(
      store.save({
        manifest: manifest({ title: 'Écrasé', updatedAt: '2026-12-04T17:20:00Z' }),
        files: files(),
        expectedUpdatedAt: '2026-12-04T16:00:00Z',
      }),
      'CONFLICT',
      /version attendue/,
    );
    assert.deepEqual(stale.details, ['2026-12-04T17:10:00Z', '2026-12-04T16:00:00Z']);

    const loaded = await store.load('prj_01J8Z4K2');
    assert.equal(loaded.manifest.title, 'Affiche concert', 'le contenu précédent doit être intact');
  });
});

test('updatedAt doit avancer pour qu\'une écriture soit acceptée', async () => {
  await withStore(async (store) => {
    await store.save({ manifest: manifest(), files: files() });
    await rejectsWith(
      store.save({ manifest: manifest({ title: 'Même horodatage' }), files: files() }),
      'CONFLICT',
      /updatedAt doit avancer/,
    );
    const loaded = await store.load('prj_01J8Z4K2');
    assert.equal(loaded.manifest.title, 'Affiche concert');
  });
});

test('projectId est validé et ne peut pas sortir du répertoire', async () => {
  await withStore(async (store, dir) => {
    await store.save({ manifest: manifest(), files: files() });
    // Un autre projectId est un autre projet : l'identifiant n'est jamais renommé en place.
    await store.save({
      manifest: manifest({ projectId: 'prj_AUTRE01', updatedAt: '2026-12-04T17:20:00Z' }),
      files: files(),
    });

    assert.throws(() => assertProjectId('../evil'), ProjectStoreError);
    assert.throws(() => assertProjectId('prj_../../etc'), ProjectStoreError);
    assert.throws(() => assertProjectId('projet'), ProjectStoreError);
    await rejectsWith(store.load('../prj_01J8Z4K2'), 'INVALID');

    const names = await fs.readdir(dir);
    assert.deepEqual(names.sort(), ['prj_01J8Z4K2.miracraft', 'prj_AUTRE01.miracraft']);
  });
});

test('un verrou actif bloque l\'écriture, un verrou périmé est repris', async () => {
  await withStore(async (store, dir) => {
    await store.save({ manifest: manifest(), files: files() });
    const lock = path.join(dir, 'prj_01J8Z4K2.lock');
    await fs.writeFile(lock, JSON.stringify({ pid: 999_999, at: new Date().toISOString() }));

    await rejectsWith(
      store.save({ manifest: manifest({ updatedAt: '2026-12-04T17:20:00Z' }), files: files() }),
      'LOCKED',
      /verrouillé/,
    );

    const past = new Date(Date.now() - 60_000);
    await fs.utimes(lock, past, past);
    const saved = await store.save({
      manifest: manifest({ title: 'Après verrou périmé', updatedAt: '2026-12-04T17:20:00Z' }),
      files: files(),
    });
    assert.equal(saved.updatedAt, '2026-12-04T17:20:00Z');
    await assert.rejects(fs.stat(lock), 'le verrou doit être libéré après écriture');

    const loaded = await store.load('prj_01J8Z4K2');
    assert.equal(loaded.manifest.title, 'Après verrou périmé');
  });
});

test('une écriture refusée laisse le fichier précédent intact et aucun temporaire', async () => {
  await withStore(async (store, dir) => {
    const saved = await store.save({ manifest: manifest(), files: files() });
    const before = sha256Hex(new Uint8Array(await fs.readFile(path.join(dir, 'prj_01J8Z4K2.miracraft'))));
    assert.equal(before, sha256Hex(saved.bytes));

    await assert.rejects(
      store.save({
        manifest: manifest({ updatedAt: '2026-12-04T17:20:00Z' }),
        files: new Map([['composition/main.figcraft', new TextEncoder().encode('octets différents')]]),
      }),
      /empreinte|taille/,
    );

    const after = sha256Hex(new Uint8Array(await fs.readFile(path.join(dir, 'prj_01J8Z4K2.miracraft'))));
    assert.equal(after, before);
    const names = await fs.readdir(dir);
    assert.deepEqual(names.sort(), ['prj_01J8Z4K2.miracraft']);
  });
});

test('un conteneur d\'une majeure inconnue se charge en lecture seule et ne se réécrit pas', async () => {
  await withStore(async (store, dir) => {
    const packed = await store.save({ manifest: manifest(), files: files() });
    const future = new TextEncoder().encode(
      JSON.stringify({ ...manifest({ schemaVersion: 2 }), documents: manifest().documents }),
    );
    // Remplace l'entrée manifeste par un manifeste de majeure 2, mêmes octets de document.
    const { zipSync } = await import('fflate');
    const rewritten = zipSync({
      'manifest.json': future,
      'composition/main.figcraft': COMPOSITION,
    });
    await fs.writeFile(path.join(dir, 'prj_01J8Z4K2.miracraft'), rewritten);
    assert.notEqual(sha256Hex(rewritten), sha256Hex(packed.bytes));

    const loaded = await store.load('prj_01J8Z4K2');
    assert.equal(loaded.readOnly, true);
    assert.equal(loaded.manifest.schemaVersion, 2);

    await assert.rejects(
      store.save({
        manifest: { ...loaded.manifest, updatedAt: '2026-12-04T19:00:00Z' },
        files: loaded.files,
        expectedUpdatedAt: loaded.manifest.updatedAt,
      }),
      /schemaVersion 2/,
    );
    const unchanged = sha256Hex(new Uint8Array(await fs.readFile(path.join(dir, 'prj_01J8Z4K2.miracraft'))));
    assert.equal(unchanged, sha256Hex(rewritten));
  });
});

test('projet inconnu : NOT_FOUND sur load et remove', async () => {
  await withStore(async (store) => {
    await rejectsWith(store.load('prj_INCONNU'), 'NOT_FOUND');
    await rejectsWith(store.remove('prj_INCONNU'), 'NOT_FOUND');
    await store.save({ manifest: manifest(), files: files() });
    await store.remove('prj_01J8Z4K2');
    await rejectsWith(store.load('prj_01J8Z4K2'), 'NOT_FOUND');
    assert.deepEqual(await store.list(), []);
  });
});

test('le stockage mémoire applique les mêmes règles de conflit', async () => {
  const store = new MemoryProjectStore();
  await store.save({ manifest: manifest(), files: files() });
  await rejectsWith(
    store.save({
      manifest: manifest({ title: 'Écrasé', updatedAt: '2026-12-04T17:20:00Z' }),
      files: files(),
      expectedUpdatedAt: '2026-12-04T16:00:00Z',
    }),
    'CONFLICT',
  );
  await rejectsWith(store.save({ manifest: manifest({ title: 'Même date' }), files: files() }), 'CONFLICT');

  const loaded = await store.load('prj_01J8Z4K2');
  assert.equal(loaded.manifest.title, 'Affiche concert');
  assert.deepEqual((await store.list()).map((summary) => summary.title), ['Affiche concert']);
});
