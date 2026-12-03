# MIRACraft — Collaboration Platform

**Version :** 0.2  
**Document :** `13-collaboration-platform.md`  
**Statut :** Décisions produit retenues ; architecture fonctionnelle proposée ; choix techniques ouverts  
**Dépendances :** `00-product-foundation.md`, `01-platform-foundation.md`, `02-studio-engine-contracts.md`, `03-operation-system.md`, `10-studio-interoperability.md`, `11-technical-security-validation.md`

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet et statut des décisions

Cette spécification définit la collaboration comme une capacité transversale de MIRACraft. Elle doit servir le travail personnel, les équipes et les organisations, sans imposer aux quatre Creative Engines un modèle documentaire ou des interactions identiques.

Les formulations sont classées ainsi :

- **Décision produit retenue** : choix explicitement formulé par l'utilisateur.
- **Proposition d'architecture** : mécanisme recommandé pour rendre le choix réalisable ; il reste à valider.
- **À décider** : point non tranché. Il ne doit pas être traité comme une exigence confirmée.

### 1.1. Décisions produit retenues

Les choix suivants ont été explicitement retenus :

1. MIRACraft doit prendre en charge les trois modes de travail : individuel, collaboratif en équipe et organisationnel.
2. Les cinq interactions collaboratives souhaitées sont :
   - commentaires et annotations ;
   - édition simultanée en temps réel ;
   - révision et validation des créations ;
   - transmission de projets ou de travaux entre créateurs ;
   - historique des contributions.
3. Ces capacités doivent être pensées pour les quatre studios prioritaires : Graphic, Brand, Product Design et Animation, et rester extensibles aux futurs studios.

Ces décisions décrivent le périmètre produit. Elles ne figent pas encore le schéma de données définitif, les technologies de synchronisation ou les règles de propriété.

### 1.2. Objectifs

- Permettre à une même identité MIRACraft de travailler dans un espace personnel et dans plusieurs contextes collectifs.
- Partager des projets et documents avec des droits explicites.
- Collaborer en temps réel sans perte silencieuse des modifications.
- Attacher les commentaires aux objets, composants, zones ou intervalles pertinents du document.
- Organiser des cycles de revue et d'approbation traçables.
- Transmettre un travail entre personnes, équipes, Workspaces ou studios.
- Conserver les auteurs, les opérations, les révisions et les décisions.
- Préserver les modèles natifs et les règles métier des Creative Engines.

### 1.3. Hors périmètre de cette spécification

Cette spécification ne choisit pas encore :

- une technologie précise de temps réel, de stockage ou de présence ;
- CRDT, OT ou une stratégie universelle de résolution des conflits ;
- la politique finale de fonctionnement hors ligne ;
- le modèle juridique de propriété des créations ;
- les conditions commerciales, quotas ou limites de sièges ;
- les durées de conservation, SLA ou objectifs chiffrés de performance.

## 2. Principes d'architecture

### 2.1. Collaboration transversale

**Proposition d'architecture :** créer un domaine logique `Collaboration Platform` utilisé par les studios et moteurs au moyen de contrats explicites. Les studios ne réimplémentent pas chacun les invitations, commentaires, permissions, revues ou notifications.

La Collaboration Platform ne possède pas la sémantique interne des documents natifs. Elle gère les participants, accès, sessions, discussions, cycles de validation, transmissions et traces. Le moteur concerné reste responsable de la validité et de l'interprétation de ses opérations.

### 2.2. Identité, appartenance et accès sont distincts

Une personne possède une identité globale. Son appartenance à une organisation ou à un Workspace, son rôle et ses autorisations sur une ressource sont des relations séparées.

Ne pas confondre :

- créateur initial du projet ;
- propriétaire ou titulaire des droits sur le projet ;
- responsable opérationnel actuel ;
- utilisateur qui a accès au projet ;
- auteur d'une opération donnée.

La politique finale de propriété est **à décider**.

### 2.3. Le document natif reste maître de sa sémantique

Les commentaires, opérations, versions, revues et transferts peuvent référencer des objets natifs, mais ils ne doivent pas transformer les modèles des studios en un format universel.

### 2.4. Aucun changement silencieux

