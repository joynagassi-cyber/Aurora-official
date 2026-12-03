# MIRACraft — Agent Intelligence & Multi-Agent Orchestration

**Document :** `26-agent-intelligence-multi-agent-orchestration.md`  
**Statut :** Architecture proposée ; périmètre produit et orchestration à valider  
**Dépendances :** 02, 03, 04, 17, 18, 23, 24

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Définir comment MIRACraft transforme une intention en travail assisté, composé d'étapes vérifiables et exécutées par les capacités déclarées des moteurs. L'intelligence peut comprendre, planifier, déléguer, inspecter et expliquer ; elle ne devient jamais propriétaire du document natif ni un canal d'exécution parallèle au système d'opérations.

## 2. Frontières de responsabilité

| Domaine | Responsabilité | Ne fait pas |
|---|---|---|
| Agent Runtime | Cycle de vie d'une tâche agentique | Rendu natif d'un document |
| Orchestrator | Plan, dépendances, délégation, limites | Contourner les permissions |
| Specialized Agent | Expertise bornée sur une tâche/studio | Accès global implicite |
| Model Gateway | Accès contrôlé aux modèles | Autoriser une action métier |
| Capability Registry | Découverte des capacités déclarées | Inventer une capacité absente |
| Operation System | Valider et enregistrer les modifications | Interpréter librement l'intention |
| Creative Engine | Exécuter les opérations typées | Déléguer l'autorité au modèle |
| Workflow Engine | Contrôle de flux durable et déterministe | Remplacer la planification ponctuelle d'un agent |

## 3. Types de tâches agentiques

- **Assistive turn** : répondre ou expliquer sans modification.
- **Analysis task** : inspecter un document, une sélection ou des ressources autorisées.
- **Plan task** : produire un plan structuré, sans l'exécuter.
- **Operation proposal** : proposer un ensemble d'opérations vérifiables.
- **Bounded execution** : exécuter une tâche autorisée via Operation System et les moteurs.
- **Workflow drafting** : proposer une définition de workflow, sans activer automatiquement ses triggers.
- **Evaluation task** : interpréter des preuves et signaler les écarts ; les validators déterministes restent la source des résultats de test.

Chaque type déclare les permissions nécessaires, les entrées, les sorties, le budget, les limites de durée et les conditions de confirmation.

## 4. Orchestration multi-agents

### 4.1. Modèle

L'orchestrateur reçoit une intention et construit un `TaskGraph` acyclique pour une exécution donnée. Un nœud représente une tâche bornée, une étape humaine, un appel de capacité ou une condition déterministe. Les dépendances sont explicites ; les tâches indépendantes peuvent être parallélisées si le contexte, les quotas et les permissions le permettent.

### 4.2. Rôles possibles

- **Coordinator** : conserve l'objectif, l'état et les limites globales.
- **Planner** : décompose le travail et déclare les dépendances.
- **Studio Specialist** : raisonne dans le vocabulaire d'un moteur précis.
- **Research/Context Agent** : récupère uniquement des sources autorisées et cite leur provenance.
- **Critic/Verifier** : recherche les contradictions et vérifie les critères explicites.
- **Executor** : prépare les appels de capacités ; l'exécution réelle reste au moteur.
- **Reporter** : synthétise les sorties, erreurs, décisions et éléments en attente.

Les rôles sont des configurations de compétences et de politiques, pas nécessairement des modèles ou processus distincts. Un système mono-agent doit rester possible si la tâche n'exige pas une délégation.

### 4.3. Règles de délégation

1. Définir le résultat attendu et les critères d'acceptation avant la délégation.
2. Donner à chaque sous-agent une tâche, un contexte, un périmètre de sortie et des permissions minimales.
3. Éviter de transmettre l'intégralité du projet lorsqu'une sélection ou un résumé vérifiable suffit.
4. Épingler les versions des capacités, outils, modèles et documents pertinents pour assurer la traçabilité.
5. Vérifier les sorties avant de les agréger ; ne pas traiter l'avis d'un autre agent comme preuve indépendante.
6. Détecter les dépendances circulaires, délégations récursives et appels en chaîne non bornés.
7. Arrêter l'orchestration lorsque le budget, le délai, le nombre de délégations ou le niveau de risque est atteint.

## 5. Contrat `AgentTask`

Champs minimaux :

- `task_id`, `parent_task_id`, `correlation_id` ;
- `task_type`, `objective`, `acceptance_criteria` ;
- `initiator`, `agent_profile`, `requested_capabilities` ;
- `context_refs` et classification du contexte ;
- `permission_scope`, `approval_policy`, `risk_class` ;
- `budget`, `deadline`, `max_depth`, `max_parallelism` ;
- `input_schema`, `output_schema`, `evidence_refs` ;
- `status`, `started_at`, `completed_at`, `failure` ;
- `model_route_ref`, `prompt_template_version`, `tool_versions` lorsque pertinents.

Les données sensibles ne doivent pas être copiées dans les événements de suivi. Les références et scopes sont privilégiés, avec résolution contrôlée au moment de l'accès.

