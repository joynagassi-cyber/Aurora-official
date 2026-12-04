import test from 'node:test';
import assert from 'node:assert/strict';
import { isSafeProjectPath, validateProjectManifest } from './project.ts';

const sha = 'b'.repeat(64);

function manifest(overrides: Record<string, unknown> = {}) {
  return {
    schemaVersion: 1,
    projectId: 'prj_01J8Z4K2',
    title: 'Affiche concert',
    createdAt: '2026-12-04T17:00:00Z',
    updatedAt: '2026-12-04T17:10:00Z',
    canvas: { width: 210, height: 297, unit: 'mm', colorProfile: 'srgb' },
    engines: [
      {
        id: 'figcraft',
        version: '0.19.0',
        commit: '113ad665e38b',
        craftLibsRev: 'd45308b704a4c60e3538c38294b911ba6fa514f0',
      },
      {
        id: 'photocraft',
        version: '0.23.1',
        commit: 'e87789cb8d77',
        craftLibsRev: '26ea14b755616bd184fa65709db5017f8d9c4e75',
      },
    ],
    documents: [
      {
        id: 'doc_comp',
        engine: 'figcraft',
        role: 'composition',
        path: 'composition/main.figcraft',
        schemaVersion: '1',
        sha256: sha,
        bytes: 7941,
      },
      {
        id: 'doc_raster_01',
        engine: 'photocraft',
        role: 'raster',
        path: 'raster/image-001.pcraft',
        schemaVersion: '1',
        sha256: sha,
        bytes: 2048,
      },
    ],
    links: [
      {
        id: 'lnk_01',
        documentId: 'doc_raster_01',
        compositionNodeId: 'node_42',
        previewAssetId: 'asset_prev_01',
      },
    ],
    assets: [
      {
        id: 'asset_prev_01',
        path: 'previews/raster-001.png',
        mimeType: 'image/png',
        sha256: sha,
        bytes: 54321,
        provenance: { origin: 'derived', license: 'interne' },
      },
    ],
    previews: [],
    ...overrides,
  };
}

test('accepts a valid manifest', () => {
  const result = validateProjectManifest(manifest());
  assert.equal(result.ok, true);
});

test('rejects a manifest without composition', () => {
  const input = manifest();
  input.documents = input.documents.filter((doc) => doc.role !== 'composition');
  const result = validateProjectManifest(input);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.errors.join(' '), /exactement une composition/);
});

test('rejects a manifest with two compositions', () => {
  const input = manifest();
  input.documents.push({
    id: 'doc_comp_2',
    engine: 'figcraft',
    role: 'composition',
    path: 'composition/second.figcraft',
    schemaVersion: '1',
    sha256: sha,
    bytes: 12,
  });
  const result = validateProjectManifest(input);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.errors.join(' '), /2 trouvée/);
});

test('rejects a role served by the wrong engine', () => {
  const input = manifest();
  input.documents[1].engine = 'vectorcraft';
  const result = validateProjectManifest(input);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.errors.join(' '), /rôle raster exige le moteur photocraft/);
});

test('rejects a document stored outside its role root', () => {
  const input = manifest();
  input.documents[1].path = 'composition/image-001.pcraft';
  const result = validateProjectManifest(input);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.errors.join(' '), /chemin hors de raster\//);
});

test('reports an orphan link instead of ignoring it', () => {
  const input = manifest();
  input.links[0].documentId = 'doc_missing';
  const result = validateProjectManifest(input);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.errors.join(' '), /lien orphelin/);
});

test('reports a link pointing to a missing preview asset', () => {
  const input = manifest();
  input.links[0].previewAssetId = 'asset_absent';
  const result = validateProjectManifest(input);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.errors.join(' '), /aperçu asset_absent absent/);
});

test('rejects duplicated identifiers and paths', () => {
  const input = manifest();
  input.assets.push({ ...input.assets[0] });
  const result = validateProjectManifest(input);
  assert.equal(result.ok, false);
  if (!result.ok) {
    const joined = result.errors.join(' ');
    assert.match(joined, /identifiant dupliqué/);
    assert.match(joined, /chemin dupliqué/);
  }
});

test('rejects an unsupported schema version', () => {
  const result = validateProjectManifest(manifest({ schemaVersion: 2 }));
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.errors.join(' '), /schemaVersion 2 non supportée/);
});

test('rejects an engine missing from the engines list', () => {
  const input = manifest();
  input.engines = input.engines.filter((engine) => engine.id !== 'photocraft');
  const result = validateProjectManifest(input);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.errors.join(' '), /moteur photocraft absent de engines/);
});

test('rejects updatedAt earlier than createdAt', () => {
  const result = validateProjectManifest(manifest({ updatedAt: '2026-12-04T16:00:00Z' }));
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.errors.join(' '), /updatedAt antérieur/);
});

test('guards project paths against absolute and traversal forms', () => {
  assert.equal(isSafeProjectPath('composition/main.figcraft'), true);
  assert.equal(isSafeProjectPath('/etc/passwd'), false);
  assert.equal(isSafeProjectPath('../escape.figcraft'), false);
  assert.equal(isSafeProjectPath('raster/../composition/main.figcraft'), false);
  assert.equal(isSafeProjectPath('Composition/Main.figcraft'), false);
});
