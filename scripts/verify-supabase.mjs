// Aller-retour réel contre une instance Supabase : sauvegarde, relecture,
// conflit CAS au niveau de la base, liste, suppression et isolement RLS.
//
// Sans configuration, le script se contente d'annoncer SKIP (code 0) pour que
// les vérifications de CI restent vertes. Variables attendues :
//   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_TEST_EMAIL, SUPABASE_TEST_PASSWORD
//   SUPABASE_TEST_SIGNUP=1 pour créer le compte de test s'il n'existe pas.

import { createClient } from '@supabase/supabase-js';
import { sha256Hex } from '../src/engines/container.ts';
import { ProjectManifestSchema } from '../src/engines/project.ts';
import { SupabaseProjectStore } from '../src/engines/project-store-supabase.ts';
import { createSupabaseBackend } from '../src/engines/supabase-backend.ts';

const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;
const email = process.env.SUPABASE_TEST_EMAIL;
const password = process.env.SUPABASE_TEST_PASSWORD;

if (!url || !anonKey || !email || !password) {
  console.log('SKIP aller-retour Supabase : SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_TEST_EMAIL et SUPABASE_TEST_PASSWORD requis.');
  process.exit(0);
}

const checks = [];
function check(label, passed, detail = '') {
  checks.push([label, passed]);
  console.log(`${passed ? 'PASS' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
}
function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const COMPOSITION = new TextEncoder().encode('figcraft-native-document-v1');
const compositionDigest = sha256Hex(COMPOSITION);

function manifest(projectId, updatedAt, title = 'Vérification Supabase') {
  return ProjectManifestSchema.parse({
    schemaVersion: 1,
    projectId,
    title,
    createdAt: '2026-12-05T12:00:00Z',
    updatedAt,
    canvas: { width: 2480, height: 3508, unit: 'px', colorProfile: 'srgb' },
    engines: [
      {
        id: 'figcraft',
        version: '0.19.0',
        commit: '113ad665e38b',
        craftLibsRev: 'd45308b704a4c60e3538c38294b911ba6fa514f0',
      },
    ],
    documents: [
      {
        id: 'doc_comp',
        engine: 'figcraft',
        role: 'composition',
        path: 'composition/main.figcraft',
        schemaVersion: '1',
        sha256: compositionDigest,
        bytes: COMPOSITION.byteLength,
      },
    ],
    links: [],
    assets: [],
    previews: [],
  });
}

function files() {
  return new Map([['composition/main.figcraft', COMPOSITION]]);
}

async function authenticate(client) {
  const signed = await client.auth.signInWithPassword({ email, password });
  if (!signed.error && signed.data.session) return signed.data.session;
  if (process.env.SUPABASE_TEST_SIGNUP !== '1') throw new Error(`connexion refusée : ${signed.error?.message}`);

  const created = await client.auth.signUp({ email, password });
  if (created.error) throw new Error(`création du compte refusée : ${created.error.message}`);
  if (!created.data.session) {
    throw new Error(
      "compte créé mais session absente : confirmer l'adresse (email_confirmed_at) puis relancer sans SUPABASE_TEST_SIGNUP",
    );
  }
  return created.data.session;
}

const client = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
const projectId = `prj_verify-${Date.now().toString(36)}`;
const store = new SupabaseProjectStore(createSupabaseBackend(client));
const backend = createSupabaseBackend(client);

const anon = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });

async function cleanupObjects() {
  const listed = await client.storage.from('miracraft-projects').list(projectId);
  const names = (listed.data ?? []).map((entry) => `${projectId}/${entry.name}`);
  if (names.length > 0) await client.storage.from('miracraft-projects').remove(names);
}

try {
  const session = await authenticate(client);
  check('session authentifiée obtenue', Boolean(session?.access_token), session?.user?.id ?? '');

  // 1. Sauvegarde initiale.
  const first = await store.save({ manifest: manifest(projectId, '2026-12-05T12:10:00Z'), files: files() });
  const firstDigest = sha256Hex(first.bytes);
  const rowAfterFirst = await backend.selectOne(projectId);
  assert(rowAfterFirst, 'ligne absente après sauvegarde');
  check('sauvegarde : ligne créée', rowAfterFirst.revision === 1);
  check('sauvegarde : empreinte de ligne = contenu', rowAfterFirst.sha256 === firstDigest);
  check('sauvegarde : objet adressé par contenu', rowAfterFirst.object_path === `${projectId}/${firstDigest}.miracraft`);

  // 2. RLS : une session anonyme ne voit pas la ligne et ne peut pas écrire.
  const anonRead = await anon.from('miracraft_projects').select('id').eq('id', projectId);
  check('RLS : lecture anonyme vide', !anonRead.error && (anonRead.data ?? []).length === 0);
  const anonInsert = await anon.from('miracraft_projects').insert({ ...rowAfterFirst, id: `${projectId}-anon` });
  check('RLS : insertion anonyme refusée', Boolean(anonInsert.error));
  await anon.from('miracraft_projects').delete().eq('id', projectId);
  check('RLS : suppression anonyme sans effet', (await backend.selectOne(projectId)) !== null);

  // 3. Relecture : contenu identique, trois contrôles passés.
  const loaded = await store.load(projectId);
  check('relecture : empreinte identique', sha256Hex(loaded.bytes) === firstDigest);
  check('relecture : manifeste identique', loaded.manifest.updatedAt === '2026-12-05T12:10:00.000Z');

  // 4. Deuxième révision : nouvel objet, ancien conservé.
  const second = await store.save({
    manifest: manifest(projectId, '2026-12-05T12:20:00Z', 'Vérification Supabase (rév. 2)'),
    files: files(),
    expectedUpdatedAt: '2026-12-05T12:10:00Z',
  });
  const rowAfterSecond = await backend.selectOne(projectId);
  assert(rowAfterSecond, 'ligne absente après seconde sauvegarde');
  check('seconde révision : compteur incrémenté', rowAfterSecond.revision === 2);
  check('seconde révision : nouvel objet', rowAfterSecond.object_path !== rowAfterFirst.object_path);
  const oldObject = await client.storage.from('miracraft-projects').download(rowAfterFirst.object_path);
  check('seconde révision : objet précédent conservé', !oldObject.error && oldObject.data !== null);

  // 5. CAS refusé par la base elle-même : mise à jour avec un jeton périmé.
  const stale = { ...rowAfterSecond, title: 'Écriture périmée', updated_at: '2026-12-05T12:30:00.000Z' };
  const staleOutcome = await backend.updateRow(stale, '2026-12-05T12:10:00.000Z');
  const rowAfterStale = await backend.selectOne(projectId);
  check('CAS base : écriture périmée refusée', staleOutcome === 'conflict');
  check(
    'CAS base : ligne inchangée',
    rowAfterStale?.updated_at === '2026-12-05T12:20:00.000Z' && rowAfterStale?.title === 'Vérification Supabase (rév. 2)',
  );

  // 6. Liste.
  const summaries = await store.list();
  const listed = summaries.find((summary) => summary.projectId === projectId);
  check('liste : projet présent, sans ouvrir les documents', listed?.bytes === second.bytes.byteLength);

  // 7. Suppression : ligne puis objet.
  await store.remove(projectId);
  const rowAfterRemove = await backend.selectOne(projectId);
  check('suppression : ligne absente', rowAfterRemove === null);
  const objectAfterRemove = await client.storage.from('miracraft-projects').download(rowAfterSecond.object_path);
  check('suppression : objet absent', Boolean(objectAfterRemove.error));
  let notFound = false;
  try {
    await store.load(projectId);
  } catch (error) {
    notFound = error?.code === 'NOT_FOUND';
  }
  check('suppression : load renvoie NOT_FOUND', notFound);
} catch (error) {
  check('exécution sans exception', false, error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  await cleanupObjects().catch(() => {});
  await client.auth.signOut().catch(() => {});
  const failed = checks.filter(([, passed]) => !passed);
  console.log(`\n${checks.length - failed.length}/${checks.length} contrôles réussis.`);
  if (failed.length > 0) process.exitCode = 1;
}
