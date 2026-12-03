# MIRACraft — Operation System

**Version :** 0.2  
**Document :** `03-operation-system.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Operation System — le mécanisme commun de modification

### 1.1. Principe

Les actions manuelles et les actions proposées par les agents doivent utiliser les capacités et règles métier des moteurs. L'IA ne doit pas écrire arbitrairement dans le document natif.

### 1.2. Cycle de vie d'une opération

```mermaid
flowchart TD
    A[Intention utilisateur ou action manuelle] --> B[Plan d'opérations]
    B --> C[Validation des paramètres et préconditions]
    C --> D[Présentation de la proposition]
    D --> E{Autorisation requise obtenue ?}
    E -->|Non| X[Refus ou abandon]
    E -->|Oui| F[Exécution par le moteur]
    F --> G[Validation du résultat]
    G --> H[Révision et événement d'historique]
    H --> I[Résultat présenté à l'utilisateur]
```

Pour préserver la maîtrise humaine, le comportement par défaut est de ne pas appliquer une proposition d'agent sans accord explicite de l'utilisateur.

### 1.3. Structure conceptuelle d'une opération

- `operation_id` ;
- `project_id` et `document_id` ;
- `engine_id` et `capability_id` ;
- version du schéma de paramètres ;
- références aux objets cibles ;
- paramètres ;
- révision attendue du document ;
- préconditions ;
- niveau de risque ;
- demandeur et autorisateur ;
- clé d'idempotence lorsque nécessaire ;
- état d'exécution ;
- résultats, erreurs et stratégie d'annulation.

### 1.4. États possibles

`draft` → `validated` → `awaiting_approval` → `approved` → `running` → `succeeded` / `failed` / `cancelled`.

Les états exacts et les transitions devront être spécifiés dans le contrat technique.

### 1.5. Concurrence et conflits

Une opération doit vérifier que le document n'a pas changé depuis la préparation de la proposition. En cas de divergence, le système doit invalider ou revalider la proposition, plutôt que d'écraser silencieusement un travail plus récent.

### 1.6. Opérations en contexte collaboratif

Une opération collaborative doit également porter :

- l'identité de l'acteur (`user`, `agent` ou processus autorisé) ;
- l'identité de l'utilisateur ou du processus initiateur, lorsqu'il s'agit d'un agent ;
- le contexte de session et le périmètre d'autorisation ;
- une clé d'idempotence lorsque la reconnexion peut provoquer une retransmission ;
- la révision de base et les préconditions ;
- le résultat de validation ou de résolution de conflit.

**Proposition d'architecture :** les opérations manuelles et agentiques, ainsi que les opérations collaboratives, utilisent un protocole commun de modification. Le service vérifie les autorisations, valide l'opération, applique les règles de concurrence du moteur et n'annonce le changement comme durable qu'après persistance réussie.

### 1.7. Undo collaboratif

L'Undo est une action compensatoire liée à l'opération d'origine. Il ne supprime pas simplement la dernière entrée globale du journal. Le moteur doit vérifier que l'inversion reste valide après les opérations ultérieures. Si elle ne l'est plus, il doit signaler le conflit et proposer une récupération sûre.

Distinguer `Undo`, `Redo`, `Restore Revision` et `Fork`. Les détails de synchronisation et d'historique collaboratif sont définis dans `13-collaboration-platform.md`.

### 1.8. Origine Workflow et corrélation

Une opération déclenchée par un workflow doit conserver les références suivantes lorsque pertinentes : `workflow_id`, `workflow_version_id`, `workflow_run_id`, `workflow_step_run_id`, `correlation_id` et `initiator_id`.

Le Workflow Engine ne doit jamais écrire directement dans un document natif pour éviter l'Operation System. Les validations, permissions, préconditions, conflits, idempotence et persistance restent appliqués selon le protocole commun.

La réussite d'une étape du workflow ne doit être confirmée qu'à partir du résultat durable de l'opération ou du job associé. L'annulation du workflow ne signifie pas que les effets déjà validés sont annulés ; toute compensation doit être déclarée et exécutée comme une nouvelle opération traçable.


### 1.9. Corrélation des builds, publications et livraisons

Les builds et actions de publication/livraison ne remplacent pas le protocole des opérations documentaires. Lorsqu'une sortie résulte d'une opération ou d'un workflow, ses enregistrements peuvent référencer `operation_id`, `source_revision_id`, `artifact_build_id`, `workflow_run_id` et `correlation_id`.

La génération d'un artifact ne modifie pas le document natif. Toute modification nécessaire avant export passe par une nouvelle opération du moteur. Une publication externe est un effet distinct, non atomique avec la modification documentaire ; son retrait exige une action explicite et une confirmation de la destination lorsqu'elle existe.


### 1.10. Corrections issues du Quality Assurance

Un Quality Finding peut proposer une correction. La correction n'est pas appliquée par le validator : elle est transformée en proposition d'opération par le moteur ou Agent Intelligence, puis passe par le protocole de l'Operation System, ses permissions, ses préconditions, ses validations et ses règles d'approbation. Un nouveau Validation Run référence la révision créée. Le finding d'origine reste traçable ; sa résolution est constatée par un nouveau résultat, pas par une simple déclaration du demandeur.

## Garde-fous de réalisation

- Toutes les interactions visuelles ne sont pas des opérations persistantes. Les mouvements de pointeur, la sélection temporaire, le zoom et les gestes locaux restent des états d'interface ; seules les modifications sémantiques validées deviennent des opérations de document.
- Ne pas adopter Event Sourcing intégral par défaut. Conserver l'état courant dans le stockage transactionnel, un journal des opérations métier utile à l'historique, des révisions et des snapshots selon les besoins de restauration.
- La publication d'événements après commit peut utiliser une Transactional Outbox lorsque la fiabilité l'exige.
- Undo doit appliquer une opération compensatoire et vérifier les changements intervenus depuis ; il ne supprime pas un événement d'autrui.
