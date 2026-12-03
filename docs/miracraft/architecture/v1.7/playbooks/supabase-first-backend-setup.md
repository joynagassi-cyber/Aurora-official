# Playbook — Mettre en place le backend Supabase de MIRACraft

## Résultat attendu

Un développeur peut démarrer le backend en local, appliquer les migrations, connecter un client Web, tester RLS, importer un asset, créer une tâche de fond et recevoir son état sans exposer de secret.

## Préconditions

- Node.js/pnpm versions définies dans le dépôt.
- Supabase CLI version épinglée.
- Docker Desktop, Podman ou runtime compatible avec l'API Docker.
- Projet Supabase dev séparé du staging/production.

## Structure de dépôt proposée

```text
supabase/
  config.jsonc  # créé par supabase init avec CLI 3.4.0+ ; TOML existant accepté
  migrations/
  functions/
    create-project/
    submit-document-operation/
    create-media-job/
    storage-webhook/
  tests/
    rls/
    rpc/
    edge/
apps/
  web/
packages/
  document-schemas/
  studio-contracts/
services/
  media-worker/
  render-worker/
```

Les workers peuvent être regroupés dans un service conteneurisé au début ; les dossiers décrivent les responsabilités, pas obligatoirement des déploiements distincts.

## Étapes

1. Lire `supabase --version` et `supabase --help`. Épingler la version réellement utilisée dans le dépôt et la CI ; ne pas supposer la disponibilité d'une commande récente.
2. Exécuter `supabase init`. Avec CLI 3.4.0+, vérifier `supabase/config.jsonc`. Un dépôt existant peut conserver `config.toml`. Ne pas garder plusieurs configurations concurrentes ; valider avec `supabase config validate` lorsque la version CLI l'expose.
3. Démarrer l'environnement local avec `supabase start`, noter les URLs et clés locales et vérifier que le Dashboard local et PostgreSQL répondent.
4. Créer les migrations avec `supabase migration new <nom-descriptif>`. Définir d'abord les tables minimales `organizations`, `workspaces`, `memberships`, `projects` et `documents`. Ne pas éditer le schéma de production depuis le Dashboard sans reporter ensuite le changement dans une migration versionnée.
5. Activer RLS sur chaque table exposée par la Data API. Vérifier séparément les GRANT/permissions de schéma et de table : RLS filtre les lignes, il ne rend pas une table inaccessible à lui seul.
6. Écrire des politiques fondées sur les relations de membership et les scopes projet/workspace. Prévoir les cas owner, membre, invité, non-membre et membre révoqué. Pour UPDATE, tester `USING` et `WITH CHECK` ; une policy SELECT compatible est également nécessaire pour que l'UPDATE puisse cibler la ligne.
7. Configurer Supabase Auth et le client Web avec la clé publishable `sb_publishable_…`. Le JWT de session identifie l'utilisateur ; la clé de projet est envoyée dans `apikey`. Ne jamais utiliser `user_metadata` pour décider des permissions.
8. Créer une Edge Function utilisateur utilisant `@supabase/server` avec `withSupabase({ auth: 'user' }, handler)`. Tester un appel sans session, un appel avec session et un accès refusé par RLS ; vérifier que le handler utilise le client RLS-scoped fourni par le SDK.
9. Configurer le parcours de nouvelles clés conformément à la documentation Supabase. Si `verify_jwt = false` est nécessaire parce que l'authentification est effectuée par `@supabase/server`, le wrapper doit être présent dans le handler. `verify_jwt = false` seul n'authentifie aucun appel et constitue un défaut de sécurité.
10. Ne créer une Edge Function machine utilisant `withSupabase({ auth: 'secret' }, handler)` que si une opération exige réellement un privilège serveur. Prouver que la clé `sb_secret_…` reste uniquement dans l'environnement serveur/worker et que le nombre d'opérations qui contournent RLS est limité et audité.
11. Créer les buckets privés et les policies `storage.objects`. Tester les droits de lecture, création, remplacement et suppression. Un `upsert` Storage exige INSERT, SELECT et UPDATE ; vérifier les trois chemins.
12. Tester l'upload standard pour petits fichiers et TUS/resumable pour les fichiers de plus de 6 MB ou les connexions instables. Créer une nouvelle version métier avec un chemin immuable ; ne pas dépendre du versioning objet Public Alpha comme source de vérité.
13. Implémenter une mutation documentaire via RPC SQL ou Edge Function : vérifier membership, permission, `base_revision`, préconditions et clé d'idempotence, puis enregistrer atomiquement l'opération et la nouvelle révision. Interdire l'écrasement arbitraire du document par le client.
14. Créer la file Supabase Queues/pgmq et la table métier `jobs`. Le message doit référencer un `job_id` et des identifiants de versions d'entrée, pas contenir un document complet ou un média.
15. Démarrer un worker conteneurisé minimal. Il lit le job, vérifie droits/versions/checksums, exécute une opération bornée, écrit l'artifact et met à jour l'état du job.
16. Simuler un arrêt après écriture de l'artifact mais avant acquittement du message. Faire redélivrer le message et vérifier qu'une clé d'idempotence évite le doublon d'artifact et les effets métier dupliqués.
17. Publier un événement via Realtime Broadcast privé seulement après le commit PostgreSQL. Tester un abonné autorisé, un non-membre, une révocation d'accès et une reconnexion ; conserver Presence pour les états temporaires.
18. Repartir d'une base locale vide, appliquer toutes les migrations, exécuter les tests RLS/RPC/Edge/Storage/Queues/Realtime et vérifier que le même schéma est obtenu dans l'environnement de staging.

