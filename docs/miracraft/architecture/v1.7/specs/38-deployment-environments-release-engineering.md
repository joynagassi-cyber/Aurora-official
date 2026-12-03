# MIRACraft — Deployment, Environments & Release Engineering

**Document :** `38-deployment-environments-release-engineering.md`  
**Statut :** Architecture de livraison proposée ; stack et fournisseur cloud non décidés

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Définir comment développer, intégrer, déployer, migrer et publier MIRACraft de manière sûre, reproductible et observable.

## 2. Environnements

- **Local** : développement isolé.
- **Development** : intégration continue des branches.
- **Preview** : validation de changements ciblés.
- **Staging** : environnement proche de la production avec données synthétiques ou masquées.
- **Production** : utilisateurs réels et données protégées.

Les credentials, données et endpoints doivent être séparés. Les données de production ne sont pas copiées en clair dans les environnements non-production.

## 3. Chaîne de livraison

1. Commit signé/identifié et revue.
2. Lint, typecheck, tests unitaires.
3. Tests de contrats, intégration et sécurité.
4. Build reproductible et création SBOM.
5. Scan d'artefacts et signature.
6. Déploiement preview/staging.
7. Validation produit et QA.
8. Migration compatible.
9. Déploiement progressif/canary si applicable.
10. Observation, décision de promotion ou rollback.

## 4. Modular monolith et extraction

La proposition initiale reste un monolithe modulaire avec frontières de domaine et ports/adapters. Un module ne devient un service séparé que si un besoin mesuré le justifie : scaling indépendant, isolation, sécurité, équipe, disponibilité ou runtime incompatible. Toute extraction doit définir API, events, ownership data, SLO, observabilité, opérations et coûts.

## 5. Feature flags et rollout

Flags pour rollout, expérimentation et kill switch. Ne pas utiliser un flag comme seul système de sécurité. Les changements de schéma suivent expand/migrate/contract lorsque possible. Les comportements incompatibles exigent migration et plan de rollback ou de restauration.

## 6. Release management

Versionner plateforme, studios, engines, manifests, schémas natifs, prompts/templates agents, validators, workflows et extensions selon leurs contrats. Un projet indique les versions de schéma et migrations appliquées. Les artefacts de release sont immuables.

## 7. CI/CD et supply chain

Accès minimal des runners, secrets à durée courte, dépendances pin, SBOM, attestations, scans, builds déterministes lorsque possible, signature et provenance. Séparer release des services et assets/statics si architecture le nécessite.

## 8. Critères d'acceptation

- `REL-001` Les environnements ont données et secrets séparés.
- `REL-002` Une release est traçable à son commit et ses dépendances.
- `REL-003` Les checks bloquants sont exécutés en CI.
- `REL-004` Les artefacts sont immuables et vérifiables.
- `REL-005` Les migrations ont stratégie de rollback/recovery.
- `REL-006` Les déploiements critiques disposent d'un plan de rollback.
- `REL-007` Les changements risqués peuvent être déployés progressivement.
- `REL-008` Les flags ne remplacent pas les permissions.
- `REL-009` Une extraction de module nécessite un ADR fondé sur des mesures.
- `REL-010` Les versions de documents natifs restent migrables.
- `REL-011` Les runners n'ont pas d'accès permanent inutile aux secrets.
- `REL-012` Les releases sont surveillées après déploiement.

## 9. Décisions ouvertes

Cloud/provider, régions, orchestration, conteneurs, CI provider, stratégie de version, disponibilité cible, canary, migrations DB, backup et rollback de documents natifs.

## Référentiels de livraison

- NIST SSDF 1.1 sert de grille de pratiques du cycle de développement sécurisé.
- CycloneDX ECMA-424 (édition 2, décembre 2025) ou SPDX peut documenter la composition logicielle ; choisir un format dans un ADR selon les outils utilisés.
- SLSA 1.2 peut guider la provenance des builds par étapes ; ne pas revendiquer un niveau SLSA sans satisfaire ses exigences et conserver les attestations.

## Référentiels industriels applicables

NIST SP 800-218 SSDF 1.1 ; SLSA 1.2 ; CycloneDX ECMA-424 (BOM).

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.
