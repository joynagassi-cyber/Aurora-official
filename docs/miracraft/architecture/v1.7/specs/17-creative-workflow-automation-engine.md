# MIRACraft — Creative Workflow & Automation Engine

**Version :** 0.1  
**Statut :** Proposition d'architecture détaillée à valider  
**Périmètre prioritaire :** Graphic, Brand, Product Design et Animation


**Document :** `17-creative-workflow-automation-engine.md`
**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

## 0. Objet, statut et vocabulaire

Cette spécification définit un domaine transversal permettant de concevoir, valider, exécuter, suivre et réutiliser des workflows qui coordonnent les capacités de MIRACraft.

Elle complète sans les remplacer :

- `02-studio-engine-contracts.md` — capacités et contrats déclarés par les moteurs ;
- `03-operation-system.md` — validation et exécution des modifications documentaires ;
- `04-agent-intelligence.md` — compréhension, planification et assistance IA ;
- `05-creative-infrastructure.md` — runtimes interactifs et tâches de fond ;
- `10-studio-interoperability.md` — échanges entre studios ;
- `13-collaboration-platform.md` — utilisateurs, permissions, revue et handoff ;
- `14-asset-resource-management.md` — ressources, versions et dépendances ;
- `15-design-system-component-management.md` — tokens, composants et bibliothèques.

Les éléments sont qualifiés ainsi :

- **Principe produit retenu** : déjà établi dans la vision de MIRACraft.
- **Proposition d'architecture** : recommandation documentée, à valider.
- **À décider** : choix produit, technique ou de gouvernance encore ouvert.
- **Hors périmètre initial** : capacité envisageable, mais non requise pour la première version.

### 0.1 Définitions

| Terme | Définition |
|---|---|
| Workflow | Définition structurée d'un processus constitué d'étapes et de transitions. |
| Workflow Definition | Document éditable qui décrit le graphe, les entrées, les règles et les sorties d'un workflow. |
| Workflow Version | Version immuable publiée ou exécutable d'une définition. |
| Workflow Run | Exécution concrète d'une version de workflow avec un contexte et des entrées déterminés. |
| Step / Node | Unité d'action, de décision, d'attente ou de coordination dans un workflow. |
| Edge / Transition | Relation orientée qui détermine le passage entre des étapes. |
| Trigger | Événement ou action qui demande le démarrage d'un workflow. |
| Artifact | Document, ressource, révision, résultat ou autre objet produit ou consommé par une étape. |
| Connection | Référence gouvernée vers un service externe ou une intégration, sans exposer ses secrets. |
| Human Task | Étape qui attend une action, une décision ou une approbation humaine. |
| Subworkflow | Workflow versionné appelé comme étape d'un autre workflow. |

## 1. Objectifs et limites

### 1.1 Objectifs

Le système doit permettre de :

1. concevoir visuellement des workflows simples ou complexes ;
2. relier plusieurs capacités d'un même studio ou de plusieurs studios ;
3. déclencher des processus manuellement ou à partir d'événements autorisés ;
4. manipuler des entrées et sorties typées sans dépendre d'un format documentaire universel ;
5. inclure des décisions humaines, des revues et des approbations ;
6. exécuter des tâches interactives ou longues via les runtimes appropriés ;
7. gérer les erreurs, reprises, délais, annulations et compensations ;
8. conserver la traçabilité de chaque exécution ;
9. versionner, partager et réutiliser des workflows ;
10. permettre aux agents de proposer ou préparer des workflows sans contourner les autorisations.

### 1.2 Ce que le Workflow Engine n'est pas

Le Workflow Engine n'est pas :

- un moteur graphique, de marque, de conception produit ou d'animation ;
- un agent IA autonome qui décide librement des étapes pendant l'exécution ;
- un remplacement de l'Operation System ;
- un format natif universel pour les documents des studios ;
- un système d'automatisation arbitraire permettant d'exécuter du code non contrôlé ;
- une garantie qu'un processus multi-moteurs peut être annulé comme une transaction de base de données unique.

