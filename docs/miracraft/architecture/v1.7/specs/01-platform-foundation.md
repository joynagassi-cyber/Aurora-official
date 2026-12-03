# MIRACraft — Platform Foundation

**Version :** 0.3  
**Document :** `01-platform-foundation.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Platform Foundation

### 1.1. Identité, espaces et permissions

Responsabilités :

- comptes et profils utilisateurs ;
- espaces personnels, organisations, Workspaces et équipes ;
- memberships, rôles et permissions contextuelles ;
- partage des projets et ressources ;
- séparation stricte des données entre espaces et organisations ;
- présence, sessions collaboratives et révocation d'accès ;
- journalisation des actions sensibles.

**Décision produit retenue :** MIRACraft prend en charge le travail individuel, le travail en équipe et le travail dans des organisations. Les interactions souhaitées sont les commentaires/annotations, l'édition simultanée, la revue/validation, le handoff et l'historique des contributions.

**Proposition d'architecture :** un domaine transversal `Collaboration Platform` fournit ces capacités aux quatre studios prioritaires via des contrats communs et des adaptateurs propres à chaque moteur.

**À décider :** hiérarchie exacte des espaces, propriété juridique des créations, politique d'invités externes, fonctionnement hors ligne, catalogue final de permissions et modèle commercial multi-utilisateur. Voir `13-collaboration-platform.md`.

### 1.2. Project Service

Le projet est l'enveloppe de cycle de vie. Il relie l'utilisateur, le studio, le document natif, les ressources, les versions et les exports.

Métadonnées conceptuelles minimales :

- `project_id` ;
- `workspace_id` ;
- `created_by_user_id` ;
- référence de propriété (`owner_subject`) lorsque le modèle de propriété sera décidé ;
- responsable opérationnel éventuel (`current_responsible_id`) ;
- `studio_id` ;
- `document_type` ;
- `document_schema_version` ;
- `title` et métadonnées descriptives ;
- `created_at`, `updated_at` ;
- `current_revision_id` ;
- statut du projet et politique de partage (`sharing_policy_id` ou mécanisme équivalent).

Le créateur initial, le propriétaire, le responsable opérationnel et les collaborateurs autorisés sont des notions distinctes. Ne pas les regrouper dans un unique champ `owner_id`.

Un projet possède un Workspace de rattachement principal. Il peut être partagé avec d'autres utilisateurs ou équipes sans duplication, selon les autorisations applicables. Le modèle relationnel détaillé est spécifié dans `13-collaboration-platform.md`.

Le projet ne doit pas stocker dans son enveloppe un schéma universel qui prétend décrire tous les objets graphiques, musicaux, produits ou animés.

### 1.3. Document Model

Chaque Creative Engine possède son modèle natif. L'enveloppe commune référence ce document et gère son cycle de vie.

```text
MIRACraft Project
├── Project Metadata
├── Studio Reference
├── Native Document
│   ├── Engine ID
│   ├── Document Type
│   ├── Schema Version
│   └── Engine-owned Structure
├── Resource References
├── Revision History
├── Operation History
└── Export Records
```

Un moteur reste propriétaire de la sémantique de son document. Les autres modules ne doivent pas modifier directement sa structure interne.

### 1.4. Shared Asset & Resource System

Le `Asset & Resource Management System` gère l'identité, l'ingestion, les métadonnées, les versions, les représentations, les dépendances, la provenance, les droits déclarés, le partage et le cycle de vie des ressources réutilisables.

Il distingue :

- `Resource` : enveloppe logique stable d'un élément géré ;
- `Asset` : ressource de contenu (image, vecteur, police, son, personnage, etc.) ;
- `Native Document` : document éditable appartenant à un Creative Engine ;
- `Resource Version` : version immuable du contenu ;
- `Representation` : miniature, aperçu, proxy, conversion ou dérivé ;
- `Resource Reference` : lien versionné depuis un projet ou document ;
- `Dependency` : relation indiquant qu'un document ou une ressource dépend d'un autre élément.

Le système prend en charge une classification extensible : raster/photo, vector/illustration, typography, brand resources, UI resources, character/motion, audio/video, 3D/spatial, documents/références et résultats générés.

**Principes proposés :**

- identité de ressource distincte des fichiers et emplacements physiques ;
- versions publiées immuables ;
- références épinglées à une version précise par défaut ;
- mises à jour des ressources sans modification silencieuse des projets consommateurs ;
- conservation de la provenance et des droits d'utilisation connus, sans inventer les informations inconnues ;
- graphe de dépendances et analyse d'impact avant mise à jour incompatible ou suppression ;
- ingestion contrôlée avec quarantaine, validation, extraction et génération asynchrone des représentations ;
- permissions distinctes pour découvrir, prévisualiser, télécharger, utiliser, modifier, partager et supprimer.

Un moteur consomme et publie les ressources via son `Resource Adapter`. Il reste propriétaire de la sémantique de ses documents natifs et des conversions métier qu'il exécute.

La spécification détaillée, les modèles conceptuels, le cycle d'ingestion, les droits, les contrats moteurs et les critères `RES-001` à `RES-025` sont définis dans `14-asset-resource-management.md`.

### 1.5. Storage & Media Infrastructure

Le stockage physique est abstrait derrière le Resource Service. Les identifiants métier ne doivent pas exposer de chemins physiques ou d'URLs permanentes.

Séparer conceptuellement :

- stockage des métadonnées et relations ;
- stockage des fichiers sources ;
- stockage des aperçus et dérivés ;
- fichiers temporaires et caches ;
- résultats des tâches de rendu et d'export.

Le choix des fournisseurs et technologies est **à décider** après les besoins de volumétrie, de latence, de coût et de traitement. Les règles d'ingestion, de représentation, de cache, de déduplication et de sécurité des fichiers sont détaillées dans `14-asset-resource-management.md`.

### 1.6. History & Revision Service

Le système doit pouvoir retrouver les états antérieurs d'un projet et expliquer les changements.

Concepts à distinguer :

- **Revision :** état cohérent du document à un instant donné ;
- **Operation :** action ou transformation qui modifie un document ;
- **Snapshot :** copie d'état servant à accélérer la restauration ;
- **Undo / Redo :** mécanisme propre au moteur, exposé via un contrat commun ;
- **Audit event :** trace de qui a demandé, autorisé ou exécuté une action ;
- **Activity event :** événement significatif destiné au flux d'activité des collaborateurs.

Toutes les opérations ne sont pas nécessairement annulables par une simple inversion. Le moteur doit déclarer sa stratégie : opération inverse, restauration de snapshot, compensation ou absence d'annulation garantie.

En contexte collaboratif, l'Undo d'un utilisateur ne doit pas effacer les modifications indépendantes d'un autre. Les annulations multi-utilisateurs reposent sur des opérations compensatoires ou une stratégie déclarée par le moteur. Distinguer Operation History, Version History, Activity Feed et Audit Log.

Pour les contrats détaillés de présence, synchronisation, commentaires, revue et handoff, voir `13-collaboration-platform.md`.

### 1.7. Workflow Service

**Proposition d'architecture :** la Platform Foundation héberge ou expose un domaine `Creative Workflow & Automation` chargé du registre des définitions, des versions publiées, des déclencheurs, des Runs, des Human Tasks, de l'état durable, des politiques et de l'audit.

Le Workflow Service référence les projets, documents, ressources, Design System releases, opérations, jobs et événements existants. Il ne copie pas leurs modèles natifs et ne contourne pas les services propriétaires. Les détails sont définis dans les spécifications 17 à 19.


### 1.8. Publishing & Delivery Service

**Proposition d'architecture :** un domaine `Publishing & Delivery` gère les profils de sortie, preflight reports, Artifact Builds, artifacts, packages, publications, releases, destinataires et livraisons.

Le projet conserve la référence à ses documents natifs et révisions. Les artifacts sont des résultats immuables liés à une révision source et à des versions de dépendances épinglées ; ils ne remplacent pas le document natif.

Le service distingue :

- `Export` : création d'artifacts ou de packages privés ;
- `Publication` : mise à disposition d'une release sur une destination ;
- `Delivery` : remise contrôlée à un ou plusieurs destinataires ;
- `Handoff` : transfert de responsabilité ou de travail, défini par Collaboration Platform.

Le moteur reste propriétaire du rendu sémantique. Le Background Execution Runtime exécute les builds et transferts longs. Les Destination Adapters communiquent avec les systèmes autorisés. Les détails et critères `PDL-001` à `PDL-040` figurent dans `20-publishing-delivery-foundation.md`, `21-export-profiles-artifact-build.md` et `22-publishing-destinations-delivery-governance.md`.


## Quality Assurance & Validation — responsabilité proposée

La plateforme orchestre les Quality Profiles, Validation Runs, rapports, findings, preuves et exceptions. Les règles métier propres aux documents restent dans les adapters des Creative Engines. Le QA ne remplace pas le preflight d'export ni la validation humaine. Les détails sont dans les spécifications 23 à 25.

## 3. Domaines partagés complémentaires

Le Platform Foundation s'intègre aussi à :

- Model Gateway et Agent Runtime pour les tâches IA contrôlées ;
- API/Event Architecture pour contrats inter-domaines ;
- Data Lifecycle pour source de vérité, classification, rétention et suppression ;
- Security & Privacy pour identité, secrets, scopes et isolation tenant ;
- Observability pour traces, métriques et incidents ;
- Metering & Entitlements pour quotas et droits d'usage ;
- Search & Discovery pour index dérivés soumis aux permissions ;
- Notifications pour événements actionnables ;
- Product Analytics pour mesures minimisées et séparées des audits.

Ces domaines ne doivent pas devenir une collection de tables centrales sans propriétaire. Chaque donnée a un domaine source de vérité, un contrat et un cycle de vie.

## 4. Droits, provenance et administration

Le Resource System référence les droits et la provenance des versions de ressources ; Publishing & Delivery peut demander un Rights Preflight adapté au contexte d'usage. Les droits inconnus doivent rester inconnus et ne pas être considérés comme une autorisation implicite.

Les opérations internes de support, diagnostic, administration, modération et accès d'urgence sont gouvernées par un domaine distinct. Les rôles d'administration plateforme ne donnent pas automatiquement accès aux documents natifs privés.

Références : `41-ip-rights-licensing-creative-provenance.md` et `42-platform-admin-support-trust-operations.md`.

## Garde-fous de réalisation

- Les domaines listés ici sont des frontières logiques et des propriétaires de données, pas une liste de microservices à déployer.
- Pour le premier produit, privilégier une base transactionnelle cohérente et des modules clairement séparés ; les index, caches et projections restent dérivés.
- Ne créer une abstraction de service que lorsqu'un contrat est partagé par au moins deux usages réels ou qu'une séparation apporte une valeur mesurable.
