# MIRACraft — Architecture Closure & Implementation Readiness

**Document :** `40-architecture-closure-implementation-readiness.md`  
**Statut :** Baseline d'architecture v1.0 ; readiness de production non déclarée

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Portée de cette baseline

La version 1.0 clôt la première passe de conception des domaines transversaux et des frontières des quatre studios prioritaires, y compris la gouvernance des droits et les opérations de support/admin. Elle n'affirme pas que tous les comportements, formats, seuils, technologies, lois applicables, écrans ou algorithmes sont implémentés ou complètement spécifiés.

## 2. Ce qui est établi

- MIRACraft est une plateforme SaaS de création orientée design et assistée par IA.
- Graphic, Brand, Product Design et Animation sont les quatre studios prioritaires.
- Chaque studio conserve son moteur, son interface et son modèle natif.
- Platform Foundation fournit projets, identité, accès et ressources partagées.
- Operation System est la voie des modifications natives.
- Agent Intelligence comprend et planifie ; moteurs exécutent.
- Workflow Engine orchestre des processus durables.
- Collaboration prend en charge les usages individuels, équipes et organisations ainsi que cinq interactions retenues.
- Asset/Resource System, Design System utilisateur, Publishing/Delivery et QA sont des domaines transversaux distincts.
- Identité visuelle : OLED noir pur, couleurs chromatiques du papillon, boutons dark/light et gradient conique du logo ; paramètres exacts restent ouverts.
- L'architecture initiale est un monolithe modulaire proposé, pas un choix technique irrévocable.

## 3. Domaines désormais spécifiés

00–12 : fondations, plateforme, contrats, opérations, agents, runtime et quatre studios.  
13–16 : collaboration, ressources, design systems et identité visuelle.  
17–19 : workflow.  
20–22 : publishing et delivery.  
23–25 : QA et validation.  
26–40 : agents multi-agents, model gateway, runtime, APIs/events, données, sécurité, observabilité, metering, search, notifications, accessibilité, extensions, déploiement, analytics et préparation de l'implémentation.
41–42 : droits/licences/provenance et administration/support/trust operations.

## 4. Ce que v1.0 ne signifie pas

- Pas une architecture technique finale, ni un choix de langage/framework/base de données.
- Pas la sélection des fournisseurs de modèles IA ou cloud.
- Pas la spécification complète de tous les écrans ou contrôles UX.
- Pas la validation des formats natifs et import/export de chaque moteur.
- Pas une certification de sécurité, confidentialité ou accessibilité.
- Pas la décision du modèle tarifaire.
- Pas la validation juridique de propriété intellectuelle, licences ou traitement de données.
- Pas l'engagement de disponibilité, performance ou capacité chiffrée.
- Pas la preuve qu'un moteur fonctionne ou est déjà développé.

## 5. Décisions produit/architecture encore nécessaires

1. Off-line : consultation seule ou édition locale avec synchronisation.
2. Invités externes : compte obligatoire, guest account ou lien sécurisé.
3. Propriété : créateur, organisation ou règle configurable selon contrat.
4. Priorité et périmètre exact du MVP de chacun des quatre studios.
5. Formats natifs et formats d'interchange réellement nécessaires.
6. Règles d'import/export et fidélité par format.
7. Palette détaillée du gradient extraite du logo, stops, épaisseur et animation.
8. Typographie et présence éventuelle d'un thème clair global.
9. Niveau de conformité accessibilité cible, sous réserve d'audit.
10. Providers, modèles, budget IA, données et rétention.
11. Stack, compute, stockage, région et disponibilité.
12. SLO, RPO/RTO, quotas et modèle de support.
13. Pricing, entitlements, unités facturables et paiements.
14. Extensions : API publique, sandbox, catalogue et marketplace.
15. Analytique : métriques, consentement, rétention et utilisation de données.
16. Legal/tax/IP policies par marché et type de client.

## 6. Architecture Decision Records (ADR) requis

Avant de coder les fondations techniques, créer au minimum les ADR suivants :