Une modification, une mise à jour de ressource, une restauration, une révocation d'accès ou une transmission doit être explicite, autorisée et traçable. En cas de conflit non résolu, le système doit le signaler plutôt que perdre ou écraser silencieusement le travail.

## 3. Modèle d'espaces et d'appartenance

### 3.1. Concepts

| Entité | Responsabilité | Statut |
|---|---|---|
| `User` | Identité globale d'une personne | Concept commun retenu dans la fondation |
| `PersonalWorkspace` | Espace personnel associé à un utilisateur | Proposition d'architecture |
| `Organization` | Périmètre de gouvernance collectif | Proposition d'architecture |
| `Workspace` | Espace contenant projets, ressources et membres | Concept de plateforme existant ; modèle détaillé à valider |
| `Team` | Groupe de personnes avec une responsabilité commune | Proposition d'architecture |
| `Membership` | Appartenance d'un utilisateur à un périmètre | Proposition d'architecture |
| `TeamMembership` | Appartenance à une équipe | Proposition d'architecture |
| `AccessGrant` | Permission accordée sur une ressource ou un périmètre | Proposition d'architecture |

### 3.2. Relations proposées

```text
User
├── PersonalWorkspace
└── Memberships
    ├── Organization A
    │   ├── Workspaces
    │   │   ├── Projects
    │   │   └── Resources
    │   └── Teams
    └── Organization B
        ├── Workspaces
        └── Teams
```

Relations et règles proposées :

- Un utilisateur peut appartenir à plusieurs organisations.
- Une organisation peut gérer plusieurs Workspaces et équipes.
- Une équipe peut intervenir dans plusieurs Workspaces selon les autorisations reçues.
- Un projet possède un Workspace de rattachement principal.
- Un projet peut être partagé avec des utilisateurs ou équipes autorisés sans être dupliqué.
- Le partage inter-organisation doit être explicite, limité et révocable.

Ces relations constituent le modèle cible proposé ; elles devront être vérifiées avec les scénarios de facturation, propriété et gouvernance avant d'être figées.

### 3.3. Métadonnées de projet liées à la collaboration

En complément du modèle de projet défini dans `01-platform-foundation.md`, les métadonnées à considérer sont :

- `created_by_user_id` : auteur initial ;
- `workspace_id` : Workspace de rattachement ;
- `owner_subject` : sujet auquel la propriété est attribuée, si le modèle de propriété le permet ;
- `current_responsible_id` : responsable opérationnel, facultatif ;
- `sharing_policy_id` : politique d'accès applicable ;
- `collaboration_state` : état de collaboration, si nécessaire.

Ne pas créer de redondance entre ces champs et les relations d'appartenance. Le schéma physique sera défini lors de la conception du modèle de données.

## 4. Contrôle d'accès

### 4.1. Approche proposée

**Proposition :** RBAC (rôles) complété par un contrôle contextuel sur la ressource, le Workspace, l'organisation et les politiques applicables. Une attribution de rôle ne doit pas, à elle seule, donner accès à tous les contenus de l'organisation.

### 4.2. Rôles de référence

| Rôle | Capacités indicatives |
|---|---|
| `Owner` | Gouvernance de la ressource ou du périmètre dont il est propriétaire |
| `OrganizationAdmin` | Administration de l'organisation selon ses politiques |
| `WorkspaceManager` | Gestion des membres, projets et paramètres du Workspace |
| `Editor` | Modification des documents autorisés |
| `Reviewer` | Consultation, commentaires et décisions de revue autorisées |
| `Commenter` | Commentaires et annotations sans édition du document |
| `Viewer` | Consultation uniquement |
| `Guest` | Accès externe limité, temporaire et explicitement accordé |

Les rôles sont des profils de référence, non une liste fermée. Les permissions effectives doivent être calculées à partir du sujet, de la ressource, du périmètre, des politiques et des éventuelles restrictions.

### 4.3. Granularité

Les permissions peuvent être attribuées à plusieurs niveaux : organisation, Workspace, équipe, projet, document ou ressource. Le système doit définir une règle de priorité et de révocation pour éviter les droits contradictoires.

### 4.4. Agents IA comme acteurs

Un agent est un acteur identifiable, mais son autorité est limitée par le contexte et les permissions accordées par l'utilisateur ou le processus initiateur.

Chaque exécution doit pouvoir être reliée à :

