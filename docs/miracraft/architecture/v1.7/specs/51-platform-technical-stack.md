# MIRACraft — Socle technique et frontières d'exécution

**Document :** `51-platform-technical-stack.md`  
**Statut :** Supabase retenu dans le périmètre ADR-028 ; frameworks et moteurs soumis aux ADR/POC  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification technique de plateforme  
**Décisions liées :** ADR-019, ADR-028, ADR-030

## 1. But

Définir un socle Web-first capable de servir quatre studios spécialisés, en réutilisant Supabase pour les services backend communs et en séparant le rendu créatif des opérations serveur courtes.

## 2. Décisions et propositions

### Décisions prises par le propriétaire

- Supabase est le backend managé principal pour Auth, PostgreSQL, RLS, Storage, Realtime, Edge Functions et Queues/pgmq, dans les limites de l'ADR-028.
- La première plateforme est le Web.
- Capacitor viendra ensuite uniquement pour iOS et Android.
- Electron est différé pour le client desktop.

### Propositions qui restent à prouver

- React + TypeScript + Vite pour l'application Web et le shell des studios.
- CanvasKit/Skia comme candidat de rendu Graphic.
- Paper.js comme candidat de géométrie vectorielle.
- PixiJS comme candidat de preview Animation.
- libvips/Sharp et FFmpeg dans des workers conteneurisés.
- React Flow pour les diagrammes et parcours Product Design.
- Penpot intégré ou éditeur UI natif pour les écrans et prototypes.

Une technologie n'est pas acceptée simplement parce qu'elle apparaît dans cette spécification. Les ADR et POC déterminent les décisions finales.

## 3. Architecture logique

```text
WEB APP — React + TypeScript + Vite (candidats)
  ├── Shared Application Shell
  ├── Graphic Studio
  ├── Brand Studio
  ├── Animation Studio
  └── Product Design Studio
          │
          └── Supabase JS client + publishable key
                    │
                    ▼
SUPABASE — backend managé retenu
  ├── Auth
  ├── PostgreSQL + RLS + SQL/RPC + migrations
  ├── Storage
  ├── Realtime: Broadcast + Presence
  ├── Edge Functions: actions courtes
  └── Queues / pgmq: dispatch des traitements
                    │
                    ▼
WORKERS SÉPARÉS — ajoutés selon les besoins
  ├── Image worker: libvips/Sharp
  ├── Render worker: documents, PDF, exports
  ├── Video worker: FFmpeg et muxing
  └── AI/ML worker: segmentation ou calcul spécialisé
```

Ce diagramme définit des responsabilités, pas un nombre imposé de services. Un premier worker conteneurisé peut traiter plusieurs familles de jobs avec des limites CPU/RAM distinctes. Séparer les workers uniquement lorsque les dépendances, charges ou exigences d'isolation le justifient.

## 4. Socle applicatif

| Couche | Technologie | Statut et responsabilité |
|---|---|---|
| Application Web | React + TypeScript + Vite | Proposition pour le shell et les éditeurs ; ADR-019/POC à conclure |
| Client backend | `@supabase/supabase-js` | Intégration Auth, Data API, Storage et Realtime |
| Authentification | Supabase Auth | Retenu dans ADR-028 |
| Base de données | Supabase PostgreSQL | Retenu dans ADR-028 |
| Autorisation | RLS + tables MIRACraft de membership/access | Exigence de sécurité, test obligatoire |
| Stockage | Supabase Storage | Retenu dans ADR-028 ; versions métier gérées par MIRACraft |
| Temps réel | Supabase Realtime | Retenu comme transport initial ; flux de collaboration à mesurer |
| Fonctions serveur | Supabase Edge Functions | Retenu pour les actions compatibles avec les limites du runtime |
| File | Supabase Queues/pgmq | Retenue dans le périmètre ADR-028 ; workers idempotents obligatoires |
| Traitements lourds | Workers conteneurisés externes | Nécessaires pour rendu, média, vidéo et calcul spécialisé |
| Mobile ultérieur | Capacitor | Décision de plateforme : iOS et Android après validation Web |
| Desktop ultérieur | Electron | Différé après Web et mobile |

