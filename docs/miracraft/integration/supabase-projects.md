# Projets `.miracraft` sur Supabase

**Statut :** migration **appliquée le 2026-12-05** sur le projet `frhwxttcziluwwnnptnr` (version
`20261205163858`) et aller-retour réel **vérifié** avec `@supabase/supabase-js` 2.120.0 et une
session authentifiée : 18/18 contrôles (`npm run verify:supabase`). La base reste vide après le
passage (aucune ligne, aucun objet). L'authentification n'est pas encore branchée à l'interface.

## 0. Preuves du 2026-12-05

| Contrôle | Résultat |
|---|---|
| Table `public.miracraft_projects` | créée, 0 ligne au repos |
| Bucket `miracraft-projects` | privé (`public = false`) |
| Politiques table | 4 (`select`, `insert`, `update`, `delete`), `owner = auth.uid()` |
| Politiques `storage.objects` | 4, préfixe bucket + `owner = auth.uid()` |
| RLS anonyme | lecture vide, insertion refusée, suppression sans effet |
| Sauvegarde → relecture | empreinte SHA-256 identique, `updatedAt` identique |
| Seconde révision | compteur à 2, nouvel objet, ancien objet conservé |
| CAS base | `update … eq(updated_at, périmé)` → `conflict`, ligne inchangée |
| Liste | projet présent sans télécharger l'objet |
| Suppression | ligne absente, objet absent, `load` → `NOT_FOUND` |

Le compte de test `miracraft-verify@miracraft.dev` existe (auth.users = 1) ; son mot de passe n'est
**pas** versionné. Pour rejouer : renseigner `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
`SUPABASE_TEST_EMAIL`, `SUPABASE_TEST_PASSWORD`, puis `npm run verify:supabase`. Sans ces variables,
la commande affiche `SKIP` et sort en 0.

## 1. Modèle

| Table `public.miracraft_projects` | Rôle |
|---|---|
| `id` | `prj_…`, même motif que le conteneur, clé primaire |
| `owner` | `auth.uid()` par défaut, base des politiques RLS |
| `title` | dupliqué depuis le manifeste pour lister sans lire l'objet |
| `updated_at` | horodatage du manifeste **en texte**, normalisé UTC : jeton de version |
| `revision` | compteur croissant, incrémenté à chaque écriture acceptée |
| `object_path` | `{project_id}/{sha256}.miracraft` dans le bucket `miracraft-projects` |
| `bytes`, `sha256` | taille et empreinte du conteneur, contrôlées à la lecture |
| `manifest` | manifeste complet en `jsonb` (inspection, recherche) |

Le bucket `miracraft-projects` est privé ; chaque objet est nommé par l'empreinte de son contenu.

## 2. Pourquoi un horodatage texte

La version d'un projet est la chaîne `updatedAt` du manifeste. La stocker en `timestamptz` la ferait
réécrire par Postgres (`2026-12-04T17:10:00Z` → `2026-12-04T17:10:00+00:00`), et le conteneur ne
correspondrait plus à sa ligne. La colonne est donc un `text` normalisé en UTC par l'adaptateur :
la comparaison d'égalité est exacte et l'ordre lexicographique reste chronologique.

## 3. Écriture

1. lire la ligne courante ;
2. valider le manifeste et le jeton de version (`expectedUpdatedAt`, `updatedAt` strictement croissant) ;
3. empaqueter le conteneur, calculer son empreinte ;
4. envoyer l'objet à `{project_id}/{sha256}.miracraft` (upsert idempotent : même contenu, même chemin) ;
5. écrire la ligne en **compare-and-swap** : `insert` (violation d'unicité ⇒ conflit) ou
   `update … where id = ? and updated_at = ?` (aucune ligne touchée ⇒ conflit).

L'objet est envoyé **avant** la ligne : la ligne est le point de commit. Un conflit laisse un objet
orphelin mais partagé par empreinte, jamais un pointeur vers un objet incomplet.

Les objets ne sont jamais supprimés lors d'une écriture : une révision antérieure peut encore être
référencée. Le ramassage des objets non référencés est hors périmètre.

## 4. Lecture

La ligne est lue, l'objet téléchargé, puis **trois contrôles** : empreinte du contenu = `sha256` de la
ligne, `updatedAt` du conteneur = `updated_at` de la ligne, et validation complète du manifeste. Un
écart donne `INVALID` plutôt qu'un projet silencieusement incohérent.

## 5. Suppression

La ligne est supprimée d'abord, l'objet ensuite : un lecteur concurrent voit `NOT_FOUND`, jamais un
objet manquant.

## 6. Mise en service

### 6.1 Migration (faite)

La migration `supabase/migrations/20261205163858_miracraft_projects.sql` est appliquée sur
`frhwxttcziluwwnnptnr` (version `20261205163858` dans `supabase_migrations.schema_migrations`).
Elle reste idempotente (`create table if not exists`, `drop policy if exists`) et peut être rejouée.
Pour un autre projet : *SQL Editor* du tableau de bord, ou `supabase link --project-ref <ref>` puis
`supabase db push`.

### 6.2 Vérifier l'application

Contrôles exécutés le 2026-12-05 :

```sql
select count(*) from public.miracraft_projects;                          -- 0
select id, public from storage.buckets where id = 'miracraft-projects';  -- public = false
select tablename, count(*) from pg_policies
 where tablename in ('miracraft_projects', 'objects') group by tablename; -- 4 et 4