- l'identité de l'agent ;
- l'utilisateur ou le processus initiateur ;
- le projet et document concernés ;
- les permissions effectivement utilisées ;
- les opérations proposées et exécutées.

Un agent ne peut pas élargir lui-même ses droits ni dépasser ceux de son initiateur. Les contrôles sont effectués côté serveur.

## 5. Studio Collaboration Adapter

Chaque Creative Engine prioritaire doit exposer un adaptateur de collaboration. L'adaptateur conserve la sémantique propre au moteur et permet à la plateforme de fournir les capacités communes.

| Contrat | Responsabilité |
|---|---|
| `DocumentIdentityProvider` | Identifiants stables du document et de ses cibles |
| `AnchorResolver` | Résolution et mise à jour des ancrages de commentaires |
| `OperationSyncProvider` | Déclaration des opérations synchronisables |
| `ConflictResolver` | Détection et résolution sémantique des conflits |
| `SnapshotProvider` | Production et restauration des états |
| `RevisionDiffProvider` | Comparaison de révisions |
| `ReviewContextProvider` | Contexte utile à la revue et à l'approbation |
| `HandoffProvider` | Préparation, export et réception de transferts |

Responsabilités spécifiques :

- **Graphic** : objets, calques, groupes, artboards et coordonnées du canvas.
- **Brand** : éléments d'identité, variantes, tokens, règles et dépendances de marque.
- **Product Design** : exigences, flows, écrans, composants, propriétés et liens de traçabilité.
- **Animation** : scènes, couches, rigs, pistes, intervalles temporels et images clés.

Aucun adaptateur ne doit exposer une mutation arbitraire de la structure native.

## 6. Sécurité, fiabilité et confidentialité

Exigences :

- vérifier les permissions à l'ouverture du document et pendant la session ;
- propager les changements et révocations d'accès aux sessions actives ;
- isoler les données des organisations ;
- contrôler les droits sur chaque ressource et transfert ;
- protéger les canaux de présence et de synchronisation ;
- valider les entrées et limiter les charges abusives ;
- attribuer les opérations à leur véritable acteur ;
- conserver la relation agent / initiateur / opérations ;
- éviter qu'une notification révèle le contenu d'un document non accessible ;
- journaliser les événements sensibles ;
- définir sauvegarde, reprise, rétention et suppression.

Les exigences chiffrées de disponibilité, latence, taille de document, nombre de collaborateurs simultanés et temps de reprise restent à établir par des tests représentatifs.

## 7. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| COL-001 | Un utilisateur peut travailler dans un espace personnel. |
| COL-002 | Un utilisateur peut appartenir à plusieurs organisations sans mélanger leurs données. |
| COL-003 | Une organisation peut gérer plusieurs Workspaces et équipes selon le modèle retenu. |
| COL-004 | Un projet peut être partagé avec des rôles et permissions différenciés. |
| COL-005 | Un utilisateur révoqué cesse de recevoir les données du document après application de la révocation. |
| COL-006 | Deux utilisateurs voient la présence de l'autre dans un document autorisé. |
| COL-007 | Deux utilisateurs peuvent effectuer des modifications simultanées sans perte silencieuse. |
| COL-008 | Les conflits non résolus sont signalés et récupérables. |
| COL-009 | Les commentaires restent rattachés à leur cible après déplacement. |
| COL-010 | Une cible supprimée ne fait pas disparaître son fil de commentaires. |
| COL-011 | Une revue référence une révision précise. |
| COL-012 | Une approbation n'approuve pas implicitement une révision ultérieure. |
| COL-013 | Un handoff conserve la provenance et déclare ses conversions/pertes. |
| COL-014 | L'historique identifie l'auteur et l'origine des opérations. |
| COL-015 | Undo n'efface pas les modifications indépendantes d'un autre utilisateur. |
| COL-016 | Une révision antérieure peut être restaurée selon les permissions. |
| COL-017 | Un agent ne dépasse pas les droits de son initiateur. |
| COL-018 | Un agent et ses opérations sont identifiables dans l'historique. |
| COL-019 | Les notifications et flux d'activité respectent les permissions actuelles. |
| COL-020 | Les quatre moteurs prioritaires peuvent intégrer le contrat sans exposer leur modèle natif privé. |

