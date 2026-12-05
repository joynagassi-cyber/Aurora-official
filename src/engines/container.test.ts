import test from 'node:test';
import assert from 'node:assert/strict';
import { zipSync } from 'fflate';
import {
  ContainerError,
  isSafeEntryName,
  packProject,
  readManifest,
  sha256Hex,
  unpackProject,
  type ContainerFiles,
} from './container.ts';

const COMPOSITION_BYTES = new TextEncoder().encode('figcraft-native-document-v1');
const RASTER_BYTES = new TextEncoder().encode('pcraft-native-document-v1');
const PREVIEW_BYTES = new TextEncoder().encode('png-bytes-preview');

function fixture(overrides: Record<string, unknown> = {}) {
  const compositionSha = sha256Hex(COMPOSITION_BYTES);
  const rasterSha = sha256Hex(RASTER_BYTES);
  const previewSha = sha256Hex(PREVIEW_BYTES);
  return {
    schemaVersion: 1,
    projectId: 'prj_01J8Z4K2',
    title: 'Affiche concert',
    createdAt: '2026-12-04T17:00:00Z',
    updatedAt: '2026-12-04T17:10:00Z',
    canvas: { width: 210, height: 297, unit: 'mm', colorProfile: 'srgb' },
    engines: [
      { id: 'figcraft', version: '0.19.0', commit: '113ad665e38b', craftLibsRev: 'd45308b704a4c60e3538c38294b911ba6fa514f0' },
      { id: 'photocraft', version: '0.23.1', commit: 'e87789cb8d77', craftLibsRev: '26ea14b755616bd184fa65709db5017f8d9c4e75' },
    ],
    documents: [
      {
        id: 'doc_comp',
        engine: 'figcraft',
        role: 'composition',
        path: 'composition/main.figcraft',
        schemaVersion: '1',
        sha256: compositionSha,
        bytes: COMPOSITION_BYTES.byteLength,
      },
      {
        id: 'doc_raster_01',
        engine: 'photocraft',
        role: 'raster',
        path: 'raster/image-001.pcraft',
        schemaVersion: '1',
        sha256: rasterSha,
        bytes: RASTER_BYTES.byteLength,
      },
    ],
    links: [
      {
        id: 'lnk_01J8Z4K2',
        documentId: 'doc_raster_01',
        compositionNodeId: 'n42',
        previewAssetId: 'asset_prev_01',
        label: 'Photo de scène',
      },
    ],
    assets: [
      {
        id: 'asset_prev_01',
        path: 'previews/raster-001.png',
        mimeType: 'image/png',
        sha256: previewSha,
        bytes: PREVIEW_BYTES.byteLength,
        provenance: { origin: 'derived', attribution: 'Aperçu de doc_raster_01', license: 'interne' },
      },
    ],
    previews: [],
    ...overrides,
  };
}

function files(): ContainerFiles {
  return new Map([
    ['composition/main.figcraft', COMPOSITION_BYTES],
    ['raster/image-001.pcraft', RASTER_BYTES],
    ['previews/raster-001.png', PREVIEW_BYTES],
  ]);
}

function localEntryMethods(bytes: Uint8Array): Record<string, number> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const methods: Record<string, number> = {};
  let offset = 0;
  while (offset + 30 <= bytes.byteLength && view.getUint32(offset, true) === 0x04034b50) {
    const method = view.getUint16(offset + 8, true);
    const nameLength = view.getUint16(offset + 26, true);
    const extraLength = view.getUint16(offset + 28, true);
    const compressed = view.getUint32(offset + 18, true);
    const name = new TextDecoder().decode(bytes.subarray(offset + 30, offset + 30 + nameLength));
    methods[name] = method;
    offset += 30 + nameLength + extraLength + compressed;
  }
  return methods;
}