## Règles de sécurité

- Utiliser la clé publishable (`sb_publishable_…`) dans le client ; les clés secret (`sb_secret_…`) restent côté serveur. Les clés legacy `anon`/`service_role` sont à traiter comme un chemin de compatibilité/migration ; les nouvelles intégrations utilisent le modèle publishable/secret documenté par Supabase. Ne pas affirmer une date de retrait non confirmée par une annonce officielle actuelle.
- Aucune clé secret (`sb_secret_…` ou ancienne `service_role`) dans le frontend, les logs, les fixtures ou les captures.
- Tester les URLs signées : elles sont des bearer tokens, ne sont pas révocables individuellement et peuvent rester servies par le CDN selon le cacheControl ; définir TTL/cache par sensibilité et la procédure de retrait urgent.
- Pour le nouveau modèle de clés, utiliser `@supabase/server` (`auth: 'user'` pour l'utilisateur, `auth: 'secret'` pour une identité machine privilégiée). `verify_jwt = false` n'est jamais suffisant en soi : le wrapper ou une validation explicite doit authentifier l'appel.
- La clé projet `sb_publishable_…` ou `sb_secret_…` passe dans `apikey`; le JWT utilisateur reste le jeton d'identité dans `Authorization` lorsqu'il est requis. Ne jamais placer une clé projet dans `Authorization: Bearer`.
- Ne jamais utiliser `user_metadata` pour les permissions ; l'utilisateur peut la modifier. `app_metadata` est serveur, mais son contenu dans le JWT peut rester obsolète jusqu'au refresh. Pour les vérifications de membership et révocations qui doivent prendre effet rapidement, relire les tables MIRACraft.
- Les vues exposées utilisent `security_invoker = true` sur PostgreSQL 15+ ; les fonctions `SECURITY DEFINER` sont minimisées, non exposées, avec `search_path` sûr et noms qualifiés.
- Les politiques UPDATE incluent `USING` et `WITH CHECK`. Les tests couvrent les cas membre/non-membre, rôle insuffisant et utilisateur révoqué.
- Les policies `storage.objects` vérifient upload initial et upsert : ce dernier demande INSERT, SELECT et UPDATE.
- Ne pas autoriser de mise à jour brute d'un document qui contourne l'Operation System.
- Signer les URLs temporaires ; ne pas rendre public un bucket privé pour faciliter le développement.

## Preuves à conserver

Commit, versions CLI/SDK, migrations, sortie des tests RLS, test d'upload/reprise, logs non sensibles du worker, preuve du retry idempotent, coût et limites observées.

## Conditions d'arrêt

Arrêter le POC si l'isolation RLS n'est pas prouvée, si le secret apparaît dans le bundle client, si un job rejoué crée un artifact en double ou si les migrations ne reproduisent pas le même schéma.

## Références Supabase à garder à jour

- [CLI config formats](https://supabase.com/docs/guides/local-development/cli/config-formats)
- [RLS et sécurité des vues](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Storage access control](https://supabase.com/docs/guides/storage/security/access-control)
- [Object Versioning](https://supabase.com/docs/guides/storage/buckets/object-versioning) — Public Alpha, non requis pour le versioning métier MIRACraft.
- [New API keys and `@supabase/server` Edge auth](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys) — suivre le modèle d'authentification des handlers.
