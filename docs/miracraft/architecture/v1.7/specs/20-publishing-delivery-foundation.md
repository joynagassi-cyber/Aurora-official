# MIRACraft — Publishing & Delivery System Foundation

**Version :** 0.1  
**Document :** `20-publishing-delivery-foundation.md`  
**Statut :** Proposition d'architecture détaillée à valider  
**Périmètre prioritaire :** Graphic, Brand, Product Design et Animation


**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

## 0. Objet et statut

Cette spécification définit le domaine transversal responsable de transformer des projets et documents créatifs en livrables contrôlés, puis de les publier ou de les remettre à des destinataires.

Elle complète sans les remplacer :

- `01-platform-foundation.md` — projets, documents, ressources et révisions ;
- `02-studio-engine-contracts.md` — contrats et capacités déclarées des moteurs ;
- `03-operation-system.md` — modifications documentaires traçables ;
- `05-creative-infrastructure.md` — runtimes interactifs et tâches de fond ;
- `10-studio-interoperability.md` — échanges entre studios ;
- `11-technical-security-validation.md` — sécurité et validation ;
- `13-collaboration-platform.md` — accès, revue, approbation et handoff ;
- `14-asset-resource-management.md` — ressources, versions, provenance et droits déclarés ;
- `15-design-system-component-management.md` — bibliothèques, composants et releases ;
- `17-creative-workflow-automation-engine.md` et documents associés — orchestration de processus.

Les statuts utilisés sont :

- **Principe produit retenu** : explicitement établi dans la vision actuelle.
- **Proposition d'architecture** : recommandation à valider.
- **À décider** : choix produit, technique, juridique ou économique non tranché.
- **Hors périmètre initial** : capacité envisageable mais non nécessaire au premier périmètre.

## 0.1 Terminologie

| Terme | Définition |
|---|---|
| Export | Production d'un ou plusieurs fichiers ou artefacts à partir d'une révision source et d'un profil déterminé. |
| Artifact | Résultat identifié et immuable d'une construction : fichier, prototype, package, rapport ou autre sortie déclarée. |
| Export Profile | Ensemble versionné de paramètres de sortie, de contraintes et de validations. |
| Preflight | Contrôle préalable de la source, des dépendances, des droits connus et des paramètres de sortie. |
| Artifact Build | Exécution qui produit un ou plusieurs artifacts depuis des entrées épinglées. |
| Package | Ensemble structuré d'artifacts, fichiers auxiliaires et manifeste. |
| Publication | Mise à disposition d'un artifact ou package sur une destination, avec une visibilité et un cycle de vie définis. |
| Delivery | Remise contrôlée d'un ensemble de livrables à un ou plusieurs destinataires. |
| Destination | Système ou emplacement cible, interne à MIRACraft ou externe. |
| Destination Adapter | Connecteur gouverné qui expose les capacités d'une destination. |
| Publication Release | Version identifiée d'un contenu publié sur une destination. |
| Delivery Record | Enregistrement d'une remise, de ses destinataires, éléments, permissions et états. |
| Handoff | Transmission de responsabilité ou de travail entre collaborateurs ou studios dans MIRACraft ; distincte d'une livraison client. |

## 1. Objectifs

Le système doit permettre de :

1. exporter un document ou projet à partir d'une révision déterminée ;
2. produire un fichier unique, plusieurs variantes ou un package structuré ;
3. utiliser des profils de sortie réutilisables et versionnés ;
4. vérifier les contraintes avant de lancer un rendu ou une conversion ;
5. préserver la provenance et la traçabilité des sources utilisées ;
6. publier un résultat vers une destination autorisée ;
7. remettre des livrables à un client, collaborateur ou partenaire ;
8. suivre l'état des builds, publications et livraisons ;
9. créer une nouvelle release sans écraser silencieusement une release existante ;
10. retirer ou révoquer un contenu lorsque la destination le permet ;
11. exposer les opérations de publication et de livraison au Workflow Engine ;
12. conserver un lien entre les livrables et les projets natifs qui les ont produits.

## 2. Distinctions fondamentales

Les trois capacités suivantes sont liées, mais ne doivent pas être fusionnées.

| Capacité | Question à laquelle elle répond | Résultat |
|---|---|---|
| Export | « Dans quel format puis-je obtenir mon travail ? » | Artifact ou Package local/téléchargeable. |
| Publication | « Où et sous quelle forme ce résultat devient-il accessible ? » | Publication sur une destination, éventuellement publique. |
| Delivery | « À qui dois-je remettre ces livrables, avec quels droits et quelles preuves ? » | Remise versionnée à un ou plusieurs destinataires. |

### 2.1 Export n'est pas publication

Un export peut rester privé et ne jamais être publié. Il ne doit pas rendre automatiquement le contenu accessible à un tiers.