NestJS, Drizzle, BullMQ et Valkey ne sont pas le socle initial. Ils peuvent être réévalués uniquement si un besoin mesuré dépasse les capacités retenues ou si un service spécialisé devient nécessaire.

## 5. Supabase : frontières à respecter

### 5.1 Auth, clés et RLS

- Le client Web utilise une clé publishable `sb_publishable_…` et le JWT utilisateur.
- Une clé secret `sb_secret_…` reste côté serveur et ne doit jamais entrer dans un bundle navigateur ou mobile.
- Les clés `sb_publishable_…` et `sb_secret_…` constituent le modèle de clés à utiliser pour les nouveaux environnements. Les clés legacy `anon` et `service_role` restent un sujet de migration documenté par Supabase ; ne pas créer de nouvelles intégrations dépendantes de ces anciennes clés.
- `sb_publishable_…` est publique et s'utilise côté client avec le JWT de session utilisateur. `sb_secret_…` est une clé serveur privilégiée qui contourne RLS : elle ne doit jamais apparaître dans le navigateur, Capacitor, Electron, une variable `VITE_`/`NEXT_PUBLIC_`, un log ou un artefact distribué.
- Dans les Edge Functions utilisant les nouvelles clés, les clés de projet sont transmises dans l'en-tête `apikey`, pas comme `Authorization: Bearer`. Pour les fonctions utilisateur, utiliser `@supabase/server` avec `auth: 'user'` ; pour les appels machine/serveur, `auth: 'secret'` uniquement lorsqu'un accès privilégié est réellement nécessaire. Si `verify_jwt = false` est utilisé avec les nouvelles clés, le wrapper `@supabase/server` ou une validation applicative explicite doit obligatoirement protéger chaque fonction ; ne jamais désactiver la vérification sans remettre une authentification dans le handler.
- Toute table exposée via la Data API doit avoir RLS et des privilèges minimaux.
- Les entités `Organization`, `Workspace`, `Team`, `Membership`, `Project` et `AccessGrant` restent des modèles MIRACraft. Le rôle ne doit pas être déduit d'un champ libre modifiable par l'utilisateur.
- Les schémas internes non destinés au client ne sont pas exposés à la Data API.
- Ne jamais utiliser `user_metadata` pour l'autorisation ; l'utilisateur peut la modifier. `app_metadata` est géré côté serveur, mais les claims JWT ne sont pas instantanément rafraîchis après un changement de rôle. Pour les révocations sensibles, relire la membership en base.
- RLS et GRANT Data API sont testés séparément. Toute table exposée est protégée par RLS ; les vues exposées utilisent `security_invoker = true` sur PostgreSQL 15+.
- Les politiques UPDATE utilisent `USING` + `WITH CHECK`. Les fonctions `SECURITY DEFINER` sont rares, dans un schéma non exposé, avec `search_path` fixé et noms de schémas qualifiés.
- Les politiques Storage pour `upsert` demandent INSERT, SELECT et UPDATE ; tester séparément upload initial et remplacement.

### 5.2 Base et migrations

PostgreSQL conserve les données métier structurées : projets, documents, opérations, révisions, permissions, commentaires, reviews, jobs et métadonnées de ressources. Les documents natifs utilisent des schémas versionnés propres aux moteurs ; ils ne sont pas aplatis dans un modèle universel.

Les migrations SQL versionnées via Supabase CLI constituent la source de vérité. `supabase init` crée `config.jsonc` avec CLI 3.4.0+ ; `config.toml` reste valide pour les projets existants. La version CLI doit être épinglée dans le dépôt et la CI. Le Dashboard ne doit pas devenir une deuxième source de schéma. Générer les types TypeScript à partir du schéma et tester les migrations localement avant staging.

### 5.3 Edge Functions et authentification des handlers

Utiliser Edge Functions pour les actions serveur courtes : webhooks, appels fournisseur, vérification d'accès, création de jobs, génération de liens temporaires et orchestration légère.

Pour les nouvelles clés publishable/secret, préférer le SDK officiel `@supabase/server` dans les Edge Functions : `withSupabase({ auth: 'user' }, handler)` pour une action appelée par une personne connectée ; `withSupabase({ auth: 'secret' }, handler)` pour une fonction appelée par un worker ou un backend de confiance. Le contexte utilisateur fournit un client soumis à RLS ; le contexte secret fournit un client privilégié qui contourne RLS.

