# MIRACraft — Workflow Runtime & Governance

**Version :** 0.1  
**Document :** `18-creative-workflow-runtime-governance.md`  
**Statut :** Proposition d'architecture détaillée à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3
Cette spécification décrit l'exécution durable des workflows, les étapes humaines, les permissions, les défaillances, l'observabilité et les critères de validation. Elle complète `17-creative-workflow-automation-engine.md`.


**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Exécution d'un Workflow Run

### 1.1. Run immuable dans son contexte

Chaque Run référence une version publiée et immuable de la définition. Il enregistre un instantané logique des entrées résolues, des références de versions, des politiques applicables et du contexte d'autorisation au démarrage.

Les secrets ne sont jamais copiés en clair dans cet instantané. Seules les références de connexions et de secrets sont conservées.

### 1.2. États du Run

`queued` → `running` → `waiting` / `succeeded` / `failed` / `cancelled` / `timed_out`.

Les transitions et les états terminaux doivent être validés par le Runtime. `waiting` couvre notamment une approbation, une saisie, un événement attendu ou une tâche asynchrone non terminée.

### 1.3. États des étapes

`pending`, `ready`, `running`, `waiting`, `succeeded`, `failed`, `skipped`, `cancelled`, `timed_out`, `compensating`, `compensated`, `compensation_failed`.

Un état d'étape doit inclure l'heure de début/fin, le type de tentative, les références d'entrée/sortie, l'erreur normalisée, l'acteur et les identifiants des opérations ou jobs associés.

### 1.4. Durabilité et reprise

Le Runtime doit persister les transitions d'état. Après une interruption du processus d'exécution, il doit pouvoir reconstruire les Runs actifs et reprendre uniquement les étapes qui peuvent l'être en sécurité.

Une étape non idempotente ne doit pas être relancée automatiquement sans mécanisme de déduplication ou décision explicite. Le statut d'une opération externe dont le résultat est incertain doit être réconcilié avant une nouvelle tentative.

### 1.5. Idempotence et garanties de livraison

Le système ne doit pas promettre une exécution « exactement une fois » de bout en bout lorsque des services externes ou moteurs distincts interviennent.

**Proposition :** livraison au moins une fois lorsque nécessaire, combinée à des clés d'idempotence, déduplication et réconciliation. Chaque type d'étape déclare sa sémantique d'exécution.

### 1.6. Retry, timeout et backoff

Chaque étape peut déclarer :

- durée maximale ;
- nombre maximal de tentatives ;
- classes d'erreurs réessayables ;
- délai initial et stratégie de backoff ;
- comportement après épuisement des tentatives ;
- intervention humaine éventuelle.

Les erreurs d'autorisation, de validation ou de données incompatibles ne doivent pas être réessayées aveuglément.

### 1.7. Pause et reprise

Un Run peut être suspendu en attente d'une action humaine, d'un événement ou d'une tâche. La reprise doit réévaluer les autorisations, la validité des références et les préconditions qui peuvent avoir changé.

### 1.8. Annulation et compensation

L'annulation empêche autant que possible le démarrage de nouvelles étapes et demande l'arrêt des tâches actives qui le permettent. Les effets déjà produits ne sont pas automatiquement annulés.

Une étape peut déclarer une action compensatoire. Une compensation est une nouvelle action qui tente de neutraliser un effet précédent ; elle n'est pas une restauration atomique garantie. Le système conserve les résultats et échecs de compensation.

### 1.9. Parallélisme et limites

Les branches parallèles déclarent leurs règles de join : toutes, première réussite, quorum ou stratégie métier explicitement supportée. Les limites de concurrence, de fan-out, de profondeur et de durée doivent être configurables par politique.

Les étapes parallèles modifiant le même document doivent respecter les mécanismes de concurrence du moteur et de l'Operation System.

## 2. Human-in-the-Loop

### 2.1. Étapes humaines

Le Workflow Engine doit pouvoir créer des tâches humaines assignées à une personne, un rôle ou une équipe autorisée :

- saisir ou compléter des informations ;
- choisir une branche ;
- examiner un aperçu ;
- commenter ;
- approuver ou refuser une révision ;
- accepter ou refuser un handoff ;
- autoriser une opération à risque.

### 2.2. Assignation et délégation

Une Human Task contient un responsable ou groupe assigné, les permissions nécessaires, une échéance éventuelle, les actions possibles et une référence à la révision ou aux artifacts examinés.

Une délégation doit être explicite et auditable. Un workflow ne peut pas créer une tâche qui attribue des droits que le destinataire ne possède pas.