```

### 6.3 Aller-retour réel

```bash
SUPABASE_URL=https://frhwxttcziluwwnnptnr.supabase.co \
SUPABASE_ANON_KEY=<clé publishable> \
SUPABASE_TEST_EMAIL=<compte de test> \
SUPABASE_TEST_PASSWORD=<mot de passe> \
npm run verify:supabase
```

`scripts/verify-supabase.mjs` se connecte par mot de passe, puis exécute sauvegarde, relecture,
seconde révision, CAS périmé, liste et suppression. Il vérifie aussi qu'une session anonyme ne lit
rien et ne peut pas écrire, et nettoie les objets du projet de test même en cas d'échec.

Le compte de test doit exister avec `email_confirmed_at` renseigné. Sur une base neuve, le créer
dans *SQL Editor* (adapter l'empreinte bcrypt, jamais un mot de passe en clair) :

```sql
with new_user as (
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
    'miracraft-verify@miracraft.dev', '<bcrypt>', now(),
    '{"provider":"email","providers":["email"]}', '{"email_verified":true}', now(), now(),
    '', '', '', ''
  )
  returning id, email
)
insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), id, id::text, jsonb_build_object('sub', id::text, 'email', email), 'email', now(), now(), now()
from new_user;
```

### 6.4 Brancher l'application

```bash
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<clé publishable>
```

```ts
import { createClient } from '@supabase/supabase-js';
import { createSupabaseBackend } from './src/engines/supabase-backend.ts';
import { SupabaseProjectStore } from './src/engines/project-store-supabase.ts';

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
const store = new SupabaseProjectStore(createSupabaseBackend(supabase));
```

`createSupabaseBackend` ne dépend pas du paquet : les types attendus sont structurels (PostgREST
`from().select().eq().maybeSingle()` et `storage.from().upload/download/remove`). Les politiques RLS
supposent une session `authenticated` : sans connexion utilisateur, les lectures reviennent vides.

## 7. Limites assumées

- Pas encore d'authentification dans l'application : les politiques RLS supposent une session
  `authenticated`, donc le stockage cloud n'est pas branché à l'interface.
- L'isolement entre deux comptes authentifiés découle des politiques `owner = auth.uid()` mais n'a
  pas été rejoué avec un second compte ; seul l'écart anonyme / authentifié est mesuré.
- Pas de cache hors ligne : le stockage local (`FileProjectStore`) et le stockage cloud sont deux
  implémentations du même contrat, sans synchronisation.
- Ramassage des objets orphelins, partage de projet entre utilisateurs et historique de révisions
  (au-delà du compteur) restent à concevoir. Une écriture en conflit laisse un objet partagé par
  empreinte ; la suppression ne retire que l'objet référencé.

## 8. Tests

`src/engines/project-store-supabase.test.ts` — 12 tests hors ligne : aller-retour, adressage par
contenu, conflit d'écriture sans altération, CAS protégeant même sans jeton, empreinte altérée,
ligne désynchronisée, conteneur invalide jamais envoyé, tri de la liste, suppression, normalisation
UTC, et vérification des requêtes émises (table, filtres `id` + `updated_at`, bucket, `upsert`).

`scripts/verify-supabase.mjs` — 18 contrôles contre l'instance réelle, rejoués le 2026-12-05.
