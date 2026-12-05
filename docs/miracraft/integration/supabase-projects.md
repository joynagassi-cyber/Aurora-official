# Projets `.miracraft` sur Supabase

**Statut :** adaptateur et migration écrits et testés hors ligne (12 tests) ; **migration non appliquée**
à une instance Supabase dans cette session. La cible visée est le projet `hhgovvrnalibhgpakswi`
(« Lumina-project ») — appliquer la migration demande une validation explicite.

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

```bash
supabase db push                     # applique supabase/migrations/20261205120000_miracraft_projects.sql
```

```ts
import { createClient } from '@supabase/supabase-js';
import { createSupabaseBackend } from './src/engines/supabase-backend.ts';
import { SupabaseProjectStore } from './src/engines/project-store-supabase.ts';

const supabase = createClient(url, publishableKey);
const store = new SupabaseProjectStore(createSupabaseBackend(supabase));
```

`createSupabaseBackend` ne dépend pas du paquet : les types attendus sont structurels (PostgREST
`from().select().eq().maybeSingle()` et `storage.from().upload/download/remove`).

## 7. Limites assumées

- Pas encore d'authentification dans l'application : les politiques RLS supposent une session
  `authenticated`, donc le stockage cloud n'est pas branché à l'interface.
- Pas de cache hors ligne : le stockage local (`FileProjectStore`) et le stockage cloud sont deux
  implémentations du même contrat, sans synchronisation.
- Ramassage des objets orphelins, partage de projet entre utilisateurs et historique de révisions
  (au-delà du compteur) restent à concevoir.

## 8. Tests

`src/engines/project-store-supabase.test.ts` — 12 tests : aller-retour, adressage par contenu,
conflit d'écriture sans altération, CAS protégeant même sans jeton, empreinte altérée, ligne
désynchronisée, conteneur invalide jamais envoyé, tri de la liste, suppression, normalisation UTC,
et vérification des requêtes émises (table, filtres `id` + `updated_at`, bucket, `upsert`).