### 2.3. Expiration et absence de réponse

Le workflow définit explicitement le comportement en cas d'expiration : rester en attente, relancer, réassigner selon une règle approuvée ou terminer avec un état d'échec/expiration. Aucune approbation ne doit être implicite par défaut.

### 2.4. Intégration Review & Approval

Les nœuds de revue utilisent `ReviewRequest` et `ReviewDecision` de la Collaboration Platform. Une validation porte sur une révision précise. Si le document change, la décision ne valide pas automatiquement la nouvelle révision.

## 3. Permissions, sécurité et gouvernance

### 3.1. Actions contrôlées

Permissions distinctes à définir pour :

- créer et modifier une Workflow Definition ;
- publier une version ;
- exécuter un workflow ;
- gérer les triggers et schedules ;
- ajouter ou modifier une connexion ;
- approuver une Human Task ;
- consulter les Runs et résultats ;
- annuler, relancer ou rejouer une étape ;
- partager ou publier un template.

### 3.2. Permissions à l'exécution

La vérification de permission a lieu au moment de chaque action sensible, et pas uniquement lors de la création du Run. Une révocation d'accès doit être prise en compte lors de la prochaine étape et lors de la reprise d'un Run.

La politique doit définir si l'exécution utilise les droits de l'initiateur, ceux d'un compte de service explicitement autorisé ou une délégation limitée. Aucun secret ou credential personnel ne doit être implicitement partagé avec une équipe.

### 3.3. Secrets et connexions

Les connexions externes sont représentées par des références vers un service de secrets. Les secrets sont masqués dans le Designer, les exports, logs, snapshots et templates.

La prise en charge des intégrations externes nécessitera des contrôles spécifiques contre les appels réseau non autorisés, le SSRF, les redirections dangereuses, l'exfiltration de données et les webhooks falsifiés.

### 3.4. Limites et quotas

Les politiques doivent pouvoir définir des plafonds sur :

- Runs simultanés ;
- étapes par Run ;
- durée totale ;
- nombre de branches et d'itérations ;
- fan-out ;
- fréquence des triggers ;
- volume de données transféré ;
- coûts de modèles IA et de services externes ;
- notifications et exports déclenchés.

Les plafonds et unités de facturation sont à décider selon le modèle économique.

### 3.5. Audit et rétention

Les changements d'une définition, publications, déclenchements, approbations, connexions, révocations, annulations, reprises et effets externes significatifs doivent être traçables.

Les logs d'exécution doivent respecter les politiques de rétention et de confidentialité. Les payloads contenant des données personnelles ne doivent pas être conservés sans nécessité définie.

## 4. Erreurs et modes de défaillance

Le système doit distinguer au minimum :

- `definition_invalid` — workflow structurellement invalide ;
- `capability_unavailable` — capacité retirée ou incompatible ;
- `permission_denied` — action non autorisée ;
- `input_invalid` — schéma ou valeur d'entrée invalide ;
- `resource_unavailable` — ressource manquante, supprimée ou inaccessible ;
- `revision_conflict` — révision ou précondition modifiée ;
- `step_timeout` — étape dépassant sa limite ;
- `external_failure` — service externe indisponible ou en erreur ;
- `human_task_expired` — tâche humaine expirée ;
- `compensation_failed` — effet impossible à compenser ;
- `quota_exceeded` — limite atteinte ;
- `run_cancelled` — annulation confirmée.

Une erreur doit inclure une catégorie, un code stable, un message compréhensible, le nœud concerné, une référence de diagnostic et une action possible lorsque celle-ci est sûre.

## 5. Collaboration sur les workflows

Une Workflow Definition est un document collaboratif à part entière. Elle doit pouvoir utiliser les capacités de Collaboration Platform selon son modèle de données : commentaires, révisions, revue, attribution, historique et permissions.

Deux collaborateurs qui modifient le graphe doivent pouvoir détecter les modifications concurrentes. La résolution des conflits porte sur les identifiants et relations du graphe, pas uniquement sur des positions visuelles des nœuds.

Un Workflow Run est un objet distinct et non éditable comme définition. Les interventions humaines sur un Run créent des événements ou décisions associés ; elles ne changent pas rétroactivement la version exécutée.

## 6. Observabilité et qualité d'exploitation

Le système doit fournir :