La configuration `verify_jwt = false` est nécessaire dans le parcours documenté des nouvelles clés, car le contrôle intégré historique comprend les anciennes clés JWT, pas le nouveau format. Cette valeur ne constitue pas une authentification : chaque fonction doit être enveloppée par `@supabase/server` avec le bon mode `auth`, ou par une validation applicative équivalente explicitement testée. Les clés de projet sont envoyées dans `apikey` ; le JWT de session utilisateur reste le jeton d'identité lorsqu'une fonction agit au nom d'un utilisateur. Les variables `SUPABASE_PUBLISHABLE_KEYS` et `SUPABASE_SECRET_KEYS` sont des objets JSON indexés par nom, pas de simples chaînes.

Ne pas utiliser `sb_secret_…` systématiquement pour les workers : il contourne RLS et accorde un pouvoir élevé. Le POC doit justifier chaque utilisation privilégiée ; si un worker n'a besoin que d'un sous-ensemble d'actions, préférer des RPC/contrats restreints et un contrôle serveur explicite.

Les limites hébergées documentées au 3 décembre 2026 comprennent 256 MB de mémoire, 2 secondes de CPU par isolate et un temps mural maximum de 150 s sur Free / 400 s sur les plans payants. Les fonctions Node nécessitant le multithreading, notamment libvips/Sharp, ne sont pas prises en charge dans cet environnement. Ces limites excluent le rendu principal, l'encodage vidéo, le traitement photo lourd et l'inférence GPU des Edge Functions.

### 5.4 Realtime

- Presence sert aux états temporaires des collaborateurs et à la présence dans un document ; ne pas y stocker l'historique.
- Broadcast sert aux curseurs, sélections, événements collaboratifs à diffuser et notifications de révision sur des canaux privés autorisés.
- Postgres Changes peut servir aux changements de tables moins fréquents ; ne pas l'utiliser par défaut pour chaque mouvement de curseur ou modification à haute fréquence.
- Les opérations confirmées et les révisions restent durables dans PostgreSQL. Un message Realtime n'est jamais une preuve de sauvegarde.
- Si le POC montre que Broadcast ne suffit pas pour une édition continue complexe, évaluer un serveur de collaboration spécialisé derrière le contrat commun avant d'imposer CRDT/OT à tous les moteurs.

### 5.5 Storage et versions

Les binaires restent dans Supabase Storage ; PostgreSQL conserve les IDs, métadonnées, empreintes, références de version et dépendances. Utiliser des chemins immuables par version métier (`asset_id/version_id/original.ext`). Utiliser TUS/resumable pour les fichiers supérieurs à environ 6 MB ou sur réseau instable.

Ne pas dépendre du versioning S3 Supabase comme système de version métier : la documentation consultée indique que le protocole S3 ne prend pas actuellement en charge ses sémantiques de versioning, et le versioning objet reste soumis à des limites de disponibilité.

Les URLs signées sont des jetons bearer : une URL déjà créée n'est pas révocable individuellement et peut rester utilisable jusqu'à expiration ; les réponses en cache CDN doivent aussi être prises en compte. Le TTL et `cacheControl` doivent être adaptés à la sensibilité, et les URLs signées ne sont pas conservées comme identifiants permanents dans les documents.

### 5.6 Queues et workers

Supabase Queues/pgmq transporte les références de jobs. La table métier `jobs` reste la source de l'état, du progrès et du résultat. Les messages peuvent redevenir visibles après expiration de leur fenêtre de visibilité si le worker ne les acquitte pas ; chaque worker doit donc être idempotent.

Le message transporte un `job_id`, une clé d'idempotence et des références à une révision et des ressources immuables. Le worker vérifie les autorisations nécessaires, produit un artifact, persiste son état et acquitte/ archive le message après le commit métier.

## 6. Organisation des données

Modèle logique à confirmer par migrations et POC RLS :

- `public` : vues ou tables explicitement exposées via Data API ;
- `app` : utilisateurs applicatifs, organisations, workspaces, teams et memberships ;
- `creative` : projets, documents, opérations, révisions et snapshots ;
- `assets` : ressources, versions, représentations et dépendances ;
- `collaboration` : commentaires, reviews, handoffs et présence persistante si nécessaire ;
- `jobs` : état métier des traitements ;
- `audit` : événements de sécurité et actions privilégiées.