## 8. Questions ouvertes

Les questions suivantes ne sont pas considérées comme décidées :

1. **Hors ligne :** édition hors ligne avec synchronisation différée, consultation seule ou mode exclusivement en ligne ?
2. **Collaborateurs externes :** compte MIRACraft obligatoire, accès invité temporaire ou liens sécurisés limités ?
3. **Propriété des créations :** créateur, organisation, client ou modèle configurable selon le contexte contractuel ?
4. **Organisation :** règles exactes entre Personal Workspace, Organization, Workspace et Team.
5. **Permissions :** catalogue final des permissions, héritage, exceptions, délégation et accès d'urgence.
6. **Revue :** règles de quorum, réviseurs obligatoires, délégation et réouverture d'une validation.
7. **Temps réel :** technologie de transport, modèle d'ordonnancement, CRDT/OT ou stratégie spécifique par moteur.
8. **Rétention :** durées des présences, opérations, versions, activités et audits.
9. **Échelle :** nombre de collaborateurs simultanés et tailles de documents cibles.
10. **Facturation :** sièges, invités, organisations, volumes et éventuelles limites de collaboration.

## 9. Ordre de conception et de validation

1. Valider les entités d'identité, d'organisation, de Workspace et d'appartenance.
2. Définir le modèle de permissions et les invariants d'isolation.
3. Stabiliser les opérations persistantes, révisions et snapshots.
4. Définir les contrats `Studio Collaboration Adapter`.
5. Construire un scénario de synchronisation avec deux utilisateurs sur un document Graphic.
6. Valider commentaires et ancrages sur des objets graphiques.
7. Tester conflits, reconnexion, attribution et Undo collaboratif.
8. Ajouter revue, approbation et handoff.
9. Adapter et tester les contrats sur Brand, Product Design et Animation.
10. Choisir les technologies à partir des mesures et cas de test.

La capacité hors ligne, les collaborateurs externes et les règles de propriété doivent être arbitrés avant de figer les contrats d'accès, de synchronisation et de facturation.

## Annexe A — Glossaire complémentaire

| Terme | Définition |
|---|---|
| Presence | Informations temporaires sur les participants actifs |
| Membership | Relation d'appartenance à une organisation ou un Workspace |
| Access Grant | Permission accordée sur un périmètre ou une ressource |
| Operation Event | Modification persistante, identifiée et attribuée |
| Comment Anchor | Référence sémantique et éventuellement spatiale/temporelle d'un commentaire |
| Review Request | Demande de validation d'une révision précise |
| Handoff | Transmission structurée de travail ou responsabilité |
| Soft Lock | Signal temporaire d'édition d'un élément sensible |
| Activity Feed | Flux des événements significatifs visibles à un utilisateur |
| Studio Collaboration Adapter | Contrat par lequel un moteur expose ses capacités collaboratives |

## 10. Relation entre Handoff et Delivery

Le Handoff transfère une responsabilité ou un travail entre collaborateurs, équipes ou studios dans le processus de création. La Delivery remet des artifacts ou packages à un destinataire avec des permissions d'accès définies. Les deux mécanismes peuvent être associés, mais ne sont pas interchangeables.

Une Delivery Page peut offrir commentaires, demandes de changement ou acceptation explicite si la politique l'autorise. Ces interactions ne donnent pas automatiquement accès au document natif ni à l'historique interne du projet. Voir les spécifications 20 et 22.


## Spécifications complémentaires

- [`43-collaboration-presence-realtime-sync.md`](./43-collaboration-presence-realtime-sync.md) — présence, sessions, synchronisation et conflits.
- [`44-collaboration-comments-review-handoff-history.md`](./44-collaboration-comments-review-handoff-history.md) — commentaires, révisions, approbations, transmissions et activité.

## Garde-fous de réalisation

- Livrer par phases : identité/permissions et partage avant présence ; commentaires et revue ensuite ; édition simultanée après prototype sur un document natif réel.
- Ne pas imposer CRDT ou OT à tous les moteurs. Commencer par validation serveur des opérations et détection de conflits ; choisir un mécanisme spécialisé uniquement pour un type de document démontré.
- L'édition hors ligne, les invités par lien et la propriété contractuelle restent des décisions ouvertes ; le système ne doit pas les présenter comme acquis.
