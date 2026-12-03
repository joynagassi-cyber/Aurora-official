# MIRACraft — Creative Infrastructure

**Version :** 1.0  
**Document :** `05-creative-infrastructure.md`  
**Statut :** Contrats et responsabilités définis ; technologie et compute à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Responsabilité

Creative Infrastructure fournit les capacités d'exécution partagées aux moteurs sans absorber leur sémantique métier : runtime interactif, jobs de fond, media processing, rendering, conversion, sandbox, scheduling et stockage temporaire.

## 2. Classes d'exécution

| Runtime | Responsabilité |
|---|---|
| Interactive Runtime | Édition, canvas, viewport, timeline, preview |
| Background Job Runtime | Rendu, conversion, export, analyse lourde |
| Isolated Sandbox Runtime | Code, extensions et fichiers non fiables |
| Realtime Collaboration Runtime | Presence et transport des opérations |
| Workflow Runtime | Transitions durables et orchestration |

Les runtimes sont des frontières logiques ; leur déploiement physique reste ouvert.

## 3. Job contract

Chaque job référence : job id, tenant, initiator, project/document, studio/engine, source revision, processor/version, input refs, parameter schema version, permission scope, idempotency key, queue/priority, deadline, resource class, state, progress, outputs, usage, failure et timestamps.

## 4. États et reprises

`queued`, `admitted`, `running`, `waiting`, `cancelling`, `succeeded`, `failed`, `cancelled`, `timed_out`, `unknown_remote_state`. Retry uniquement pour les erreurs récupérables et selon idempotence. Une tâche externe à état inconnu doit être réconciliée avant retry potentiellement duplicatif.

## 5. Resource Processing Pipeline

Quarantine → type detection → limits/security scan → metadata extraction → derivatives/proxies → validation → publication des representations. La source reste immuable ; dérivés référencent source version, processor/version et profile.

## 6. Rendering et media

Les moteurs restent responsables du rendu sémantique. L'infrastructure fournit scheduling, compute, workers, cache contrôlé et stockage de résultats. Les codecs, moteurs de rendu, GPU et bibliothèques sont choisis par domaine après test des exigences.

## 7. Isolation, quotas et coût

Workers isolés par tenant et classe de travail. Limites sur CPU, mémoire, GPU, durée, stockage temporaire, réseau et concurrence. Les coûts et consommations sont corrélés au job. Le metering reste propriétaire des événements de consommation ; le runtime ne décide pas du pricing.

## 8. Annulation et reprise

L'annulation est coopérative. L'API renvoie `cancel_requested`, puis un état terminal confirmé. Checkpoints lorsque le traitement le permet. Les outputs partiels sont identifiés et non publiés automatiquement.

## 9. Observabilité

Chaque job produit événements d'état, métriques, logs et traces corrélés à operation, workflow, build, validation et ressource. Ne pas journaliser le contenu privé intégral par défaut.

## 10. Sécurité

Les runtimes sandbox n'accèdent pas aux secrets ni au réseau par défaut. Les entrées fichiers sont validées. Les outputs sont contrôlés contre path traversal, polyglots et formats malformés. Le nettoyage des fichiers temporaires est gouverné.

## 11. Critères d'acceptation

Voir `28-runtime-compute-media-processing.md` (RUN-001 à RUN-012) et les critères correspondants de workflow, publishing, QA et asset management.

## 12. Décisions ouvertes

Worker topology, orchestration jobs, object storage, compute/GPU, sandbox, codecs, cache, regions, coûts, latence et comportement local navigateur.

## Garde-fous de réalisation

- Les catégories Interactive, Background Job, Sandbox, Collaboration et Workflow sont des classes d'exécution logiques. Elles ne nécessitent pas cinq déploiements distincts.
- Un seul worker de jobs peut traiter plusieurs catégories au début, avec limites de ressources et files séparées si les mesures le justifient.
- N'introduire du calcul GPU, des checkpoints ou des files spécialisées qu'après mesure des charges des moteurs.