Ces noms sont une proposition de découpage logique, pas une obligation de créer plusieurs schémas si le POC montre que cela complique inutilement RLS et migrations.

## 7. Frontières de calcul

| Type de travail | Exemples | Runtime proposé |
|---|---|---|
| Interaction immédiate | Canvas, sélection, zoom, preview | Navigateur et GPU local selon capacités |
| Action serveur courte | Autoriser une commande, webhook, création de job | SQL/RPC ou Edge Function |
| Traitement image CPU | Miniature, conversion, proxy, tuiles | Worker libvips/Sharp conteneurisé |
| Rendu documentaire | PDF, export haute résolution | Worker de rendu dédié si nécessaire |
| Rendu vidéo | Montage, encodage, muxing | Worker FFmpeg isolé |
| IA/ML lourde | Segmentation, traitement image/vidéo | Worker CPU/GPU ou fournisseur externe derrière adapter |
| Temps réel | Présence, curseurs, événements de document | Supabase Realtime, puis serveur dédié si preuve nécessaire |

## 8. Plateformes

1. Web d'abord : application utilisable dans les navigateurs cibles, sans runtime natif obligatoire.
2. Mobile ensuite : Capacitor pour iOS et Android ; plugins Swift/Kotlin uniquement pour les accès natifs qui le nécessitent.
3. Desktop plus tard : Electron ; activer isolation de contexte, sandbox, Node Integration désactivée dans le renderer et IPC restreint.

Le moteur doit détecter les capacités WebGL2, WebGPU, WebCodecs, mémoire et codecs. Il ne doit jamais supposer que la même capacité existe sur tous les navigateurs, WebViews ou appareils.

## 9. Critères d'acceptation

- `PLT-001` Un client non authentifié ne lit aucune donnée privée.
- `PLT-002` Un membre accède uniquement aux ressources autorisées de ses espaces.
- `PLT-003` Un non-membre ne peut lire ni les tables, ni les objets Storage, ni les canaux Realtime privés d'une autre organisation.
- `PLT-004` Une clé secret ne se trouve dans aucun bundle client ni log.
- `PLT-005` Les migrations versionnées reproduisent le même schéma local et staging.
- `PLT-006` Un job relu ou rejoué ne produit pas deux artifacts métier.
- `PLT-007` Une Edge Function ne réalise pas de rendu lourd ou d'encodage vidéo.
- `PLT-008` La révocation d'un membre bloque les nouveaux accès authentifiés ; les limites des liens signés préexistants sont documentées et testées.
- `PLT-009` Les événements Realtime ne transportent ni blobs privés ni secrets.
- `PLT-010` Les coûts, latences, erreurs et volumes Storage/Realtime/Queues sont mesurés avant montée en charge.
- `PLT-011` Le worker reprend après interruption et termine ou signale explicitement le job.
- `PLT-012` Le Web fonctionne sans Capacitor ni Electron.

## 10. Références primaires

- Supabase secure data et clés : https://supabase.com/docs/guides/database/secure-data
- Migration publishable/secret keys : https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- Supabase Edge Function limits : https://supabase.com/docs/guides/functions/limits
- RLS : https://supabase.com/docs/guides/database/postgres/row-level-security
- Realtime Broadcast vs Postgres Changes : https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- Supabase Queues / pgmq : https://supabase.com/docs/guides/queues/pgmq
- Storage S3 compatibility : https://supabase.com/docs/guides/storage/s3/compatibility
- Resumable uploads : https://supabase.com/docs/guides/storage/uploads/resumable-uploads
- Storage signed URLs : https://supabase.com/docs/guides/storage/serving/downloads
- Storage Smart CDN : https://supabase.com/docs/guides/storage/cdn/smart-cdn

---

**Limite :** le choix Supabase est retenu par l'utilisateur dans le périmètre ADR-028. Les performances, quotas, coûts, régions, coûts de stockage et capacité Realtime adaptés à MIRACraft doivent être établis par POC sur le plan et les régions effectivement sélectionnés.

## Sources Supabase

- New API keys and Edge Function auth (`@supabase/server`) : https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- Edge Function limits : https://supabase.com/docs/guides/functions/limits