- état de chaque Run et étape ;
- durée, latence et nombre de tentatives ;
- taux d'échec par type d'étape ;
- étapes en attente et Human Tasks ouvertes ;
- volume de ressources traitées ;
- coûts estimés ou mesurés lorsqu'ils sont disponibles ;
- traces corrélées aux opérations, jobs et événements ;
- indicateurs de backlog, reprise et file d'échec.

Les métriques de qualité et objectifs de performance chiffrés sont à établir après définition des volumes d'usage.

## 7. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| WF-001 | Un utilisateur autorisé peut créer une définition de workflow dans son scope. |
| WF-002 | Une définition sépare nœuds, transitions, entrées et sorties. |
| WF-003 | Le Designer peut consulter le schéma de chaque capacité utilisée. |
| WF-004 | Le Validator détecte les nœuds inaccessibles et les transitions invalides. |
| WF-005 | Le Validator détecte les bindings incompatibles avant publication. |
| WF-006 | Les cycles et boucles sont explicites et bornés. |
| WF-007 | Un Workflow Version publié devient immuable. |
| WF-008 | Un Run référence exactement la version exécutée. |
| WF-009 | Les événements dupliqués ne provoquent pas de Run ou d'effet dupliqué non contrôlé. |
| WF-010 | Une étape de capacité exécute via le contrat moteur et l'Operation System lorsque la modification d'un document est concernée. |
| WF-011 | Une tâche de fond est suivie via le Background Execution Runtime. |
| WF-012 | Une Human Task peut suspendre un Run jusqu'à décision autorisée. |
| WF-013 | L'approbation porte sur la révision soumise, et non sur les évolutions ultérieures. |
| WF-014 | Les erreurs réessayables et non réessayables sont distinguées. |
| WF-015 | Une étape non idempotente ne redémarre pas aveuglément après une interruption. |
| WF-016 | Le Runtime peut reprendre un Run après redémarrage à partir de l'état durable. |
| WF-017 | L'annulation n'annonce pas la compensation d'un effet si celle-ci n'a pas réussi. |
| WF-018 | Les sorties d'étapes sont des artifacts typés avec références de version. |
| WF-019 | Les secrets ne sont pas exposés dans les templates, exports, snapshots ou logs. |
| WF-020 | Les permissions sont vérifiées à chaque action sensible du Run. |
| WF-021 | Un utilisateur peut inspecter les états, erreurs et tentatives d'une étape. |
| WF-022 | Un agent peut proposer un workflow sans le publier ni l'exécuter avec des privilèges supplémentaires. |
| WF-023 | Les workflows peuvent être partagés selon les scopes et permissions autorisés. |
| WF-024 | Un changement de définition crée une nouvelle version sans altérer un Run en cours. |
| WF-025 | Une étape de branchement suit une condition typée et testable. |
| WF-026 | Les étapes parallèles respectent les règles de concurrence des documents concernés. |
| WF-027 | Un workflow inter-studios utilise les Resource Adapters et contrats d'interopérabilité, sans lire les structures privées d'un autre moteur. |
| WF-028 | Un Workflow Definition peut recevoir commentaires et révisions selon les capacités de collaboration. |
| WF-029 | Les limites de durée, itérations, fréquence et concurrence sont appliquées. |
| WF-030 | Un échec de compensation reste visible et entraîne un état explicite du Run. |
| WF-031 | Un dry run n'exécute aucun effet externe irréversible sans action explicite prévue. |
| WF-032 | Chaque Run possède un identifiant de corrélation permettant de retrouver opérations, jobs et événements associés. |

## 8. Décisions ouvertes

### 8.1. Produit et expérience

- Le Workflow Designer est-il accessible comme espace transversal autonome, depuis les projets, ou les deux ?
- Le premier usage vise-t-il les créateurs individuels, les équipes, ou les deux dès la première livraison ?
- Quels templates initiaux sont prioritaires ?
- Les utilisateurs doivent-ils pouvoir partager des workflows en lecture seule ou les forker ?
- Quel niveau de personnalisation du canvas de workflow est souhaité ?

### 8.2. Déclencheurs et intégrations

- Les triggers planifiés sont-ils dans le MVP ?
- Les webhooks externes sont-ils autorisés initialement ?
- Quelles intégrations externes sont prioritaires ?
- Les workflows peuvent-ils être déclenchés par des événements de plusieurs organisations ou seulement au sein d'un scope ?

### 8.3. Exécution et gouvernance

- Quel modèle d'identité d'exécution : initiateur, compte de service ou délégation contrôlée ?
- Quels quotas et limites par utilisateur, Workspace et organisation ?
- Quelles politiques de rétention des Runs, logs et artifacts ?
- Quels nœuds peuvent être exécutés automatiquement sans validation humaine ?
- Quelles étapes sont considérées comme à risque élevé ?
- Quelle politique de compensation est requise selon le type d'effet ?

