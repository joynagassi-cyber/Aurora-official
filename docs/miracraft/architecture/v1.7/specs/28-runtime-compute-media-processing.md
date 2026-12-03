# MIRACraft — Runtime, Compute & Media Processing

**Document :** `28-runtime-compute-media-processing.md`  
**Statut :** Architecture proposée, sans choix d'infrastructure figé

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Définir les environnements qui exécutent les interactions de création et les traitements coûteux : rendu graphique, rasterisation, animation, audio/vidéo si disponible, conversion, prévisualisation, packaging, compilation de prototypes et validation lourde.

## 2. Classes de runtime

| Runtime | Usage | Contraintes |
|---|---|---|
| Interactive Runtime | Canvas, viewport, édition, manipulation et preview | Faible latence, continuité d'interaction |
| Background Job Runtime | Rendu, conversion, export, analyse lourde | Durable, observable, annulable si possible |
| Isolated Sandbox Runtime | Code, extensions, fichiers ou contenus non fiables | Isolation forte, ressources bornées |
| Realtime Collaboration Runtime | Synchronisation/presence | Flux temporaires et flux persistants séparés |
| Workflow Runtime | Orchestration durable | Transitions déterministes, persistance et reprise |

## 3. Contrat `ExecutionJob`

Champs : job id, tenant, project/document refs, engine/processor/version, source revision, input refs, input schema version, parameters, initiator, permissions, idempotency key, priority, resource class, deadline, timeout, status, progress, output refs, usage, logs, errors, retry policy, cancellation support, timestamps.

Les données volumineuses transitent par références de ressources, pas par messages d'événements. Les entrées et sorties doivent être immuables ou versionnées.

## 4. États de job

`queued`, `admitted`, `running`, `waiting_for_resource`, `cancelling`, `succeeded`, `failed`, `cancelled`, `timed_out`, `unknown_remote_state`.

`unknown_remote_state` évite de déclarer un échec certain après un timeout où un système externe a peut-être terminé l'action. Le réconciliateur doit interroger la destination si une API de statut existe.

## 5. Pipeline média

1. Recevoir la référence et vérifier l'accès.
2. Quarantiner le fichier entrant.
3. Détecter le type réel, la taille et les métadonnées ; ne pas faire confiance à l'extension.
4. Vérifier les limites, signatures et formats autorisés.
5. Extraire métadonnées et empreinte.
6. Créer miniatures, proxies, previews ou conversions déclarées.
7. Attacher les représentations à la version source.
8. Publier la ressource après validation du pipeline.

Le fichier source n'est jamais remplacé par un proxy. Chaque représentation référence son processeur/version et profil de transformation.

## 6. Scheduling et isolation

Le scheduler classe les jobs par tenant, priorité, capacité requise et politique. Les quotas empêchent un client ou un workflow de saturer le système. Les limites CPU, mémoire, stockage temporaire, GPU, durée et réseau sont déclarées par classe d'exécution. Les capacités matérielles restent négociables avec les coûts.

## 7. Fiabilité

- Outbox/inbox et idempotency keys pour limiter les doublons.
- Retries exponentiels uniquement pour les erreurs classées récupérables.
- Dead-letter queue avec inspection et replay contrôlé.
- Checkpoints pour les jobs capables de reprendre.
- Annulation coopérative, avec statut réel si l'interruption ne peut être garantie.
- Correlation IDs pour workflow, job, build et resource processing.
- Cleanup temporaire avec politique de rétention.

## 8. Sécurité

Les runtimes de code et extensions utilisent des sandbox séparés. Refuser l'accès par défaut au réseau, aux secrets, au système de fichiers global et aux autres tenants. Autoriser des sorties explicites et vérifiées. Scanner les fichiers et contrôler les archives contre zip bombs, path traversal, fichiers polyglottes et formats malformés.

## 9. Critères d'acceptation

- `RUN-001` Chaque job référence une révision source et des entrées versionnées.
- `RUN-002` Les jobs lourds ne bloquent pas le runtime interactif.
- `RUN-003` Les états ambiguës d'un service externe sont conservés comme tels.
- `RUN-004` Un retry respecte l'idempotence et la classe d'erreur.
- `RUN-005` Les ressources sont vérifiées avant traitement.
- `RUN-006` Le fichier source reste distinct des représentations dérivées.
- `RUN-007` Les limites CPU/mémoire/temps/stockage sont appliquées.
- `RUN-008` Chaque job expose progression disponible, erreurs et sorties.
- `RUN-009` L'annulation n'est jamais annoncée comme réussie sans confirmation du runtime.
- `RUN-010` Les fichiers temporaires suivent une politique de suppression.
- `RUN-011` Les jobs sont isolés par tenant.
- `RUN-012` Les jobs et leurs coûts sont corrélables au projet et à l'initiateur.

## 10. Décisions ouvertes

Choix compute/GPU, codecs et bibliothèques, classes de runtime, stratégie de queues, capacités de reprise, placement des workers, régions, coûts, traitement local navigateur ou serveur et limites de format par studio.

## Garde-fous de réalisation

- Les cinq classes d'exécution sont logiques. Le premier déploiement peut utiliser l'application principale et un ou plusieurs workers ; l'isolation doit être renforcée pour le code non fiable et les traitements médias exposés.
- Les GPU, queues spécialisées, checkpoints et régions multiples sont décidés après mesure des rendus et conversions des quatre moteurs.
