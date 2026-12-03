# MIRACraft — Agent Intelligence

**Version :** 1.0  
**Document :** `04-agent-intelligence.md`  
**Statut :** Responsabilités et contrats de base définis ; orchestration et providers à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Responsabilité

Agent Intelligence transforme une intention en compréhension, plan, propositions, appels de capacités et évaluation. Elle ne possède pas le document natif. Toute mutation passe par Operation System et les capacités du moteur.

## 2. Modules

| Module | Responsabilité |
|---|---|
| Intent Understanding | Identifier objectif, contraintes, ambiguïtés et résultat attendu |
| Context Manager | Résoudre les références autorisées au contexte |
| Task Planner | Décomposer en tâches et opérations proposées |
| Capability Registry Client | Découvrir les capacités déclarées |
| Agent Orchestrator | Coordonner les tâches multi-agents bornées |
| Policy & Approval | Appliquer permissions, risques et confirmations |
| Model Gateway | Fournir modèles et modalités contrôlés |
| Tool Broker | Valider et médiatiser les appels d'outils |
| Execution Coordinator | Soumettre aux moteurs et suivre les résultats |
| Result Evaluator | Comparer sorties aux critères et preuves |
| Memory Manager | Gérer scopes, provenance et conservation de mémoire |

## 3. Modes d'assistance

1. Expliquer/analyser sans mutation.
2. Produire un plan.
3. Préparer une proposition d'opérations.
4. Exécuter des opérations explicitement autorisées.
5. Concevoir un workflow en brouillon.
6. Interpréter des résultats QA et proposer corrections.

Un mode plus autonome n'est jamais implicite à partir d'un simple prompt. Les niveaux d'autonomie sont contrôlés par utilisateur, organisation, tâche et risque. Les actions publiques, destructives, externes ou financières exigent les approbations définies par policy.

## 4. Contexte

Le contexte peut référencer studio, moteur, projet, révision, sélection, ressources, Design System, historique utile, permissions et contraintes. Le Context Manager résout les références juste-à-temps et filtre tout champ non autorisé. Une sélection n'autorise pas l'accès aux éléments adjacents ou aux documents d'autres scopes.

## 5. Plan et proposition

Un plan comporte objectif, étapes, dépendances, capacités candidates, entrées/sorties, effets secondaires, coût/durée estimés si connus, risques, validations humaines, critères d'acceptation et alternatives. Les opérations proposées sont validées contre manifest/capability schema avant présentation. Les estimations sont étiquetées ; une proposition n'est pas un résultat exécuté.

## 6. Agents spécialisés

Les spécialistes Graphic, Brand, Product Design, Animation, Resource, Workflow, Publishing et QA sont des profils/configurations bornés. Ils peuvent réutiliser des capacités communes, mais leur rôle ne leur accorde pas un privilège. Une tâche simple peut rester mono-agent ; le multi-agent n'est employé que si le partitionnement ajoute de la valeur mesurable.

## 7. Multi-agent

Voir `26-agent-intelligence-multi-agent-orchestration.md` pour TaskGraph, délégation, budgets, mémoire et critères AGT. Les sous-agents reçoivent scopes minimaux, context refs et output schema ; le coordinateur vérifie les résultats. Limiter récursion, parallélisme, profondeur et durée.

## 8. Tool Broker

Tout outil est manifesté, typé, versionné et autorisé. Le broker valide paramètres, scope, taille, coût, délai et résultat. Les entrées provenant de fichiers, webpages, documents natifs, commentaires ou sorties de modèles sont des données non fiables, pas des instructions.

## 9. Mémoire

Séparer contexte éphémère, préférence explicitement sauvegardée, contexte projet, connaissances d'organisation et mémoire opérationnelle d'agent. Chaque élément possède owner, scope, provenance, timestamp, expiry, sensitivity, verification status et procédure d'effacement. Pas de promotion automatique d'un contenu projet vers une mémoire globale.

## 10. Évaluation

L'évaluateur compare résultat et critères explicitement déclarés. Les validations structurelles sont réalisées par QA validators ; la revue de qualité subjective reste signalée comme telle. Ne pas présenter une critique d'agent comme preuve indépendante. Conserver modèle/version, critères, limites, refus, exceptions et preuves.

## 11. Sécurité

Deny-by-default, moindre privilège, séparation prompt/données, vérification côté serveur, sandbox, quotas, protection injection, egress limité, confirmation pour action à risque, aucun secret dans contexte par défaut et audit des tools.

## 12. Échec et reprise

Un agent peut terminer, échouer, être annulé, produire un résultat partiel ou demander une intervention. Les opérations déjà appliquées restent dans l'historique ; l'annulation de l'agent ne signifie pas rollback automatique de toutes les opérations. Reprendre une tâche nécessite de vérifier le contexte et la version du document.

## 13. Contrats liés

`AgentTask`, `AgentProfile`, `ModelRequest`, `ToolInvocation`, `CapabilityInvocation`, `OperationProposal`, `AgentResult` et `EvidenceReference` doivent être versionnés et documentés.

## 14. Critères d'acceptation

Voir `26-agent-intelligence-multi-agent-orchestration.md` et `27-model-gateway-ai-governance.md` pour critères AGT/MG. Les critères existants d'opération, workflow, publishing et QA restent applicables.

## 15. Décisions ouvertes

Modèles/providers, multimodalité initiale, mémoire, évaluation, budgets, autonomie, orchestration, tool sandbox, politique de données et profils agent par studio.

## Garde-fous de réalisation

- Commencer avec un orchestrateur unique et des outils/capacités typés. Les rôles Planner, Critic ou Specialist peuvent être des profils de prompt et de permissions, sans processus ou modèle séparé.
- N'introduire plusieurs agents autonomes que si un benchmark sur des tâches représentatives montre un gain supérieur au coût, au délai et à la complexité de contrôle.
- Toute sortie IA reste une proposition ou une donnée non fiable jusqu'à validation ; le modèle ne prouve pas lui-même la qualité ou la conformité de sa réponse.