### 2.2 Publication n'est pas livraison

Une publication peut être destinée à un public, à une audience ou à un canal. Une livraison vise un destinataire ou groupe de destinataires déterminé, avec des règles d'accès spécifiques.

### 2.3 Delivery n'est pas Handoff

- `Handoff` organise une transmission de responsabilité, de contexte ou de travail entre acteurs de MIRACraft.
- `Delivery` remet des résultats identifiés à un destinataire, par exemple un client, une agence partenaire ou une équipe de production.

Une livraison peut contenir un export, un package, un aperçu ou, si l'autorisation le permet, une copie du document éditable. Un handoff peut accompagner cette livraison, mais ne la remplace pas.

### 2.4 Le Workflow Engine orchestre, il ne possède pas les livrables

Un workflow peut demander un preflight, lancer un build, attendre sa fin, soumettre une revue, publier ou livrer. Le Publishing & Delivery System reste propriétaire des états, des artifacts, des releases et des records de livraison. Le Workflow Runtime conserve les transitions du processus et les références vers ces objets.

## 3. Principes directeurs

### 3.1 Source éditable préservée

Un export n'est jamais le remplacement du document natif. Le projet et le document natif restent la source de référence, sauf politique explicite de transfert de propriété qui reste à décider.

### 3.2 Révision source épinglée

Chaque Artifact Build doit référencer une révision précise du document et les versions exactes de ses dépendances pertinentes. Un rendu ne doit pas changer parce qu'une ressource liée a évolué après le lancement du build.

### 3.3 Outputs immuables

Un artifact terminé est immuable. Une modification de profil, de source ou de dépendance produit un nouveau build et de nouveaux artifacts. Les fichiers publiés ou livrés ne sont pas remplacés silencieusement.

### 3.4 Propriété sémantique des moteurs

Le moteur concerné reste propriétaire du rendu et de l'export sémantique de son document. Le système transversal planifie, gouverne, enregistre et distribue les résultats ; il ne prétend pas interpréter lui-même tous les formats natifs.

### 3.5 Contrôle humain

Aucune publication publique, remise externe sensible ou action irréversible ne doit être implicite. Les règles de confirmation sont configurables selon le rôle, la destination et la politique de l'espace.

### 3.6 Fidélité et limites visibles

Chaque profil déclare les éléments conservés, convertis, aplatis ou non pris en charge. Une exportation ne doit pas être présentée comme fidèle lorsqu'elle perd des capacités significatives.

### 3.7 Droits connus, inconnus et restreints

Le système affiche les informations de droits disponibles et les incertitudes. Il ne fabrique pas de licence et ne garantit pas juridiquement qu'un utilisateur possède les droits. Les politiques de publication peuvent bloquer certains cas ou exiger une confirmation.

### 3.8 Destination explicite et gouvernée

Une destination externe doit être représentée par un connecteur autorisé. Il est interdit de traiter une URL arbitraire fournie dans un brief comme une destination de publication fiable.

## 4. Architecture fonctionnelle

### 4.1 Sous-systèmes

| Sous-système | Responsabilité |
|---|---|
| Output Profile Registry | Catalogue, validation, versions et disponibilité des profils. |
| Preflight Validator | Contrôles documentaires, techniques, de dépendances et de droits connus. |
| Artifact Build Coordinator | Création et suivi des demandes de build. |
| Engine Export Adapter Registry | Découverte des capacités d'export des moteurs. |
| Package Assembler | Assemblage des fichiers, manifests, rapports et dépendances autorisées. |
| Artifact Registry | Identité, métadonnées, intégrité et cycle de vie des artifacts. |
| Publication Manager | Gestion des publications, releases, visibilité et retraits. |
| Delivery Manager | Préparation et remise contrôlée des livrables. |
| Destination Registry | Catalogue de destinations internes et externes autorisées. |
| Destination Adapter Runtime | Exécution sécurisée des transferts et publications via connecteurs. |
| Receipt & Status Tracker | Suivi des états, accusés et preuves fournis par les destinations. |
| Policy & Approval | Permissions, confirmations, restrictions et règles d'organisation. |
| Audit & Observability | Historique, corrélation, erreurs, coûts et traces des actions. |

### 4.2 Diagramme logique

```mermaid
flowchart TD
    USER[Utilisateur / Workflow autorisé] --> REQUEST[Export, Publish ou Deliver Request]
    REQUEST --> POLICY[Policy & Approval]
    POLICY --> PREFLIGHT[Preflight Validator]
    PREFLIGHT --> BUILD[Artifact Build Coordinator]
    PROFILE[Output Profile Registry] --> PREFLIGHT
    PROFILE --> BUILD
    BUILD --> ENGINE[Studio Export Adapter]
    ENGINE --> JOB[Background Execution Runtime]
    JOB --> ARTIFACT[Artifact Registry]
    ARTIFACT --> PACKAGE[Package Assembler]
    PACKAGE --> RESULT{Action demandée}
    RESULT -->|Export| DOWNLOAD[Download / Storage]
    RESULT -->|Publish| PUB[Publication Manager]
    RESULT -->|Deliver| DEL[Delivery Manager]
    PUB --> DEST[Destination Adapter Runtime]
    DEL --> DEST
    DEST --> STATUS[Receipt & Status Tracker]
    STATUS --> AUDIT[Audit & Activity]
    DOWNLOAD --> AUDIT
```