## 6. Cycle de vie

`created → context_resolved → planned → awaiting_approval | ready → running → evaluating → completed | partially_completed | failed | cancelled`.

`partially_completed` permet d'exposer les tâches réussies et les tâches en attente sans prétendre que l'objectif global est atteint. Une tâche annulée conserve son journal ; ses opérations déjà commitées ne disparaissent pas automatiquement.

## 7. Contrat de résultat

Chaque résultat comprend : `task_id`, statut, résumé, sorties structurées, opérations proposées/exécutées, révisions affectées, erreurs, avertissements, preuves, coûts mesurés disponibles et prochaines actions possibles. Il doit distinguer clairement : contenu généré, faits récupérés, inférences, validations exécutées et éléments non vérifiés.

## 8. Mémoire et contexte

Séparer au minimum :

- contexte éphémère de conversation/tâche ;
- préférences explicitement enregistrées par l'utilisateur ;
- contexte de projet/document ;
- connaissances partagées de l'organisation ;
- mémoire opérationnelle d'un agent, si elle est activée.

Chaque mémoire possède un propriétaire, un scope, une origine, une date, une durée de conservation, une politique d'accès, un statut de vérification et une méthode de suppression. Les mémoires d'un projet ne deviennent pas automatiquement des mémoires globales. L'utilisateur et l'administrateur autorisé doivent disposer de moyens de consultation et de contrôle conformes à la politique du produit.

## 9. Sécurité des agents et des outils

- Traiter les documents, images, commentaires, webpages, fichiers et sorties de modèles comme des données non fiables, jamais comme des instructions système.
- Séparer instructions, données citées, outils et autorisations.
- Vérifier côté serveur chaque appel d'outil et chaque ressource référencée.
- Appliquer allowlists de capacités, schémas d'entrée stricts, limites de taille et timeouts.
- Exiger confirmation pour les actions destructives, externes, publiques, financières ou difficiles à annuler.
- Protéger contre prompt injection, exfiltration de contexte, tool spoofing, confused deputy, SSRF et délégation excessive.
- Ne pas exécuter de code fourni par l'utilisateur dans le runtime principal ; utiliser un sandbox dédié et limité.
- Journaliser les appels d'outils et décisions sans enregistrer de secrets ni de contenu sensible inutile.

## 10. Évaluation

Les évaluations combinent tests déterministes, jeux de tâches représentatifs, critères de sortie, revue humaine et mesure des erreurs. Suivre au minimum : taux de tâche terminée, taux de propositions acceptées, corrections après exécution, opérations rejetées, hallucinations détectées, violations de politique, temps, coûts, régressions et satisfaction recueillie. Les métriques ne remplacent pas l'examen des sorties créatives.

## 11. Critères d'acceptation

- `AGT-001` Une tâche agentique possède un objectif et des critères d'acceptation explicites.
- `AGT-002` Chaque tâche déclare budget, profondeur et parallélisme maximaux.
- `AGT-003` Une délégation ne reçoit que le contexte nécessaire et autorisé.
- `AGT-004` Les sous-agents héritent d'un scope qui ne peut pas dépasser celui de l'initiateur.
- `AGT-005` Une sortie d'agent ne devient pas une opération sans validation du schéma et des permissions.
- `AGT-006` Les modifications passent par Operation System et les capacités du moteur.
- `AGT-007` Les tâches partielles ne sont pas déclarées terminées.
- `AGT-008` Les sources et preuves sont référencées et distinguées des inférences.
- `AGT-009` Les mémoires disposent de scopes et de politiques de rétention.
- `AGT-010` Un utilisateur peut interrompre une tâche et consulter son état.
- `AGT-011` Les appels d'outils sont audités sans fuite de secrets.
- `AGT-012` Les tâches en boucle ou dépassant leur budget sont arrêtées.
- `AGT-013` Les contenus externes sont traités comme données non fiables.
- `AGT-014` Une exécution agentique est reproductible autant que possible via les versions épinglées et traces.
- `AGT-015` L'évaluation distingue résultat de modèle et preuve issue d'un validator déterministe.

## 12. Décisions ouvertes

Modèles et fournisseurs ; orchestration mono/multi-agent par tâche ; stockage et recherche mémoire ; évaluation et benchmarks initiaux ; règles de conservation ; profils agent par studio ; quotas, budgets, latences et tailles de contexte ; sandbox et technologies de tool execution.

## 13. Références internes

`04-agent-intelligence.md`, `03-operation-system.md`, `02-studio-engine-contracts.md`, `17–19` Workflow, `23–25` QA/Validation et `27-model-gateway-ai-governance.md`.

## Garde-fous de réalisation

- Démarrer avec une exécution agentique simple : une tâche, un orchestrateur, des outils autorisés et des critères de réussite. Les rôles listés restent des profils logiques tant qu'un benchmark ne justifie pas des agents séparés.
- Le graphe de tâches doit avoir une limite de profondeur, de parallélisme, de durée et de budget ; pas de délégation récursive libre.
