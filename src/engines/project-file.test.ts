import test from 'node:test';
import assert from 'node:assert/strict';
import { unzipSync, zipSync } from 'fflate';
import { packProject, sha256Hex, type ContainerFiles } from './container.ts';
import { ProjectManifestSchema, type ProjectManifest } from './project.ts';
import {
  describeProject,
  openProjectContainer,
  projectDownloadName,
  saveProjectContainer,
  slugify,
} from './project-file.ts';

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

test('ouvrir un conteneur valide expose manifeste et fichiers', () => {
  const packed = packProject(manifest(), files());
  const opened = openProjectContainer(packed.bytes);

  assert.equal(opened.ok, true, opened.ok ? '' : opened.errors.join(' ; '));
  if (!opened.ok) return;
  assert.equal(opened.project.manifest.title, 'Affiche concert');
  assert.equal(opened.project.readOnly, false);
  assert.equal(opened.project.bytes, packed.bytes.byteLength);
  assert.equal(sha256Hex(opened.project.files.get('composition/main.figcraft')!), sha256Hex(COMPOSITION));
});

test('ouvrir un fichier vide ou corrompu renvoie des erreurs lisibles', () => {
  const empty = openProjectContainer(new Uint8Array());
  assert.equal(empty.ok, false);
  if (!empty.ok) assert.deepEqual(empty.errors, ['fichier vide']);

  const garbage = openProjectContainer(new TextEncoder().encode('pas un conteneur'));
  assert.equal(garbage.ok, false);
  if (!garbage.ok) assert.match(garbage.errors[0], /ZIP illisible|manifest/);
});

test('le retéléchargement est identique au fichier d\'origine', () => {
  const packed = packProject(manifest(), files());
  const opened = openProjectContainer(packed.bytes);
  assert.equal(opened.ok, true);
  if (!opened.ok) return;

  const saved = saveProjectContainer(opened.project);
  assert.equal(saved.fileName, 'affiche-concert.miracraft');
  assert.equal(sha256Hex(saved.bytes), sha256Hex(packed.bytes));
});

test('un conteneur d\'une majeure inconnue s\'ouvre en lecture seule', () => {
  const future = { ...manifest(), schemaVersion: 2 };
  const packed = packProject(manifest(), files());
  // Le packer refuse la majeure 2 : on force l'entrée manifeste à la main.
  const rewritten = new TextEncoder().encode(JSON.stringify(future));
  const bytes = replaceManifestEntry(packed.bytes, rewritten);
  const opened = openProjectContainer(bytes);

  assert.equal(opened.ok, true, opened.ok ? '' : opened.errors.join(' ; '));
  if (opened.ok) {
    assert.equal(opened.project.readOnly, true);
    assert.equal(opened.project.manifest.schemaVersion, 2);
  }
});

test('slugify produit des noms ASCII sûrs', () => {
  assert.equal(slugify('Affiche concert'), 'affiche-concert');
  assert.equal(slugify('Été à Montréal — v2'), 'ete-a-montreal-v2');
  assert.equal(slugify('   '), '');
  assert.equal(slugify('../../etc/passwd'), 'etc-passwd');
  assert.equal(projectDownloadName(manifest({ title: 'Été' })), 'ete.miracraft');
  assert.equal(projectDownloadName(manifest({ title: '???' })), 'prj-01j8z4k2.miracraft');
});

test('describeProject résume le manifeste pour l\'interface', () => {
  const rows = describeProject(manifest());
  const values = Object.fromEntries(rows.map((row) => [row.label, row.value]));
  assert.equal(values['Titre'], 'Affiche concert');
  assert.equal(values['Canvas'], '2480 × 3508 px · srgb');
  assert.equal(values['Moteurs'], 'figcraft 0.19.0');
  assert.equal(values['Documents'], '1 (1 composition)');
  assert.equal(values['Liens'], '0');
});

function replaceManifestEntry(zip: Uint8Array, manifestBytes: Uint8Array): Uint8Array {
  const archive = unzipSync(zip);
  archive['manifest.json'] = manifestBytes;
  return zipSync(archive);
}