### 1.3 Distinction avec Agent Intelligence

| Dimension | Workflow Engine | Agent Intelligence |
|---|---|---|
| Nature | Graphe de contrôle défini et versionné | Système d'interprétation et de planification probabiliste |
| Exécution | Suit les transitions et règles publiées | Analyse, propose et évalue |
| Étapes | Déclarées dans une définition | Peuvent être suggérées par un agent |
| Résultat | Run traçable d'une version identifiée | Proposition, analyse ou résultat d'agent |
| Autorisation | Respecte les permissions et politiques à chaque étape | Ne possède pas de privilèges supplémentaires |
| Variabilité | Contrôle de flux explicite | Peut produire des propositions non déterministes |

Un workflow publié doit conserver un contrôle de flux explicite. L'IA peut préparer une nouvelle définition ou proposer une adaptation, mais cette nouvelle version doit être validée et publiée selon les permissions applicables avant d'être exécutée comme processus récurrent.

## 2. Principes d'architecture

### 2.1 Orchestration, pas exécution métier

Le Workflow Engine orchestre les capacités publiées par les moteurs et services. Il ne manipule pas directement leurs structures privées.

Toute modification d'un document natif passe par le moteur concerné et l'Operation System. Toute manipulation de ressources passe par le Resource Management System et les Resource Adapters.

### 2.2 Contrôle de flux explicite

Un workflow définit ses étapes, transitions, conditions, branches, attentes, erreurs et sorties. Le système ne doit pas inventer silencieusement une étape en cours d'exécution.

### 2.3 Données typées et contrats versionnés

Chaque entrée, sortie et liaison doit déclarer un type, un schéma et une version lorsque nécessaire. Une liaison incompatible doit être signalée avant publication.

### 2.4 Prévisibilité et traçabilité

Chaque Run doit être rattaché à une version immuable de la définition. Le système conserve les entrées résolues, les identifiants des artefacts et ressources référencés, l'état de chaque étape et les décisions humaines, sous réserve des règles de confidentialité et de rétention.

### 2.5 Exécution non transactionnelle entre moteurs

Un workflow multi-étapes n'est pas une transaction atomique globale. Si une étape réussit et qu'une étape ultérieure échoue, le système ne peut pas prétendre que tous les effets sont automatiquement annulés.

Les étapes qui modifient des documents doivent déclarer si elles sont réversibles, compensables ou non compensables. Le workflow peut prévoir des actions de compensation, mais leur efficacité dépend du moteur et du contexte.

### 2.6 Sécurité par défaut

Les déclencheurs, étapes, connexions, ressources, documents et sorties sont soumis aux permissions de l'acteur et du contexte d'exécution. Un workflow ne peut pas élargir les droits de son propriétaire ou initiateur.

## 3. Architecture fonctionnelle

### 3.1 Sous-systèmes

| Sous-système | Responsabilité |
|---|---|
| Workflow Registry | Découverte, identité, état et versions des définitions. |
| Workflow Designer | Édition visuelle et structurée du graphe. |
| Schema & Binding Resolver | Validation des types, contrats, références et mappings. |
| Trigger Manager | Déclenchement manuel, événementiel ou planifié. |
| Workflow Validator | Vérification statique, dépendances, permissions et chemins de contrôle. |
| Workflow Runtime | Exécution des transitions et orchestration des étapes. |
| Step Dispatcher | Envoi d'une étape au service, au moteur ou au runtime concerné. |
| Human Task Manager | Assignation et attente des décisions humaines. |
| Run & State Store | État durable des Runs et des étapes. |
| Retry & Compensation Manager | Reprises, délais, annulations et compensations déclarées. |
| Template & Library Manager | Modèles, duplications, publications et réutilisation. |
| Observability & Audit | Journaux, traces, métriques, coûts et événements d'audit. |
| Governance & Policy | Permissions, quotas, limites, approbations et politiques d'organisation. |

### 3.2 Limites de responsabilité

