# MIRACraft — Publishing Destinations, Delivery & Governance

**Version :** 0.1  
**Document :** `22-publishing-destinations-delivery-governance.md`  
**Statut :** Proposition d'architecture détaillée à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet

Cette spécification définit la mise à disposition des artifacts, les destinations internes/externes, les releases de publication, la remise de livrables, les accès des destinataires et les règles de gouvernance. Elle complète `20-publishing-delivery-foundation.md` et `21-export-profiles-artifact-build.md`.

## 2. Classes de destinations

Les destinations sont classées selon leur mode d'accès et leurs capacités. Cette classification ne signifie pas que tous les connecteurs seront présents au lancement.

| Classe | Description | Exemples conceptuels |
|---|---|---|
| Local Export | Artifact obtenu par téléchargement contrôlé. | Téléchargement d'un fichier ou package. |
| MIRACraft Private Share | Contenu rendu accessible dans un espace privé MIRACraft. | Aperçu protégé ou package accessible à des membres. |
| MIRACraft Delivery Page | Page de livraison dédiée à un destinataire. | Client consulte, télécharge ou répond selon permissions. |
| External Storage | Stockage externe connecté. | Fournisseur de stockage autorisé par un connecteur. |
| Web/CMS Destination | Site ou système de publication web. | CMS ou hébergement approuvé. |
| Social/Media Channel | Canal de distribution média. | Réseau ou plateforme disposant d'une API adaptée. |
| Developer Handoff | Destination de transmission vers une équipe technique. | Package d'interface, documentation et ressources. |
| Marketplace/Community | Distribution d'un template, asset ou package public. | Écosystème MIRACraft ou plateforme partenaire. |

Le catalogue initial de connecteurs est **à décider**. Aucune plateforme externe précise n'est engagée dans cette spécification.

## 3. Destination Registry & Adapter Contract

### 3.1. Destination Registry

Le registre contient :

- `destination_id`, `adapter_id`, version d'adaptateur ;
- fournisseur et type de destination ;
- capabilities déclarées ;
- scopes d'autorisation nécessaires ;
- types d'artifacts acceptés ;
- limites de taille, débit, visibilité ou rétention connues ;
- état du connecteur et compatibilité ;
- propriétaire de la connexion et scope organisation/Workspace ;
- références opaques vers les secrets et credentials.

### 3.2. Capabilities d'un adaptateur

Un adaptateur déclare séparément ce qu'il sait faire :

- `validate_destination` ;
- `validate_payload` ;
- `upload_artifact` ;
- `publish_release` ;
- `update_release` ;
- `schedule_release` si supporté ;
- `get_remote_status` ;
- `withdraw_release` ou `delete_remote_content` si supporté ;
- `create_access_link` ;
- `revoke_access` ;
- `get_receipt`.

Une destination ne doit pas être supposée supporter toutes les capacités. Le système vérifie la capability requise avant de proposer l'action à l'utilisateur.

### 3.3. Sécurité des adaptateurs

- Les credentials sont isolés, chiffrés et référencés par un secret manager.
- Les scopes OAuth/API sont minimaux et visibles à l'administrateur.
- Les destinations arbitraires et URLs non approuvées sont bloquées.
- Les requêtes sortantes protègent contre SSRF, redirections dangereuses, DNS rebinding et exfiltration.
- Les payloads sont validés et bornés avant transfert.
- Les callbacks/webhooks sont authentifiés, signés et protégés contre le rejeu.
- Les erreurs n'exposent ni secrets, ni données privées non autorisées.
- Les quotas et limites du fournisseur sont respectés.

## 4. Publication

### 4.1. Publication Model

Une `Publication` relie un contenu à une destination durable. Elle possède un état global, un propriétaire, un scope d'accès et une ou plusieurs releases.

Une `PublicationRelease` référence les artifacts exacts, le build, la révision source, les métadonnées, la visibilité et la réponse distante.

### 4.2. Cycle de vie

`draft → preflight → ready → publishing → published`

États supplémentaires : `update_pending`, `failed`, `withdraw_requested`, `withdrawn`, `unknown_remote_state`.

### 4.3. Visibilité

Les niveaux conceptuels :

