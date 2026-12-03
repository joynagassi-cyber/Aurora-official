# MIRACraft — Usage Metering, Entitlements & Billing

**Document :** `33-usage-metering-entitlements-billing.md`  
**Statut :** Architecture proposée ; modèle tarifaire et fournisseurs à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Mesurer les ressources consommées, appliquer des droits d'usage et permettre à terme de facturer des comptes, équipes ou organisations. Cette spécification ne choisit ni prix, ni devise, ni abonnement.

## 2. Séparer trois domaines

- **Metering** mesure un événement de consommation.
- **Entitlements** décide ce qu'un compte a le droit d'utiliser et ses limites.
- **Billing** calcule une obligation financière à partir d'un catalogue/pricing versionné et d'événements de consommation validés.

L'autorisation d'utiliser une fonctionnalité ne doit pas dépendre d'un écran de facturation ; elle est évaluée côté service.

## 3. Meter events

Un événement de mesure contient : `meter_event_id`, tenant/account, subject, meter key, quantity, unit, source, timestamp, idempotency key, source job/task, pricing context ref si disponible et status. Les quantités doivent préciser leur unité : tokens entrée/sortie, secondes, images, minutes de rendu, stockage-jour, GB transférés, job count, sièges actifs, etc.

Ne pas convertir une estimation en consommation facturée sans règle explicite. Les événements doivent être dédupliqués et corrigeables par un événement d'ajustement audité, pas supprimés silencieusement.

## 4. Entitlements

Un entitlement décrit une capability, scope (personal/workspace/org), période, quantité/limite, feature flag, source d'attribution, date d'expiration et policy de dépassement. Les décisions sont mises en cache de façon courte, avec invalidation après changement de plan ou révocation.

## 5. Guardrails

Préflight des tâches coûteuses, plafonds par utilisateur/équipe/organisation, alertes de consommation et arrêt/confirmation selon politique. Une tâche déjà lancée doit avoir une politique connue en cas d'épuisement du quota. Un utilisateur doit connaître le coût estimé lorsque celui-ci est disponible, sans promesse de précision si fournisseur variable.

## 6. Billing et reconciliation

Catalogue de prix versionné, période de facturation, taxes et devises selon marchés, facture, ajustements, remboursements et rapprochement fournisseur. Garder les événements bruts et le grand livre dérivé pour audit. Le billing provider est un adaptateur ; le modèle métier ne doit pas être couplé à un seul PSP.

## 7. Abus et fraude

Détecter création anormale de comptes, jobs automatisés, usage de ressources excessif, manipulation de Meter Events, clés API compromises et boucle de workflow. Les blocages doivent être gradués et traçables.

## 8. Critères d'acceptation

- `BILL-001` Les mesures portent unité et source.
- `BILL-002` Les événements de mesure sont idempotents/dédupliqués.
- `BILL-003` Les estimations et mesures fournisseur sont distinctes.
- `BILL-004` Les entitlements sont évalués côté service.
- `BILL-005` Les quotas peuvent être appliqués par scope et période.
- `BILL-006` Les tâches coûteuses exposent une estimation quand disponible.
- `BILL-007` Les dépassements suivent une policy déclarée.
- `BILL-008` Les changements de plan sont historisés.
- `BILL-009` Les corrections de mesure sont auditées.
- `BILL-010` Le calcul de facturation est reproductible avec catalogue et événements versionnés.
- `BILL-011` La suspension d'un abonnement ne supprime pas les créations utilisateur.
- `BILL-012` Les clés API peuvent être révoquées et limitées.

## 9. Décisions ouvertes

Free/premium, abonnements, crédits, pay-as-you-go, facturation par siège ou usage, quotas initiaux, périodes, politique dépassement, remboursements, PSP, taxes, prix de modèles et niveaux d'accès.

## Garde-fous de réalisation

- Séparer mesure d'usage, droit d'accès à une capacité et facturation. Un événement de consommation n'est pas automatiquement une ligne de facture.
- Commencer par mesurer les ressources réellement consommées et appliquer des limites simples. Les plans, remises, crédits, taxation et facturation multi-entité attendent le modèle commercial et les marchés ciblés.
