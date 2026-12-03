# MIRACraft — API, Event & Integration Architecture

**Document :** `29-api-event-integration-architecture.md`  
**Statut :** Contrats proposés ; surface publique et versioning à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Standardiser les frontières entre Experience, Platform, Studios, Engines, agents, workflows, runtimes, intégrations externes et clients. Une API de service, un événement de domaine et une commande d'opération ne sont pas interchangeables.

## 2. Types d'interface

- **Command API** : demander une action avec validation et résultat.
- **Query API** : lire un état autorisé.
- **Capability API** : invoquer une capacité déclarée d'un moteur.
- **Event Contract** : annoncer un fait déjà survenu.
- **Webhook** : notifier un système externe avec authentification, signature et retry.
- **Internal Contract** : interface de module au sein du monolithe modulaire.

## 3. Contrats API

Les APIs doivent documenter schéma, version, auth, permissions, erreurs, idempotence, pagination, limites, rate limit, compatibilité et observabilité. OpenAPI est proposé pour les APIs HTTP ; la version retenue devra être inscrite dans un ADR après comparaison des tooling et générateurs.

Commandes mutantes : accepter `Idempotency-Key` ou contrat équivalent lorsque pertinent, vérifier les préconditions et retourner un identifiant de tâche si le traitement est asynchrone. Les longues opérations ne doivent pas maintenir un appel HTTP ouvert indéfiniment.

## 4. Enveloppe événementielle

Enveloppe conceptuelle : `event_id`, `event_type`, `subject`, `source`, `time`, `tenant_ref`, `actor_ref`, `correlation_id`, `causation_id`, `schema_version`, `data_classification`, `data` ou `data_ref`.

CloudEvents 1.0.2 est une base candidate pour la sémantique d'enveloppe ; la charge utile métier reste gouvernée par le schéma MIRACraft. Les événements ne doivent pas transporter de blobs ou secrets.

## 5. Publication fiable

Proposition : transactional outbox au producteur, inbox/déduplication au consommateur, livraison au moins une fois, idempotence des handlers et conservation des offsets/checkpoints. Ne pas promettre une livraison exactement une fois de bout en bout. Les consommateurs doivent supporter événements inconnus, retardés, dupliqués et reçus hors ordre lorsque le domaine le permet.

## 6. Versioning des contrats

- Versionner séparément API, événement, capability et schéma natif.
- Ajouter un champ optionnel compatible quand possible.
- Toute suppression ou altération sémantique exige une nouvelle version majeure ou une migration annoncée.
- Déclarer fenêtre de dépréciation et compatibilité.
- Conserver les fixtures de contrat et tests de compatibilité dans le CI.

## 7. Intégrations et webhooks

Chaque intégration possède un manifest, scopes, propriétaire, statut de vérification, endpoints, événements souscrits, secrets référencés et politiques de retry. Signer les webhooks, dater, ajouter nonce ou identifiant anti-rejeu, vérifier le timestamp et autoriser la rotation de secret. Les URLs fournies par l'utilisateur sont soumises à une protection SSRF et à une politique de sortie réseau.

## 8. Erreurs

Utiliser des codes d'erreur stables et lisibles : `validation_error`, `permission_denied`, `not_found`, `conflict`, `precondition_failed`, `rate_limited`, `quota_exceeded`, `unsupported_capability`, `dependency_unavailable`, `timeout`, `internal_error`. Les détails ne doivent pas révéler les ressources privées.

## 9. Critères d'acceptation

- `API-001` Chaque API mutante décrit ses préconditions et ses permissions.
- `API-002` Les commandes répétées sont idempotentes lorsque le contrat l'exige.
- `API-003` Les événements possèdent identifiant, version de schéma et corrélation.
- `API-004` Les événements ne contiennent pas de secrets ni de blobs.
- `API-005` Les consommateurs supportent les doublons.
- `API-006` Les contrats sont couverts par tests de compatibilité.
- `API-007` Les webhooks sont signés et protégés contre le rejeu.
- `API-008` Les appels externes sont soumis à limites et politiques réseau.
- `API-009` Les erreurs sont stables et ne divulguent pas les données privées.
- `API-010` Une tâche longue expose un endpoint de suivi ou un canal d'état.

## 10. Références proposées

- OpenAPI Specification : https://spec.openapis.org/oas/v3.2.1.html
- CloudEvents, release 1.0.2 : https://github.com/cloudevents/spec/tree/v1.0.2

## 11. Décisions ouvertes

Version OpenAPI retenue, stratégie sync/async, transport événementiel, conventions RPC internes, API publiques, SDK, politiques quotas, politique de compatibilité et catalogue des webhooks.

## Garde-fous de réalisation

- Utiliser OpenAPI pour les interfaces HTTP, AsyncAPI pour les contrats de messages lorsque le système en a réellement, CloudEvents pour l'enveloppe d'événements si le besoin d'interopérabilité le justifie et JSON Schema pour valider les charges JSON. Ces formats ne remplacent pas les interfaces internes de fonctions typées.
- Dans le monolithe initial, un appel de module direct est préférable à un bus d'événements partout. Les événements sont utilisés pour découpler les effets asynchrones et les intégrations.
- La livraison d'événements est traitée comme « au moins une fois » avec consommateurs idempotents, pas comme « exactement une fois » sans preuve.

## Référentiels industriels applicables

OpenAPI 3.2.1 (HTTP) ; AsyncAPI 3.1.0 (messagerie) ; CloudEvents 1.0.2 (enveloppe événementielle) ; JSON Schema 2020-12 (données JSON).

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.