Le diagramme représente des frontières logiques, non une topologie de déploiement.

### 4.3 Limites de responsabilité

- Les moteurs génèrent les sorties qu'ils savent produire et déclarent leurs limites.
- Le Background Execution Runtime exécute les tâches lourdes.
- Le Artifact Registry conserve les références, checksums et métadonnées des résultats.
- Le Package Assembler compose un ensemble sans réinterpréter les documents natifs.
- Le Publication Manager gère l'état de publication et ses releases.
- Le Delivery Manager gère les destinataires, l'accès et l'état de remise.
- Les Destination Adapters exécutent les actions spécifiques à une destination.
- Le Workflow Engine orchestre les capacités publiées, mais n'écrit pas directement dans les registres.
- Agent Intelligence peut proposer des profils ou préparer un package, mais ne contourne pas l'approbation et les permissions.

## 8. Relation avec les domaines existants

| Domaine | Interaction |
|---|---|
| Creative Engine | Produit les exports sémantiques et déclare fidélité, limites et validateurs. |
| Operation System | Garantit que les documents sont dans un état cohérent ; une publication ne réécrit pas le document natif. |
| Background Execution Runtime | Exécute rendus, conversions, packaging et transferts longs. |
| Asset Management | Résout versions, dépendances, provenance et droits connus. |
| Design System Management | Résout les releases de tokens et composants nécessaires aux sorties. |
| Collaboration Platform | Fournit reviewers, destinataires, permissions, commentaires et approbations. |
| Workflow Engine | Orchestre preflight, build, human review, publication et livraison. |
| Agent Intelligence | Aide à choisir un profil, préparer une livraison et expliquer les avertissements sans privilège implicite. |
| Notification & Audit | Informe et trace les changements d'état. |

## 9. Critères d'acceptation

Les critères détaillés sont numérotés `PDL-001` à `PDL-020` dans `21-export-profiles-artifact-build.md` et `22-publishing-destinations-delivery-governance.md`.

## 10. Décisions ouvertes

- Formats de sortie prioritaires par studio et plateformes de compatibilité.
- Profils disponibles dans le premier périmètre et profils personnalisables.
- Politique de build déterministe et niveau de reproductibilité attendu.
- Destination interne de partage et expérience de livraison client.
- Première liste de connecteurs externes ; aucune plateforme n'est encore engagée.
- Publication publique, publication planifiée et gestion des versions distantes.
- Politique de retrait et de révocation selon les capacités de chaque destination.
- Accès invité, compte obligatoire ou liens temporaires : décision liée à `13-collaboration-platform.md`.
- Politique de propriété et de droits contractuels : toujours ouverte.
- Quotas, coûts, limites de taille, rétention et durée d'accès.
- Possibilité d'inclure un document natif éditable dans une livraison.
- Exigences de signature, preuve de livraison ou acceptation client.

## 11. Ordre de réalisation proposé

1. Définir les Output Profile manifests avec les quatre moteurs.
2. Établir Artifact Build, PreflightReport et Artifact Registry.
3. Intégrer les builds au Background Execution Runtime.
4. Définir PackageManifest et le contrôle de provenance/droits.
5. Réaliser l'export de bout en bout dans un studio pilote.
6. Définir le mécanisme de partage et de téléchargement sécurisé.
7. Construire le Delivery Manager interne avant les connecteurs externes complexes.
8. Ajouter un premier Destination Adapter après validation de sa valeur produit et de ses contraintes.
9. Intégrer la revue humaine et les approbations.
10. Exposer les capacités au Workflow Engine.
11. Tester les scénarios des quatre studios et les échecs partiels.

## Annexe A — Règle de non-confusion

- Export = fabriquer un résultat.
- Publication = rendre ce résultat disponible sur une destination.
- Delivery = remettre un résultat à un destinataire avec des droits déterminés.
- Handoff = transférer un travail ou une responsabilité dans le processus collaboratif.
- Workflow = orchestrer l'enchaînement de ces capacités.

Aucune de ces notions ne doit être un alias technique d'une autre.

## Spécifications complémentaires

- [`50-publishing-data-lifecycle-governance.md`](./50-publishing-data-lifecycle-governance.md) — données, états du cycle de vie, sécurité, droits et contrôles Preflight.