### 8.4. Architecture technique

- Quel moteur d'orchestration ou runtime propriétaire/adapté convient aux contraintes ?
- Quel protocole d'événements et quel mécanisme de persistance sont nécessaires ?
- Quelle stratégie de versioning des schémas de workflow et des contrats de nœuds ?
- Quel niveau de traitement parallèle et de durabilité est requis ?
- Quel modèle de sandbox sera nécessaire pour les futures extensions contrôlées ?

## 9. Hors périmètre initial

- Exécution de code arbitraire fourni par l'utilisateur.
- Marketplace publique de workflows.
- Orchestreur IA entièrement autonome modifiant son propre graphe pendant un Run.
- Garantie transactionnelle globale entre plusieurs moteurs ou services externes.
- Automatisations avancées multi-organisation sans politique explicite.
- Catalogue complet d'intégrations externes.

## 10. Ordre de conception et validation recommandé

1. Valider le vocabulaire Workflow Definition / Version / Run / Step / Artifact.
2. Valider le contrat d'intégration des capacités et événements déclarés par les moteurs.
3. Définir le schéma du graphe et les types de nœuds initiaux.
4. Définir les bindings, les types et la validation statique.
5. Définir la persistance des Runs et la sémantique idempotence/retry.
6. Définir les Human Tasks et l'intégration Review & Approval.
7. Définir le modèle de permissions et de connexions.
8. Construire un scénario pilote à deux studios : Brand → Product Design.
9. Ajouter un scénario asynchrone impliquant Animation et Background Execution Runtime.
10. Mesurer les exigences avant de choisir le moteur d'orchestration, l'événementiel et la stack.

## Annexe A — Règles de conception des capacités de nœuds

Chaque capacité utilisable par un workflow doit déclarer au minimum :

- identifiant et version ;
- studio, moteur ou service propriétaire ;
- schémas d'entrée/sortie ;
- permissions requises ;
- effets de bord ;
- idempotence et déduplication ;
- durée et besoin de runtime ;
- annulation possible ou non ;
- compensation disponible ou non ;
- événements produits ;
- compatibilité et politique de dépréciation.

## Annexe B — Règles de documentation des évolutions

Toute évolution de cette spécification doit :

1. distinguer les décisions explicites des propositions ;
2. conserver la compatibilité avec les contrats des moteurs ;
3. mettre à jour `00-product-foundation.md`, `02-studio-engine-contracts.md`, `03-operation-system.md`, `04-agent-intelligence.md`, `05-creative-infrastructure.md`, `10-studio-interoperability.md`, `11-technical-security-validation.md` et `12-decisions-and-roadmap.md` lorsque leurs responsabilités sont concernées ;
4. actualiser le README, le changelog et le document consolidé ;
5. ajouter ou ajuster des critères d'acceptation vérifiables.


## 11. Effets externes de publication et de livraison

Les nœuds qui publient vers une destination externe ou envoient une livraison possèdent un effet externe qui n'est pas transactionnel avec le Workflow Run. Ils doivent déclarer l'idempotence, la clé de déduplication, les possibilités de retrait/révocation et leur stratégie face à un résultat distant inconnu.

Un timeout après l'envoi ne prouve pas que la destination n'a rien reçu. Le Runtime doit privilégier la consultation d'état ou un mécanisme de reprise sûr avant toute nouvelle tentative. Il ne doit jamais affirmer qu'une compensation a réussi sans preuve du connecteur.


## Exécution des Quality Gates

Un Quality Gate est une étape durable qui conserve `validation_run_id`, `source_revision_id`, `quality_profile_id/version`, politique d'attente, état et résultat. Une reprise du Workflow Run doit récupérer le même Validation Run lorsque cela est sûr, ou créer un nouveau Run lié si la révision ou les entrées ont changé. Les statuts inconclusifs, partiels et erreurs ne sont pas assimilés à `pass`. Les droits et politiques sont revérifiés avant l'exécution et après une attente humaine.

## Garde-fous de réalisation

- Séparer état du workflow (progression globale) et état du job (exécution d'une étape). Les mécanismes de reprise doivent s'appuyer sur les jobs et opérations existants, pas les dupliquer.
- Commencer par les déclencheurs manuels et événements internes nécessaires. Les webhooks, planifications complexes et sous-workflows sont différés jusqu'à un besoin mesuré.