- Le Designer édite une définition ; il n'exécute pas directement les moteurs.
- Le Validator vérifie la définition et ses contrats ; il ne garantit pas qu'un moteur tiers réussira une tâche à l'exécution.
- Le Runtime orchestre les étapes ; il ne possède pas les documents natifs.
- Le Step Dispatcher appelle les capacités via leurs contrats déclarés.
- L'Operation System reste l'autorité d'exécution des modifications documentaires.
- Le Background Execution Runtime exécute les tâches longues ; le Workflow Runtime suit leur état.
- Agent Intelligence peut assister la conception du workflow, mais le Runtime suit une version publiée et autorisée.

### 3.3 Architecture logique

```mermaid
flowchart TD
    USER[Utilisateur ou déclencheur autorisé] --> TRIGGER[Trigger Manager]
    TRIGGER --> RUNTIME[Workflow Runtime]
    DESIGN[Workflow Designer] --> REGISTRY[Workflow Registry]
    REGISTRY --> VALIDATOR[Workflow Validator]
    VALIDATOR --> RUNTIME
    RUNTIME --> DISPATCH[Step Dispatcher]
    DISPATCH --> OP[Operation System]
    OP --> ENGINES[Creative Engines]
    DISPATCH --> HUMAN[Human Task Manager]
    DISPATCH --> JOBS[Background Execution Runtime]
    DISPATCH --> SERVICES[Platform Services]
    ENGINES --> EVENTS[Domain Events]
    JOBS --> EVENTS
    SERVICES --> EVENTS
    EVENTS --> TRIGGER
    RUNTIME --> STATE[Run & State Store]
    RUNTIME --> OBS[Observability & Audit]
    AI[Agent Intelligence] -. propose / assist .-> DESIGN
    POLICY[Governance & Policy] --> TRIGGER
    POLICY --> RUNTIME
    POLICY --> DISPATCH
```

Ce schéma représente des responsabilités logiques, et non des processus ou microservices imposés.

## 4. Modèle de workflow

### 4.1 Workflow Definition

Une définition comprend au minimum :

- `workflow_id` stable ;
- nom, description et propriétaire ;
- scope (personnel, Workspace ou organisation) ;
- studio(s) et domaines concernés ;
- version de schéma de définition ;
- version publiée ;
- entrées et sorties déclarées ;
- liste de nœuds et transitions ;
- triggers autorisés ;
- politiques d'exécution ;
- paramètres de sécurité et limites ;
- métadonnées de création et de modification.

### 4.2 Graph, nœuds et transitions

**Proposition d'architecture :** représenter un workflow par un graphe orienté de nœuds typés et de transitions explicites.

Le validateur doit :

- détecter les nœuds inaccessibles ;
- détecter les références ou connexions manquantes ;
- vérifier les types d'entrée et de sortie ;
- vérifier que les branches couvrent les cas requis ;
- détecter les cycles non autorisés ;
- imposer des limites aux répétitions et aux traitements dynamiques ;
- vérifier que chaque chemin de terminaison possède un état explicite ;
- signaler les étapes sans gestion d'erreur lorsque celle-ci est nécessaire.

Les boucles ne sont pas interdites par principe, mais doivent être explicites, bornées et contrôlées. La récursion illimitée de workflows est exclue.

### 4.3 Catalogue initial de nœuds

| Famille | Nœuds | Responsabilité |
|---|---|---|
| Control | Start, End, Condition, Switch, Merge | Contrôle du parcours. |
| Execution | Studio Capability, Platform Action, Background Job | Appel d'une capacité déclarée. |
| Data | Map, Transform, Filter, Validate, Collect | Préparation et validation des données typées. |
| Flow | Parallel, Join, Bounded Loop, Subworkflow | Exécution parallèle et réutilisation. |
| Human | Approval, Review, Input Request, Assignment | Intervention humaine explicite. |
| Event | Wait for Event, Emit Event | Attente et publication d'événements autorisés. |
| Resource | Resolve Resource, Create Derivative, Publish Resource | Utilisation contrôlée du Resource System. |
| Design System | Resolve Tokens, Consume Component, Publish Release | Intégration avec les systèmes de conception utilisateurs. |
| Communication | Notification, Handoff Request | Communication et transmission gouvernées. |