- `private` : accessible uniquement au propriétaire et aux sujets explicitement autorisés ;
- `workspace` : accessible aux membres autorisés d'un Workspace ;
- `organization` : accessible dans un scope organisation selon les permissions ;
- `unlisted_link` : accessible par un lien sécurisé, si la destination prend en charge ce modèle ;
- `public` : accessible à une audience publique via une destination qui le permet.

La visibilité effective dépend également des capacités et politiques de la destination. Le système doit afficher la portée réelle avant publication.

### 4.4. Publication et mises à jour

- Une première publication crée une release identifiable.
- Une mise à jour crée une nouvelle release ou une version distante selon le connecteur.
- Les projets sources et leurs révisions restent indépendants de l'état distant.
- L'état distant est récupéré auprès du connecteur lorsqu'il le permet ; il ne doit pas être supposé.
- Le retrait d'une publication dépend de la capacité de la destination. Si le fournisseur ne confirme pas la suppression, le système indique `unknown_remote_state` ou `withdraw_requested` et ne prétend pas que le contenu a disparu.

### 4.5. Scheduling

La publication planifiée est une capacité optionnelle. Elle doit être activée uniquement pour les destinations qui la supportent et respecter les règles de fuseau horaire, réauthentification, expiration des credentials et revalidation des permissions avant envoi.

## 5. Delivery Manager

### 5.1. Objectifs

Permettre à un créateur, une équipe ou une organisation de remettre des livrables à un destinataire déterminé, sans exposer le projet complet par défaut.

### 5.2. Contenu d'une livraison

Une livraison peut contenir, selon sélection et permissions :

- des artifacts exportés ;
- un package de fichiers ;
- des aperçus ;
- une documentation ou un rapport ;
- des ressources nécessaires à l'utilisation des livrables ;
- un document natif éditable, uniquement si son partage a été explicitement autorisé.

Le partage d'un export ne confère pas automatiquement l'accès au document source, aux commentaires internes, à l'historique complet ou aux ressources non incluses.

### 5.3. Delivery Page

**Proposition d'architecture :** MIRACraft peut fournir une page de livraison protégée avec :

- identité de l'émetteur et informations de projet autorisées ;
- liste des éléments livrés ;
- aperçus et téléchargements selon permissions ;
- notices, versions et restrictions ;
- commentaires ou demandes de changement si activés ;
- statut de remise et événements vérifiables ;
- date d'expiration ou révocation éventuelle.

La page de livraison n'est pas un espace de travail complet et ne donne pas accès par défaut à l'éditeur natif.

### 5.4. Destinataires

Un destinataire peut être un utilisateur MIRACraft, un membre d'une organisation, un groupe autorisé ou un destinataire externe. Les modalités exactes d'invitation externe restent liées aux décisions ouvertes dans `13-collaboration-platform.md`.

Aucun lien secret permanent ne doit être considéré comme une authentification suffisante pour un livrable sensible. Les mécanismes d'accès, d'identification, de vérification et d'expiration doivent être configurables par politique.

### 5.5. Accusés et acceptation

Les événements possibles : `sent`, `delivered`, `accessed`, `downloaded`, `accepted`, `changes_requested`, `rejected`, `expired`, `revoked`.

Le système doit distinguer :

- confirmation d'envoi par MIRACraft ;
- confirmation de réception par un service externe ;
- ouverture d'une page ;
- téléchargement confirmé ;
- acceptation explicite par le destinataire.

Une ouverture ne prouve pas la lecture. Un téléchargement ne prouve pas l'acceptation. L'acceptation doit être une action explicite et horodatée.

## 6. Delivery Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Preflight
    Preflight --> Blocked
    Blocked --> Preflight
    Preflight --> Ready
    Ready --> Sending
    Sending --> Sent
    Sending --> PartiallySent
    Sending --> Failed
    Sent --> Viewed
    Sent --> Downloaded
    Viewed --> Downloaded
    Downloaded --> Accepted
    Downloaded --> ChangesRequested
    Downloaded --> Rejected
    Sent --> Expired
    Viewed --> Expired
    Downloaded --> Expired
    Sent --> RevocationRequested
    RevocationRequested --> Revoked
    RevocationRequested --> Failed
