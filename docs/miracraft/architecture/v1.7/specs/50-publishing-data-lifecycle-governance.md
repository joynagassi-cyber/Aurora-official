# MIRACraft — Publishing : données, cycle de vie et gouvernance

**Document :** `50-publishing-data-lifecycle-governance.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Spécification complémentaire ; décisions techniques ouvertes selon les ADR liés  
**Document parent :** [`20-publishing-delivery-foundation.md`](./20-publishing-delivery-foundation.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire les enregistrements, les états et les contrôles nécessaires pour préparer et remettre des livrables. La production des fichiers reste dans les profils et moteurs d’export ; les destinations et leurs connecteurs restent dans la spécification 22.

Ce document précise un sous-domaine. Il ne signifie pas qu'il doit être déployé comme un service indépendant. L'implémentation initiale peut rester un module du monolithe modulaire tant qu'une mesure ne justifie pas une séparation. Les critères d'acceptation restent dans le document parent, sauf mention contraire.

## Dépendances

Voir le document parent, les contrats d'API/événements applicables et les ADR du `DECISION-REGISTER.md`.

## Contenu détaillé

## 5. Modèle conceptuel des données

### 5.1 OutputProfile

Un profil déclare comment un moteur ou un système prépare une sortie.

Champs conceptuels :

- `profile_id`, `profile_version_id` ;
- `studio_id`, `engine_id` et version compatible ;
- nom, description et catégorie d'usage ;
- schéma des paramètres ;
- formats ou types d'outputs demandés ;
- contraintes dimensionnelles, temporelles ou de qualité lorsqu'elles s'appliquent ;
- dépendances requises ;
- contrôles preflight associés ;
- déclaration de fidélité et limites ;
- statut, propriétaire, scope et permissions.

Une version publiée d'un profil est immuable. Modifier un profil produit une nouvelle version.

### 5.2 PreflightReport

Le rapport est lié à une demande, une révision source, un profil et un ensemble de versions de dépendances.

Il contient :

- état global : `passed`, `passed_with_warnings` ou `blocked` ;
- contrôles exécutés et versions des validateurs ;
- erreurs bloquantes ;
- avertissements ;
- recommandations et actions possibles ;
- références aux ressources ou objets concernés ;
- date et identité de l'initiateur ;
- identifiants de corrélation.

Un rapport est un résultat de contrôle à un instant donné ; il ne garantit pas que les entrées ne changeront jamais. Un nouveau build doit réévaluer ses préconditions.

### 5.3 ArtifactBuild

Un build doit posséder au minimum :

- `build_id`, `project_id`, `document_id`, `studio_id` ;
- `source_revision_id` ;
- `profile_version_id` ;
- versions du moteur, renderer et processeurs pertinents ;
- références épinglées vers les dépendances ;
- paramètres normalisés ;
- demandeur et acteur d'exécution ;
- état, progression lorsque disponible, timestamps ;
- `preflight_report_id` ;
- artifacts produits ;
- avertissements, erreurs, logs expurgés et coûts éventuels ;
- idempotency key et correlation ID.

Un build doit pouvoir être retracé jusqu'aux entrées exactes qui l'ont produit.

### 5.4 Artifact

Un artifact est une sortie immuable référencée par un identifiant logique.

Métadonnées conceptuelles :

- `artifact_id`, `artifact_type`, MIME type si applicable ;
- taille, checksum et algorithme de checksum ;
- emplacement physique opaque ;
- build source et ordre dans le package ;
- métadonnées techniques déclarées ;
- classification et sensibilité ;
- date de création et politique de rétention ;
- provenance et droits connus hérités ou déclarés ;
- état de disponibilité.

L'URL ou le chemin temporaire de téléchargement n'est pas l'identifiant de l'artifact et ne doit pas devenir public par défaut.

### 5.5 PackageManifest

Un package contient une liste explicite d'artifacts et de métadonnées.

Le manifeste précise :

- package ID et version ;
- projet et révisions sources ;
- fichiers inclus et chemins logiques ;
- checksums ;
- ressources et versions référencées ;
- profils et versions de build ;
- notices de droits et attribution disponibles ;
- éléments omis, convertis ou aplatis ;
- instructions ou readme éventuel ;
- règles d'accès et de rétention.

Le package ne doit pas inclure les secrets, les données internes non autorisées ou les fichiers temporaires par défaut.

### 5.6 Publication et PublicationRelease

`Publication` représente la relation durable entre un contenu et une destination. `PublicationRelease` représente une version immuable publiée.

Une release référence :

- artifacts/package exacts ;
- publication et destination ;
- visibilité et métadonnées ;
- build et révision source ;
- état déclaré par le connecteur ;
- identifiant distant fourni par la destination ;
- dates, acteur et audit ;
- avertissements et limites de retrait.

Une nouvelle mise à jour crée une nouvelle release ou une nouvelle version distante selon les capacités de la destination. Le système ne suppose pas que toutes les destinations supportent les versions ou le rollback.

### 5.7 Delivery et DeliveryItem

`Delivery` représente une remise à des destinataires identifiés.

Il référence :

- projet ou contexte source ;
- émetteur ;
- destinataires et leurs scopes d'accès ;
- package/artifacts exacts ;
- révision source ;
- date d'envoi et date d'expiration éventuelle ;
- restrictions de consultation et téléchargement ;
- état de remise et accusés disponibles ;
- commentaires ou décisions éventuels ;
- preuve d'audit.

`DeliveryItem` référence chaque artifact, format, version et autorisation incluse dans la remise.

La propriété légale des créations et le transfert des droits ne sont jamais déduits du simple fait de livrer un fichier.

## 6. Parcours et cycles de vie

### 6.1 Export

1. L'utilisateur choisit un projet/document et une révision.
2. Il sélectionne un profil et les paramètres disponibles.
3. Le système résout les ressources et versions dépendantes.
4. Le Preflight Validator produit un rapport.
5. L'utilisateur traite les blocages et examine les avertissements.
6. Le build est lancé via le moteur et le Background Execution Runtime.
7. Les artifacts sont vérifiés, enregistrés et exposés selon les permissions.
8. L'utilisateur télécharge ou réutilise les résultats.

### 6.2 Publication

1. Sélection d'un artifact/package déjà construit ou demande d'un nouveau build.
2. Choix d'une destination autorisée et de sa visibilité.
3. Vérification des capacités, droits, politiques et contraintes de la destination.
4. Prévisualisation de la publication et confirmation requise.
5. Envoi via le Destination Adapter.
6. Enregistrement de l'identifiant distant et du résultat.
7. Suivi de la publication, de ses versions, mises à jour et possibilités de retrait.

### 6.3 Delivery

1. Sélection des livrables et des révisions exactes.
2. Définition du ou des destinataires.
3. Choix des éléments accessibles : aperçu, téléchargement, package ou document éditable si autorisé.
4. Application des permissions, restrictions et éventuelles dates d'expiration.
5. Preflight et création du package.
6. Confirmation de remise.
7. Envoi de l'accès ou du package.
8. Suivi des événements : envoyé, consulté, téléchargé, accepté ou refusé, uniquement si ces états sont vérifiables.
9. Mise à jour, expiration ou révocation selon les règles et capacités disponibles.

### 6.4 États proposés

**ArtifactBuild :** `queued`, `preflighting`, `blocked`, `building`, `packaging`, `succeeded`, `partial`, `failed`, `cancel_requested`, `cancelled`, `expired`.

**Publication :** `draft`, `preflight`, `ready`, `publishing`, `published`, `update_pending`, `failed`, `withdraw_requested`, `withdrawn`, `unknown_remote_state`.

**Delivery :** `draft`, `preflight`, `ready`, `sending`, `sent`, `partially_sent`, `viewed`, `downloaded`, `accepted`, `changes_requested`, `rejected`, `expired`, `revocation_requested`, `revoked`, `failed`.

Les états `viewed`, `downloaded`, `accepted` et `revoked` ne peuvent être utilisés que si le canal ou la destination fournit une preuve suffisante. L'ouverture d'un lien ne prouve pas que le contenu a été lu ou accepté.

## 7. Sécurité, droits et gouvernance

- Permissions distinctes pour créer un export, exécuter un build, télécharger, publier, livrer, modifier une publication et retirer un contenu.
- Revalidation des droits sur le projet, le document, les ressources, les Design System releases et la destination au moment de chaque action sensible.
- Respect des scopes de Workspace, organisation, projet et destinataire.
- Les secrets de destination sont conservés dans un service de secrets et uniquement référencés par identifiant opaque.
- Aucun secret, token, credential ou URL signée durable ne doit être inscrit dans un package, export, log, template ou rapport.
- Les destinations externes sont accessibles via des connecteurs approuvés avec allowlist, authentification, protection contre SSRF, anti-rejeu et limites de débit.
- Les téléchargements utilisent des accès temporaires ou médiés, soumis aux permissions, sans exposer les emplacements physiques.
- Les informations de droits inconnues restent explicitement inconnues ; un administrateur peut exiger une preuve ou bloquer une publication selon la politique de son espace.
- Les actions publiques ou externes doivent afficher leur audience et demander une confirmation selon la politique.
- Les notifications et reçus ne doivent pas révéler à d'autres membres des liens privés ou métadonnées auxquelles ils n'ont pas accès.
- Le système doit pouvoir auditer qui a demandé, approuvé, construit, publié, livré, consulté ou retiré un contenu lorsque l'information est disponible.

## Quality Report et Preflight

Publishing & Delivery peut exiger un Quality Report lié à la révision source avant un build, une publication ou une livraison. Cette exigence ne fusionne pas le QA avec le Preflight : le Quality Report évalue la création selon un profil ; le Preflight vérifie l'adéquation technique de l'export, de ses dépendances et de la destination. Les deux résultats doivent rester consultables séparément et être rattachés aux révisions exactes.
