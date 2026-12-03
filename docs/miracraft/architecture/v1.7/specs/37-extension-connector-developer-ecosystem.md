# MIRACraft — Extension, Connector & Developer Ecosystem

**Document :** `37-extension-connector-developer-ecosystem.md`  
**Statut :** Architecture d'extensibilité ; marketplace et ouverture publique non décidées

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Permettre à MIRACraft d'étendre ses capacités sans modifier le noyau, tout en gardant contrôle, sécurité, compatibilité et gouvernance. Distinguer extensions exécutables, connecteurs réseau, packs de contenu, templates et agents/configurations.

## 2. Types d'extension

- **Studio Extension** : outil ou panneau déclaré pour un studio.
- **Engine Capability Provider** : capacité supplémentaire contrôlée d'un moteur.
- **Connector** : intégration à un service externe.
- **Asset/Template Pack** : contenu sans code exécutable.
- **Workflow Node Pack** : nœuds additionnels versionnés.
- **Agent Profile** : consignes, compétences et capacités bornées.
- **Validator Pack** : règles de contrôle déclarées.

Le niveau de privilège doit être distinct par type. Un pack d'assets ne reçoit pas le droit d'exécuter du code.

## 3. Extension Manifest

Identifiant, éditeur, version, catégorie, compatibilité plateforme/studio/engine, permissions demandées, capabilities exportées, dépendances, ressources, points d'entrée, signature, provenance, licence, politique de données, statut de revue et instructions de retrait.

Les permissions demandées ne sont jamais automatiquement accordées. L'utilisateur ou l'administrateur autorisé approuve un scope explicite.

## 4. Compatibilité et versions

Compatibilité semver proposée pour les contrats publics, accompagnée d'un `capability_api_version` et `manifest_version`. Les extensions pin leurs dépendances. Une évolution breaking nécessite période de transition, migration ou blocage documenté.

## 5. Sandbox

Toute extension exécutable utilise un runtime isolé avec quotas CPU/mémoire/durée, accès réseau explicitement autorisé, APIs médiées, stockage séparé et aucune lecture directe du document ou des secrets sans permission. Les appels passent par le capability broker.

## 6. Signature et chaîne de confiance

Vérifier signature, hash, éditeur, provenance, dépendances et scan. Révoquer un package compromis, bloquer ses prochaines exécutions et fournir un plan de mitigation. Conserver version installée et état de confiance.

## 7. Connecteurs

Scopes OAuth/API minimaux, credentials dans secret manager, rotation, revocation, webhooks signés, validation SSRF et quotas. Les connecteurs n'accèdent qu'aux ressources auxquelles l'utilisateur/organisation a consenti.

## 8. Developer Experience

Proposer documentation versionnée, schémas, SDK après choix technique, exemples minimaux, sandbox de test, fixtures, lint/validation de manifest, tests conformance et environnement de publication privé avant éventuelle distribution publique.

## 9. Marketplace

Marketplace, commissions, modération, paiements, notation et distribution publique restent hors périmètre décidé. Les contrats doivent permettre un futur catalogue, sans l'imposer à la première version.

## 10. Critères d'acceptation

- `EXT-001` Chaque extension possède un manifest validable.
- `EXT-002` Les permissions demandées sont approuvées explicitement.
- `EXT-003` Le runtime applique le scope accordé.
- `EXT-004` Les extensions exécutables sont isolées.
- `EXT-005` Une extension déclare compatibilités et dépendances.
- `EXT-006` Les versions installées sont identifiables et réversibles lorsque possible.
- `EXT-007` Les connecteurs utilisent secret refs et scopes minimaux.
- `EXT-008` Les packages sont vérifiés par hash/signature/provenance.
- `EXT-009` Une extension compromise peut être révoquée.
- `EXT-010` Les actions sont attribuées à l'extension et à l'initiateur.
- `EXT-011` Les API privées non documentées ne sont pas un contrat d'extension.
- `EXT-012` Le catalogue public n'est pas requis pour utiliser les capacités internes.

## 11. Décisions ouvertes

Format manifest, runtime, APIs publiques, signature, processus de review, scopes, SDK, dépôt, marketplace, paiements, distribution privée et modèle de support.

## Garde-fous de réalisation

- Les capacités first-party enregistrées dans le code suffisent à l'extension interne initiale. Ne pas publier une API de plugins ou une marketplace avant de définir modèle de confiance, sandbox, signature, permissions, compatibilité, review et support.
- Les packs sans code, connecteurs et extensions exécutables ont des niveaux de risque distincts et ne partagent pas les mêmes permissions.