Le catalogue est une proposition initiale. Chaque nœud doit posséder un contrat versionné, des entrées/sorties typées, des règles de permission et une stratégie d'erreur.

Les nœuds arbitraires de code, les scripts shell libres et l'exécution de binaires fournis par des utilisateurs sont hors périmètre initial.

### 4.4 Entrées, sorties et bindings

Les données circulant entre étapes sont typées et référencées par des bindings explicites. Le workflow ne doit pas copier systématiquement les blobs des ressources : il transporte des identifiants et des références de version autorisées.

Un binding précise :

- le chemin source ;
- le type attendu ;
- la conversion éventuelle ;
- le comportement en cas de valeur absente ou invalide ;
- les règles de confidentialité et de masquage ;
- la version du schéma.

Les conversions implicites et potentiellement destructrices sont interdites. Une conversion doit être déclarée et, si elle perd des informations, exposer cette perte.

### 4.5 Artifacts

Une étape peut produire ou consommer un Artifact, par exemple :

- un document natif et une révision ;
- une ressource et une version ;
- un Design System et une release ;
- un résultat de rendu ou d'export ;
- un rapport de validation ;
- une décision humaine.

Chaque Artifact conserve son type, son identité, sa version et ses droits d'accès. Les documents natifs ne sont pas convertis en un format universel pour circuler dans le workflow.

## 5. Déclencheurs

### 5.1 Types initiaux proposés

| Trigger | Exemple | Contrôle nécessaire |
|---|---|---|
| Manual | L'utilisateur lance un workflow. | Permission d'exécution et validation des entrées. |
| Domain Event | Une révision est approuvée. | Abonnement au type d'événement et scope autorisé. |
| Schedule | Exécution à une date ou fréquence. | Propriétaire, fuseau horaire, limites et permission. |
| Webhook | Service externe notifie MIRACraft. | Signature, authentification, anti-rejeu et allowlist si nécessaire. |
| Completion Event | Une tâche de rendu est terminée. | Corrélation avec le Run et validation de l'état. |

Les triggers planifiés et webhook sont décrits comme capacités du modèle ; leur disponibilité dans la première livraison reste à décider.

### 5.2 Événements de domaine

Les événements doivent avoir une identité, un type versionné, un scope, un acteur, une date, un sujet et une charge utile conforme à un schéma.

Exemples de familles d'événements :

- `project.created`, `project.archived` ;
- `document.revision.created`, `document.review.approved` ;
- `resource.version.published`, `resource.rights.changed` ;
- `design_system.release.published` ;
- `animation.render.completed`, `export.completed` ;
- `handoff.accepted`, `handoff.completed`.

Ce catalogue est indicatif et ne doit pas être interprété comme déjà implémenté.

### 5.3 Fiabilité des événements

Les événements peuvent être livrés plusieurs fois ou dans un ordre différent selon le transport. Le système doit donc prévoir :

- une identité d'événement stable ;
- la déduplication ;
- des clés de corrélation ;
- les règles d'ordre lorsqu'elles sont nécessaires ;
- les politiques de reprise ;
- une file ou zone d'échec observable ;
- une stratégie de réconciliation.

**Proposition :** utiliser un mécanisme de type transactional outbox lorsque la transaction de l'émetteur et la publication d'événement doivent rester cohérentes. Le choix physique du mécanisme est différé.

## 9. Modèle de données logique

Les entités suivantes sont proposées :