test('sha256Hex suit les vecteurs NIST', () => {
  assert.equal(sha256Hex(new Uint8Array()), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.equal(sha256Hex(new TextEncoder().encode('abc')), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(
    sha256Hex(new TextEncoder().encode('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')),
    '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1',
  );
  assert.equal(
    sha256Hex(new TextEncoder().encode('a'.repeat(1000))),
    '41edece42d63e8d9bf515a9ba6932e1c20cbc9f5a5d134645adb5db1b9737ea3',
  );
});

test('PF-001 : un conteneur valide se sauvegarde et se rouvre à l\'identique', () => {
  const first = packProject(fixture(), files());
  const opened = unpackProject(first.bytes);
  assert.equal(opened.ok, true, opened.ok ? '' : opened.errors.join(' ; '));
  if (!opened.ok) return;

  assert.equal(opened.readOnly, false);
  assert.equal(opened.manifest.title, 'Affiche concert');
  assert.deepEqual([...opened.files.keys()].sort(), [
    'composition/main.figcraft',
    'previews/raster-001.png',
    'raster/image-001.pcraft',
  ]);
  assert.equal(sha256Hex(opened.files.get('composition/main.figcraft')!), sha256Hex(COMPOSITION_BYTES));

  const second = packProject(opened.manifest, opened.files);
  assert.equal(sha256Hex(second.bytes), sha256Hex(first.bytes), 'relecture puis réécriture doivent être identiques');
  assert.deepEqual(second.entries, first.entries);
});

test('PF-001 : deux sauvegardes du même projet produisent les mêmes octets', () => {
  const a = packProject(fixture(), files());
  const b = packProject(fixture(), files());
  assert.equal(sha256Hex(a.bytes), sha256Hex(b.bytes));
});

test('PF-002 : zéro ou deux compositions sont refusées', () => {
  const sansComposition = fixture();
  sansComposition.documents = sansComposition.documents.map((doc) => ({ ...doc, role: 'raster', engine: 'photocraft', path: `raster/${doc.id}.pcraft` }));
  assert.throws(() => packProject(sansComposition, files()), ContainerError);

  const deuxCompositions = fixture();
  deuxCompositions.documents = [
    ...deuxCompositions.documents,
    { ...deuxCompositions.documents[0], id: 'doc_comp_bis', path: 'composition/bis.figcraft' },
  ];
  assert.throws(() => packProject(deuxCompositions, files()), /exactement une composition/);
});

test('PF-003 : chemins absolus et remontants refusés avant lecture', () => {
  const manifest = fixture();
  manifest.documents = manifest.documents.map((doc) =>
    doc.id === 'doc_raster_01' ? { ...doc, path: '../escape.pcraft' } : doc,
  );
  assert.throws(() => packProject(manifest, files()), /chemin/);

  const absolute = fixture();
  absolute.documents = absolute.documents.map((doc) =>
    doc.id === 'doc_raster_01' ? { ...doc, path: '/etc/passwd' } : doc,
  );
  assert.throws(() => packProject(absolute, files()));

  const hostile = zipSync({
    'manifest.json': new TextEncoder().encode(JSON.stringify(fixture())),
    '../escape.txt': new TextEncoder().encode('x'),
  });
  const opened = unpackProject(hostile);
  assert.equal(opened.ok, false);
  if (!opened.ok) assert.match(opened.errors.join(' ; '), /entrée refusée : \.\.\/escape\.txt/);
});

test('PF-003 : noms d\'entrée non ASCII ou inversés refusés', () => {
  assert.equal(isSafeEntryName('composition/main.figcraft'), true);
  assert.equal(isSafeEntryName('assets/images/logo.png'), true);
  assert.equal(isSafeEntryName('manifest.json'), true);
  assert.equal(isSafeEntryName('Composition/Main.figcraft'), false);
  assert.equal(isSafeEntryName('composition\\main.figcraft'), false);
  assert.equal(isSafeEntryName('composition/../main.figcraft'), false);
  assert.equal(isSafeEntryName('/composition/main.figcraft'), false);
  assert.equal(isSafeEntryName('composition/main.figcraft\u0000'), false);
});

test('PF-004 : une empreinte ou une taille incorrecte bloque l\'ouverture', () => {
  const packed = packProject(fixture(), files());

  const corrupted = new Uint8Array(packed.bytes);
  const needle = new TextEncoder().encode('pcraft-native-document-v1');
  const at = indexOf(corrupted, needle);
  assert.notEqual(at, -1);
  corrupted[at] = 'X'.charCodeAt(0);

  const opened = unpackProject(corrupted);
  assert.equal(opened.ok, false);
  if (!opened.ok) assert.match(opened.errors.join(' ; '), /empreinte/);
});

test('PF-004 : le manifeste annonce une taille qui ne correspond pas', () => {
  const manifest = fixture();
  manifest.documents = manifest.documents.map((doc) =>
    doc.id === 'doc_raster_01' ? { ...doc, bytes: doc.bytes + 10 } : doc,
  );
  assert.throws(() => packProject(manifest, files()), /taille/);
});

test('PF-005 : un lien orphelin est signalé, pas ignoré', () => {
  const manifest = fixture({
    links: [{ id: 'lnk_orphan', documentId: 'doc_absent', compositionNodeId: 'n7' }],
  });
  assert.throws(() => packProject(manifest, files()), /lien orphelin|doc_absent/);

  const packed = zipSync({
    'manifest.json': new TextEncoder().encode(JSON.stringify(manifest)),
    'composition/main.figcraft': COMPOSITION_BYTES,
    'raster/image-001.pcraft': RASTER_BYTES,
    'previews/raster-001.png': PREVIEW_BYTES,
  });
  const opened = unpackProject(packed);
  assert.equal(opened.ok, false);
  if (!opened.ok) assert.match(opened.errors.join(' ; '), /doc_absent/);
});

test('PF-008 : une majeure inconnue s\'ouvre en lecture seule et ne se réécrit pas', () => {
  const future = fixture({ schemaVersion: 2 });
  const packed = zipSync({
    'manifest.json': new TextEncoder().encode(JSON.stringify(future)),
    'composition/main.figcraft': COMPOSITION_BYTES,
    'raster/image-001.pcraft': RASTER_BYTES,
    'previews/raster-001.png': PREVIEW_BYTES,
  });

  const opened = unpackProject(packed);
  assert.equal(opened.ok, true, opened.ok ? '' : opened.errors.join(' ; '));
  if (!opened.ok) return;
  assert.equal(opened.readOnly, true);
  assert.equal(opened.manifest.schemaVersion, 2);

  assert.throws(() => packProject(opened.manifest, opened.files), /schemaVersion 2 non supportée/);
});

test('PF-010 : le conteneur ne contient que des chemins relatifs ASCII', () => {
  const packed = packProject(fixture(), files());
  const opened = unpackProject(packed.bytes);
  assert.equal(opened.ok, true);
  if (!opened.ok) return;
  for (const entry of opened.entries) {
    assert.equal(isSafeEntryName(entry), true, `entrée non conforme : ${entry}`);
    assert.equal(entry.startsWith('/'), false);
    assert.equal(entry.includes('..'), false);
  }
});

test('encodage : manifeste en deflate, documents natifs en store', () => {
  const packed = packProject(fixture(), files());
  const methods = localEntryMethods(packed.bytes);
  assert.equal(methods['manifest.json'], 8, 'manifest.json doit être déflaté');
  assert.equal(methods['composition/main.figcraft'], 0, 'document natif doit être stocké');
  assert.equal(methods['raster/image-001.pcraft'], 0);
  assert.equal(methods['previews/raster-001.png'], 0);
});

test('un fichier non référencé produit un avertissement, pas une erreur', () => {
  const extra = files();
  extra.set('assets/images/logo.png', new TextEncoder().encode('png'));
  const packed = packProject(fixture(), extra);
  assert.match(packed.warnings.join(' ; '), /non référencé/);
  assert.equal(packed.entries.includes('assets/images/logo.png'), false);
});

test('les limites de taille sont vérifiées avant décompression', () => {
  const packed = packProject(fixture(), files());
  const opened = unpackProject(packed.bytes, { maxProjectBytes: 10 });
  assert.equal(opened.ok, false);

  const tooMany = unpackProject(packed.bytes, { maxEntries: 1 });
  assert.equal(tooMany.ok, false);

  const bigEntry = unpackProject(packed.bytes, { maxEntryBytes: 4 });
  assert.equal(bigEntry.ok, false);
});

test('readManifest lit le manifeste même si un document est corrompu', () => {
  const packed = packProject(fixture(), files());
  const corrupted = new Uint8Array(packed.bytes);
  const at = indexOf(corrupted, new TextEncoder().encode('pcraft-native-document-v1'));
  assert.notEqual(at, -1);
  corrupted[at] = 'X'.charCodeAt(0);

  const read = readManifest(corrupted);
  assert.equal(read.ok, true, read.ok ? '' : read.errors.join(' ; '));
  if (read.ok) {
    assert.equal(read.manifest.title, 'Affiche concert');
    assert.equal(read.schemaVersion, 1);
  }

  const notAZip = readManifest(new TextEncoder().encode('pas une archive'));
  assert.equal(notAZip.ok, false);
});

function indexOf(haystack: Uint8Array, needle: Uint8Array): number {
  outer: for (let i = 0; i + needle.length <= haystack.length; i += 1) {
    for (let j = 0; j < needle.length; j += 1) {
      if (haystack[i + j] !== needle[j]) continue outer;
    }
    return i;
  }
  return -1;
}
