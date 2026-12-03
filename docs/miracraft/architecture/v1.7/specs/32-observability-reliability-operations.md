# MIRACraft — Observability, Reliability & Operations

**Document :** `32-observability-reliability-operations.md`  
**Statut :** Architecture opérationnelle proposée ; SLO à approuver

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Permettre d'expliquer ce qui s'est passé, mesurer la santé des domaines, détecter les dégradations et restaurer le service. Observability n'est pas un produit d'analytics utilisateur.

## 2. Signaux

- **Logs** structurés, contextualisés, sans secrets.
- **Metrics** de latence, débit, erreurs, saturation, files, quotas et coût.
- **Traces** corrélant une interaction à ses appels, jobs, événements et résultats.
- **Events** métier et audit, qui ne remplacent pas la télémétrie.

OpenTelemetry est proposé comme instrumentation neutre vis-à-vis des fournisseurs ; les conventions sémantiques doivent être documentées et versionnées.

## 3. Corrélation

Chaque requête, opération, agent task, workflow run, background job, build, validation et delivery transporte `trace_id`, `correlation_id`, `causation_id`, tenant pseudonymisé, actor ref, project ref si autorisé et version de service. Ne pas utiliser les IDs sensibles comme labels métriques à cardinalité élevée.

## 4. Golden signals et domaine créatif

Suivre latence, trafic, erreurs et saturation, mais aussi les signaux métier : autosave en attente, documents non récupérés, conflits de sync, jobs de rendu en retard, import bloqué, publication incertaine et validation en erreur. Une UI responsive ne prouve pas que le document est sauvegardé.

## 5. SLO et budgets d'erreur

Définir des SLI/SLO par parcours : ouvrir un projet, sauvegarder, synchroniser une opération, charger une ressource, exécuter un job, produire un export, accéder à un artifact. Les objectifs chiffrés restent ouverts jusqu'à mesure des prototypes et volumes. Les budgets d'erreur guident priorisation fiabilité vs évolution.

## 6. Incidents

Runbooks pour perte de sync, erreurs de sauvegarde, saturation GPU, panne fournisseur IA, backlog de jobs, fuite potentielle, indisponibilité storage, événement bloqué et publication à état distant inconnu. Chaque incident a sévérité, commander, journal horodaté, communication, mitigation et postmortem sans blâme.

## 7. Continuité

Backups, tests de restauration, multi-zone si requis, dégradation contrôlée, files persistantes, circuits breakers et mode lecture seule lorsqu'une mutation ne peut être garantie. RPO/RTO définis par domaine après analyse.

## 8. Critères d'acceptation

- `OBS-001` Les parcours critiques produisent des traces corrélables.
- `OBS-002` Les logs structurés excluent secrets et contenu privé par défaut.
- `OBS-003` Les métriques évitent une cardinalité non maîtrisée.
- `OBS-004` Les dashboards séparent technique et métier.
- `OBS-005` Un autosave non confirmé est visible comme tel.
- `OBS-006` Les SLO ont owner, mesure et fenêtre.
- `OBS-007` Chaque composant critique a un runbook.
- `OBS-008` Les restaurations de backup sont exercées et mesurées.
- `OBS-009` Les erreurs distantes ambiguës déclenchent une réconciliation.
- `OBS-010` Les incidents de sécurité suivent un parcours dédié.
- `OBS-011` Les traces et logs respectent la rétention.
- `OBS-012` Une dégradation n'entraîne pas d'affichage faussement réussi.

## 9. Référence

OpenTelemetry : https://opentelemetry.io/docs/what-is-opentelemetry/ ; Semantic Conventions : https://opentelemetry.io/docs/concepts/semantic-conventions/.

## 10. Décisions ouvertes

Stack de télémétrie, SLO chiffrés, rétention, astreinte, niveaux de support, outils d'incident, régions, RPO/RTO, coût d'observabilité et politique de données.

## Garde-fous de réalisation

- OpenTelemetry est le format d'instrumentation proposé pour traces, métriques et journaux ; il ne prescrit pas un fournisseur de stockage ou d'observabilité.
- Définir des SLO seulement pour les parcours critiques après mesure et test de charge. Éviter les métriques avec cardinalité élevée ou contenu privé (prompt, nom de fichier, identifiants clients sensibles).

## Référentiels industriels applicables

OpenTelemetry Specification 1.63.0 pour instrumentation traces, métriques et logs.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.
