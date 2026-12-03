# MIRACraft — Workflow Designer et création assistée

**Document :** `49-workflow-designer-and-authoring.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Spécification complémentaire ; décisions techniques ouvertes selon les ADR liés  
**Document parent :** [`17-creative-workflow-automation-engine.md`](./17-creative-workflow-automation-engine.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Définir l’expérience et les règles qui permettent à un utilisateur de créer, modifier, réutiliser et partager un workflow, avec assistance IA facultative. L’éditeur visuel reste un moyen d’éditer un modèle de workflow typé ; il ne devient pas un langage de programmation général.

Ce document précise un sous-domaine. Il ne signifie pas qu'il doit être déployé comme un service indépendant. L'implémentation initiale peut rester un module du monolithe modulaire tant qu'une mesure ne justifie pas une séparation. Les critères d'acceptation restent dans le document parent, sauf mention contraire.

## Dépendances

Voir le document parent, les contrats d'API/événements applicables et les ADR du `DECISION-REGISTER.md`.

## Contenu détaillé

## 6. Workflow Designer — expérience fonctionnelle

### 6.1 Capacités attendues

Le Workflow Designer permet de :

- créer une définition vide ou partir d'un template ;
- sélectionner des nœuds dans un catalogue filtrable ;
- relier les étapes et configurer les transitions ;
- configurer triggers, entrées, sorties et bindings ;
- consulter les schémas d'entrée/sortie d'une capacité ;
- définir branches, attentes, erreurs, reprises et approbations ;
- valider statiquement le graphe ;
- visualiser les dépendances entre studios et services ;
- exécuter un test contrôlé ou un dry run lorsque les étapes le permettent ;
- publier une version immuable ;
- consulter les Runs et inspecter les résultats étape par étape.

### 6.2 Vue graphique et vues détaillées

La vue canvas présente le graphe et ses transitions. Un panneau de propriétés permet de configurer le nœud sélectionné. Une vue structurée peut exposer les entrées, mappings, règles et erreurs sans imposer de modifier le graphe visuel.

La lisibilité et la compréhension doivent rester prioritaires sur l'accumulation de nœuds ou d'effets visuels.

### 6.3 Validation avant publication

Une définition ne peut être publiée si elle contient une erreur bloquante : binding incompatible, capacité indisponible, permission manquante, cycle non borné, trigger invalide ou chemin de sortie non géré.

Les avertissements non bloquants doivent être affichés et justifiés. Les erreurs doivent identifier le nœud, le champ et la cause.

### 6.4 Dry Run et test

Le dry run permet de valider les mappings et le contrôle de flux sans exécuter les effets irréversibles. Si un nœud n'est pas simulable, le système l'indique clairement.

Un test réel utilise un environnement, des projets et des ressources explicitement choisis. Il ne doit pas envoyer des notifications externes ou publier des livrables en production sans confirmation prévue par la politique.

### 6.5 Debugging

L'utilisateur peut inspecter pour chaque étape : état, durée, tentative, entrées masquées selon les permissions, sorties, erreurs, logs utiles, coûts et opérations associées.

Les secrets, données privées non nécessaires et contenus sensibles ne doivent pas apparaître dans les traces de diagnostic.

## 7. Templates, réutilisation et partage

Les workflows peuvent être :

- personnels ;
- partagés au sein d'un Workspace ;
- publiés pour une organisation ;
- proposés comme templates réutilisables ;
- éventuellement distribués dans un catalogue ou marketplace à l'avenir.

Un template ne transporte pas les secrets ou autorisations de son créateur. Lorsqu'il est importé, ses connexions, credentials, ressources et scopes sont reconfigurés par le nouvel utilisateur ou administrateur.

Une sous-partie de workflow peut être encapsulée dans un Subworkflow versionné. Les dépendances de version doivent être visibles.

La publication d'un Workflow Version est immuable. Toute modification crée une nouvelle version. Un Run en cours reste attaché à la version avec laquelle il a démarré.

## 8. AI-assisted Workflow Design

### 8.1 Usages autorisés

Agent Intelligence peut :

- transformer un brief en brouillon de workflow ;
- proposer l'ordre des étapes ;
- recommander des capacités compatibles ;
- préparer des mappings ;
- détecter des étapes manquantes ou des risques ;
- expliquer une erreur ou un échec ;
- proposer une version modifiée à partir d'un workflow existant.

### 8.2 Limites

- L'agent ne publie pas silencieusement un workflow.
- L'agent ne peut pas ajouter une capacité non déclarée par un moteur ou service.
- L'agent ne peut pas contourner les permissions ou les validations.
- L'agent ne doit pas rendre un workflow plus permissif que la politique de l'organisation.
- Toute modification d'une définition existante passe par la collaboration et le versioning de cette définition.
- Les nœuds générés doivent être validés comme les nœuds créés manuellement.

### 8.3 Explication et provenance

Le système doit pouvoir indiquer quelles étapes ont été suggérées par l'IA, quelles décisions ont été modifiées par l'utilisateur et quelle version a été publiée. L'origine IA n'accorde pas de privilège particulier.