- ADR-001 modular monolith boundaries and dependency rules.
- ADR-002 frontend application architecture and editor isolation.
- ADR-003 persistence, transaction model and tenant isolation.
- ADR-004 object storage, media processing and CDN.
- ADR-005 real-time collaboration protocol and document conflict strategy.
- ADR-006 operation/event log, snapshots and recovery.
- ADR-007 agent runtime, tool sandbox and model gateway.
- ADR-008 background jobs, workflow durability and queue semantics.
- ADR-009 API/event contracts and schema registry.
- ADR-010 auth, identity provider and authorization policy model.
- ADR-011 native document model strategy and migrations per engine.
- ADR-012 observability, security telemetry and audit retention.
- ADR-013 deployment regions, secrets, CI/CD and backup strategy.
- ADR-014 metering, entitlements and billing boundary.
- ADR-015 search and indexing strategy.
- ADR-016 extension runtime and trust model.
- ADR-017 rights/provenance policy service and enforcement points.
- ADR-018 privileged support access, break-glass and diagnostic data model.

Chaque ADR doit consigner contexte, options, critères, décision, conséquences, risques et statut (`proposed`, `accepted`, `superseded`).

## 7. Architecture validation gates

**Gate A — Contract integrity** : schémas, IDs, capabilities, manifests, errors et versioning cohérents.

**Gate B — Data integrity** : tenant isolation, document lifecycle, operation log, snapshots, migrations et restore.

**Gate C — Vertical slice Graphic** : ouvrir, modifier, autosave, fermer, réouvrir, undo/redo, export, permission, agent proposal et QA.

**Gate D — Cross-studio flow** : créer ressource Brand, consommer dans Product Design, réutiliser dans Graphic et transmettre un asset à Animation ; déclarer explicitement pertes/transformations.

**Gate E — Collaboration** : deux sessions, présence, opérations concurrentes, commentaire, review, révocation, reconnection et historique.

**Gate F — Production readiness** : charge, sécurité, backup restore, alerting, incident runbook, coût, conformité et support.

**Gate G — Rights & Support Trust** : Rights Preflight, licences inconnues, provenance, procédure de signalement/recours, diagnostic minimisé, accès support temporaire et audit break-glass.

Les Gates ne sont pas considérés réussis avant exécution et conservation des preuves.

## 8. Critères de clôture de l'architecture fondatrice

- `ARCH-001` Tous les domaines ont un owner et des frontières explicites.
- `ARCH-002` Chaque moteur possède un modèle natif/versioning propriétaire.
- `ARCH-003` Les modifications passent par un Operation System partagé.
- `ARCH-004` Les agents utilisent des capacités déclarées et permissions explicites.
- `ARCH-005` Les jobs, workflows, builds et validations ont des cycles de vie séparés mais corrélés.
- `ARCH-006` Les données possèdent source de vérité et classification.
- `ARCH-007` Collaboration, assets, design systems, publishing et QA ont des contrats d'intégration.
- `ARCH-008` APIs/events ont versioning, idempotence et observabilité.
- `ARCH-009` Les frontières de sécurité et isolation tenant sont explicites.
- `ARCH-010` Les points ouverts sont enregistrés et liés aux ADR/PRD.
- `ARCH-011` L'identité visuelle ne comporte aucune couleur chromatique étrangère au logo.
- `ARCH-012` Aucune conformité ou capacité technique n'est annoncée sans preuve.

## 9. Domaines complémentaires v1.0

La baseline couvre également :

- `41-ip-rights-licensing-creative-provenance.md` — droits, licences, provenance, usage et Rights Preflight.
- `42-platform-admin-support-trust-operations.md` — administration interne, support, diagnostics, break-glass, abus et recours.

Ces domaines complètent le cycle de vie des ressources et livrables, ainsi que la gouvernance de la plateforme en exploitation.

## 10. Prochaine phase proposée

Passer de la conception générale à une phase de **Product Definition + Engineering Decision** : figer les parcours et périmètres MVP, rédiger les ADR, établir les critères de performance et créer des vertical slices vérifiables. Graphic Studio peut être étudié comme candidat de premier pilote ; ce choix n'est pas encore approuvé par l'utilisateur.

## Correction de portée après audit

Cette spécification clôt une première **couverture documentaire**, pas l'architecture technique ni la readiness d'implémentation. Les 18 ADR sont des décisions candidates à instruire selon l'ordre de dépendance ; ils ne sont pas tous des prérequis à la première tranche verticale. Les sept gates s'appliquent progressivement aux capacités concernées. Voir `DECISION-REGISTER.md` et `playbooks/`.