```

Les transitions exactes dépendent du canal. L'état `sent` indique que MIRACraft a accompli l'envoi ou créé l'accès ; il ne signifie pas nécessairement que le destinataire a reçu une notification ou consulté le contenu.

## 7. Révision, re-livraison et révocation

- Une livraison est liée à des artifacts et révisions exactes.
- Une modification de la source ne change pas la livraison déjà envoyée.
- Une nouvelle livraison ou release est créée pour les changements.
- Le système peut marquer une ancienne livraison comme `superseded` ou `outdated` si une version de remplacement existe.
- La révocation bloque les accès contrôlés par MIRACraft et tente les actions distantes supportées.
- La révocation ne garantit pas la suppression de copies déjà téléchargées ou copiées par le destinataire.
- Les permissions et responsabilités contractuelles restent déterminées par les accords et politiques hors du mécanisme technique.

## 8. Intégration Review & Approval

Une livraison peut exiger une révision approuvée avant envoi. La validation porte sur les artifacts et révisions exacts du package.

Si un élément change après approbation, le système doit invalider la préparation ou demander une nouvelle validation selon la politique. Une approbation antérieure ne doit pas être transférée automatiquement à un package différent.

La revue client peut être activée sur une Delivery Page, mais ses décisions doivent rester distinctes de la validation interne de projet, sauf politique explicite.

## 9. Intégration Workflow

Les capacités conceptuelles exposées au Workflow Engine :

- `publishing.preflight` ;
- `artifact_build.create` et `artifact_build.wait` ;
- `package.assemble` ;
- `publication.create`, `publication.publish`, `publication.status`, `publication.withdraw` ;
- `delivery.prepare`, `delivery.send`, `delivery.status`, `delivery.revoke`.

Chaque capacité déclare les permissions requises, ses entrées/sorties typées, ses effets externes, son idempotence, ses possibilités de compensation et son comportement en cas de résultat distant incertain.

La publication ou la livraison externe est une étape avec effet externe. L'annulation du Workflow Run ne supprime pas automatiquement le contenu distant. Toute compensation doit être explicite et confirmée par le connecteur.

## 10. Intégration aux quatre studios

### 10.1. Graphic Studio

Peut produire des fichiers visuels, documents vectoriels, documents de mise en page ou packages de ressources selon les capacités effectivement déclarées. Le preflight peut contrôler dimensions, liens, polices, couleurs, résolution, effets non pris en charge et aplatissement.

### 10.2. Brand Studio

Peut livrer des variantes de logos, un kit de marque, des palettes/tokens, des ressources liées et des chartes. Le package doit référencer la version de l'identité, les règles et les assets inclus. Il doit distinguer ressources destinées à usage interne, public ou sous licence.

### 10.3. Product Design Studio

Peut livrer des aperçus, prototypes partageables, documentation, composants et packages de handoff selon ses capacités. Le preflight peut vérifier les liens, états, composants manquants, versions de Design System, règles responsive et contrôles d'accessibilité applicables. La livraison d'un code fonctionnel n'est pas garantie par le simple fait de livrer une spécification ou un prototype.

### 10.4. Animation Studio

Peut produire des aperçus, rendus, séquences et packages de scènes selon ses capacités. Le preflight peut contrôler durée, cadence, dimensions, synchronisation, ressources, codecs et pertes de structure. Les formats et codecs restent à sélectionner.

## 11. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| PDL-021 | Une destination déclare les capacités qu'elle supporte ; une action non supportée n'est pas proposée. |
| PDL-022 | Les scopes et credentials d'un Destination Adapter sont stockés séparément des définitions et logs. |
| PDL-023 | Une publication référence une release immuable et les artifacts exacts. |
| PDL-024 | La visibilité effective est affichée avant confirmation. |
| PDL-025 | Une mise à jour crée une nouvelle release ou un nouvel état distant identifiable. |
| PDL-026 | Le système ne prétend pas retirer un contenu distant sans confirmation de la destination. |
| PDL-027 | Une livraison référence ses destinataires, items, artifacts et révisions source. |
| PDL-028 | Le partage d'un export ne donne pas automatiquement accès au document natif ou à l'historique. |
| PDL-029 | Une livraison peut être préparée avec un aperçu et des téléchargements soumis à des permissions distinctes. |
| PDL-030 | L'accès d'une livraison peut être limité dans le temps et révoqué lorsque MIRACraft contrôle cet accès. |
| PDL-031 | Les états envoyé, consulté, téléchargé et accepté sont distingués et reposent sur des événements vérifiables. |
| PDL-032 | Une acceptation destinataire est une décision explicite, datée et attribuée. |
| PDL-033 | Une modification de la source n'altère pas un package déjà livré. |
| PDL-034 | Un package différent ne réutilise pas automatiquement une approbation attachée à un autre package. |
| PDL-035 | Les workflows utilisent des capacités déclarées et traitent la publication externe comme un effet non atomique. |
| PDL-036 | Une révocation ne prétend pas supprimer les copies déjà téléchargées hors du contrôle de MIRACraft. |
| PDL-037 | Les droits inconnus sont signalés comme inconnus et peuvent être bloqués par une politique. |
| PDL-038 | Les erreurs de connecteur n'exposent pas de secrets ou données non autorisées. |
| PDL-039 | Une livraison client ne transfère pas automatiquement la propriété juridique des créations. |
| PDL-040 | Chaque studio déclare ses formats, profils, fidélité et limites sans engagement implicite d'un format non pris en charge. |

## 12. Décisions ouvertes

- Expérience de Delivery Page et niveau de personnalisation visuelle.
- Accès des destinataires externes : compte obligatoire, invitation ou lien à accès limité.
- Accusés demandés contractuellement et preuve d'acceptation.
- Règles d'expiration, de téléchargement et de révocation.
- Premier catalogue de destinations/connecteurs externes.
- Modèle de publication planifiée et calendrier.
- Profils et formats prioritaires par studio.
- Règles de filigrane, watermark ou aperçu basse résolution.
- Livraison d'un document natif éditable et des fichiers sources.
- Politique de publication de templates/assets communautaires et modération éventuelle.
- Coût, quotas, stockage, rétention et bande passante.
- Propriété, licences et clauses de transfert des droits : à définir séparément du comportement technique.

## 13. Scénarios de validation

1. **Export privé Graphic :** exporter une révision précise ; vérifier le checksum, les ressources épinglées, le preflight et l'absence de modification de la source.
2. **Brand Kit Delivery :** préparer une livraison contenant logos, tokens, documentation et assets autorisés ; vérifier droits, manifeste et versions.
3. **Product Design Review :** partager un prototype privé ; laisser le client commenter sans ouvrir le document natif ; recueillir une décision explicite.
4. **Animation Publication :** lancer un rendu long, attendre le Background Execution Runtime, puis publier via un connecteur de test qui déclare ses capacités.
5. **Publication partiellement échouée :** le connecteur accepte l'upload mais ne confirme pas la création distante ; MIRACraft conserve `unknown_remote_state` et ne relance pas aveuglément une action non idempotente.
6. **Révocation d'une Delivery Page :** invalider l'accès contrôlé par MIRACraft, mais afficher que les copies déjà téléchargées ne peuvent pas être rappelées.
7. **Droits inconnus :** inclure une ressource dont les droits sont inconnus ; vérifier le warning ou le blocage selon la politique.
8. **Source modifiée après livraison :** modifier le projet ; constater que le package livré reste immuable et qu'une nouvelle livraison est nécessaire.


## Gates qualité avant publication ou livraison

Une politique de destination peut exiger un Quality Report récent, lié à la même révision source et à un profil précis. Si la source, les dépendances ou le package changent, la politique décide quelles validations doivent être relancées. Un résultat `inconclusive`, `partial`, `error` ou `skipped` ne satisfait pas une règle qui exige un contrôle passé. L'approbation humaine reste distincte du QA et du Preflight.

## Garde-fous de réalisation

- Commencer par une destination interne ou un téléchargement sécurisé. Ajouter un connecteur externe uniquement avec un cas utilisateur, une API officielle, une autorisation et une stratégie de réconciliation.
- Un lien de livraison peut être révoqué, mais un fichier déjà téléchargé ne peut pas être effacé à distance ; l'interface doit l'indiquer.