| Entité | Responsabilité |
|---|---|
| WorkflowDefinition | Identité logique et scope du workflow. |
| WorkflowVersion | Graphe immuable, schémas, triggers et politiques publiés. |
| WorkflowNode | Définition d'une étape typée. |
| WorkflowTransition | Relation orientée et conditionnelle entre étapes. |
| WorkflowTrigger | Configuration versionnée d'un mode de déclenchement. |
| WorkflowRun | Exécution concrète d'une WorkflowVersion. |
| WorkflowStepRun | État d'exécution d'un nœud pour un Run. |
| WorkflowArtifact | Référence typée vers un résultat ou une entrée. |
| HumanTask | Tâche nécessitant une intervention humaine. |
| WorkflowConnection | Référence à un service ou secret autorisé. |
| WorkflowSchedule | Configuration d'un déclenchement planifié, si activé. |
| WorkflowEventSubscription | Abonnement à un événement de domaine. |
| WorkflowAuditEvent | Événement de gouvernance ou d'audit. |

Les entités sont logiques ; leur regroupement physique dans la persistance n'est pas figé.

### 9.1 Exemple de nœud de capacité

```json
{
  "node_id": "node_brand_review",
  "node_type": "studio.capability",
  "studio_id": "brand",
  "engine_id": "brand-engine",
  "capability_id": "brand.identity.prepare-review",
  "capability_version": "1.x",
  "inputs": {
    "brand_document": "$inputs.brand_document",
    "source_revision": "$steps.brand_build.outputs.revision"
  },
  "failure_policy": {
    "retry": false,
    "timeout_seconds": 900,
    "on_failure": "route_to_failure"
  }
}
```

Cet exemple illustre la structure attendue ; les identifiants et capacités ne sont pas encore des APIs implémentées.

### 9.2 Exemple de Run

Un `WorkflowRun` doit au minimum référencer : `run_id`, `workflow_id`, `workflow_version_id`, `scope_id`, `trigger_id`, `initiator`, `input_snapshot_ref`, `status`, `started_at`, `finished_at`, `correlation_id`, `policy_snapshot_ref` et les références des `WorkflowStepRun`.

Les secrets ne doivent pas faire partie des snapshots. Les données de contexte doivent être minimisées et soumises à une politique de rétention.

## Références et dépendances

L'exécution et la gouvernance sont spécifiées dans `18-creative-workflow-runtime-governance.md`. Les contrats d'intégration des moteurs et les scénarios inter-studios sont spécifiés dans `19-creative-workflow-studio-integration.md`.

## 12. Capacités Publishing & Delivery consommables par les workflows

Les workflows peuvent appeler les capacités déclarées du domaine Publishing & Delivery : preflight, création et attente d'un Artifact Build, assemblage d'un package, création d'une Publication, publication, vérification d'état, préparation et envoi d'une Delivery, révocation lorsque supportée.

Chaque étape doit déclarer ses effets, permissions, idempotence, entrées/sorties et comportement en cas d'état externe incertain. Une publication publique ou une livraison externe peut exiger une Human Task et une confirmation explicite. L'annulation d'un Workflow Run ne retire pas automatiquement un contenu publié ou livré.

Voir les spécifications 20 à 22 pour les états, contrats et critères `PDL-001` à `PDL-040`.

## Intégration Quality Gates

Le Workflow Designer peut inclure un nœud `Quality Gate` qui appelle un Quality Profile et attend un Validation Run. Le nœud doit traiter explicitement `passed`, `passed_with_warnings`, `blocked`, `inconclusive`, `partial`, `failed` et `cancelled` selon les branches configurées. Il ne peut pas déduire une réussite à partir d'un Run absent, en erreur ou non terminé. Un Quality Gate référence le document, la révision et le profil exacts.

## Spécifications complémentaires

- [`49-workflow-designer-and-authoring.md`](./49-workflow-designer-and-authoring.md) — concevoir visuellement un workflow, réutiliser des modèles et demander l'aide de l'IA pour le préparer.

## Référence de représentation des processus

BPMN 2.0.2 (OMG) peut être utilisé comme notation de diagramme lorsqu'un processus métier complexe doit être compris par des personnes non techniques. Cela ne signifie pas que le runtime de MIRACraft doit stocker ou exécuter des fichiers BPMN. Le modèle d'exécution reste le modèle interne typé défini dans cette spécification. La notation BPMN est facultative et ne doit pas imposer toute sa complexité au Workflow Designer.
