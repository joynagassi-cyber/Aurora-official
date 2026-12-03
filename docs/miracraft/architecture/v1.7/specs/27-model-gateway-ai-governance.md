# MIRACraft — Model Gateway & AI Governance

**Document :** `27-model-gateway-ai-governance.md`  
**Statut :** Architecture proposée ; fournisseurs et politiques commerciales à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif et frontières

Le Model Gateway fournit une interface contrôlée et interchangeable vers des modèles de langage, vision, audio, embedding, reranking et génération lorsque ces capacités sont autorisées. Il ne décide pas des permissions métier, ne manipule pas directement les documents et ne remplace pas les moteurs.

## 2. Concepts

- `ModelProvider` : fournisseur ou déploiement interne.
- `ModelCapability` : fonctionnalité typée, modalité et limites.
- `ModelRoute` : règles de sélection selon tâche, coût, latence, qualité et contraintes de données.
- `ModelProfile` : version de modèle et paramètres approuvés.
- `RequestEnvelope` : tâche, contexte autorisé, policy, budget, traçabilité.
- `ResponseEnvelope` : sortie typée, métadonnées, refus, usage et erreurs.
- `ProviderCredentialRef` : référence à un secret, jamais le secret lui-même.

## 3. Capacités et routage

Le Gateway doit normaliser seulement les fonctions communes : messages structurés, sorties JSON contraintes lorsque disponibles, vision, transcription, génération multimodale, embeddings et reranking. Les capacités propres à un fournisseur restent exposées avec leurs limites.

Le routeur peut choisir un modèle selon : tâche, modalité, qualité requise, région, sensibilité des données, disponibilité, latence, budget, licence et préférence utilisateur/organisation. Il doit pouvoir refuser la requête si aucun modèle conforme n'est disponible. Un fallback ne doit pas réduire silencieusement la confidentialité ou la qualité exigée.

## 4. Enveloppe requête/réponse

Requête : `request_id`, `tenant_scope`, `initiator`, `task_type`, `model_capability`, `data_classification`, `context_refs`, `prompt_template_ref`, `output_schema`, `budget`, `deadline`, `policy_ref`, `correlation_id`.

Réponse : `request_id`, `provider_ref`, `model_ref`, `model_version`, `status`, `structured_output`, `refusal`, `usage`, `latency`, `safety_metadata`, `created_at`, `error`. L'usage fournisseur doit être conservé lorsqu'il est communiqué ; les estimations internes doivent être identifiées comme estimations.

## 5. Gouvernance des données

Avant envoi : classifier le contenu, vérifier le consentement/contrat, minimiser le contexte, masquer les secrets lorsque possible, appliquer les règles de région et vérifier la politique de rétention du provider. Un provider externe ne doit recevoir que les données nécessaires à la tâche.

L'organisation doit pouvoir définir des politiques : fournisseurs autorisés, types de données interdits, rétention, résidence, entraînement fournisseur autorisé/interdit selon le contrat, génération d'images/audio, et plafond de consommation. Les capacités locales/on-premise sont possibles mais non présumées.

## 6. Sorties non fiables

Toute sortie de modèle est une donnée non fiable. Les appels d'outils doivent être validés par un contrôleur séparé. Un modèle ne peut pas choisir un secret, élargir un scope d'accès, désactiver une policy ni marquer sa propre réponse comme vérifiée.

## 7. Observabilité et coût

Corréler chaque appel avec agent task, projet et tenant selon la politique de données. Mesurer tokens ou unités réellement rapportées, coût fournisseur lorsqu'il est connu, latence, retries, refus, fallback, erreur et qualité. Ne pas confondre estimation de coût et facture fournisseur. Les logs ne doivent pas contenir systématiquement le prompt intégral.

## 8. Dégradation et disponibilité

Prévoir timeouts, circuit breakers, retries limités, déduplication quand l'API fournisseur le permet, quotas et fallback. Pour les générations non idempotentes, ne pas relancer aveuglément après un timeout ambigu : vérifier le statut ou demander une décision explicite.

## 9. Licences et droits

Maintenir un registre des modèles, versions, modalités, licences, conditions d'usage, restrictions géographiques, droits sur les sorties et dates de révision. Ne pas déclarer automatiquement qu'une sortie générée est libre de droits. Afficher les limites pertinentes au moment de l'usage/export.

## 10. Critères d'acceptation

- `MG-001` Chaque appel possède un type de tâche, un scope et un budget.
- `MG-002` Le Gateway ne reçoit que des références de secrets.
- `MG-003` Chaque route vérifie modalité et capacités déclarées du modèle.
- `MG-004` Les politiques de données sont vérifiées avant transmission externe.
- `MG-005` Un fallback respecte le niveau de confidentialité et les contraintes.
- `MG-006` Les sorties structurées sont validées contre leur schéma.
- `MG-007` Les sorties de modèle ne peuvent pas accorder des permissions.
- `MG-008` Les usages réels fournis par le prestataire sont conservés.
- `MG-009` Les coûts estimés sont distingués des coûts facturés.
- `MG-010` Les erreurs ambiguës d'opérations non idempotentes ne provoquent pas de retry aveugle.
- `MG-011` Le catalogue suit licence et version du modèle.
- `MG-012` L'organisation peut interdire un provider ou une modalité.

## 11. Décisions ouvertes

Providers, modèles, déploiements privés, région, stratégie de fallback, politique fournisseur concernant la rétention et l'entraînement, barèmes, limites et politique de droits sur les sorties.

## Garde-fous de réalisation

- Une interface de fournisseur et un fournisseur de secours éventuel suffisent au début. Ne pas normaliser toutes les modalités (audio, vidéo, vision, embeddings, reranking) avant qu'un cas d'usage les requière.
- Les capacités propres à chaque fournisseur restent visibles ; un fallback ne doit pas modifier la confidentialité, la qualité ou les conditions contractuelles sans décision explicite.
