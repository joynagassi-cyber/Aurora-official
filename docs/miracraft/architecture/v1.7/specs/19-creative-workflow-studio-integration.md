# MIRACraft — Workflow Studio Integration & Validation

**Version :** 0.1  
**Document :** `19-creative-workflow-studio-integration.md`  
**Statut :** Proposition d'architecture détaillée à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3
Cette spécification définit comment le Workflow Engine utilise les capacités des quatre moteurs prioritaires et comment valider les parcours de création transversaux. Elle ne remplace aucun moteur ni format natif.


**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Intégration avec les quatre studios

### 1.1. Graphic Studio

Capacités possibles : créer un document, appliquer une opération graphique déclarée, importer une ressource, produire un aperçu, valider un document, exporter une composition.

Le workflow n'accède pas directement au graphe interne des objets graphiques. Il utilise les capacités déclarées par le Graphic Engine et les références d'artifacts.

### 1.2. Brand Studio

Capacités possibles : créer un Brand Identity System, préparer une variante de logo, générer un kit de marque, vérifier des règles, soumettre une identité à revue, publier les ressources explicitement approuvées.

La publication vers un User-Created Design System passe par les contrats du Design System & Component Management ; elle ne doit pas synchroniser arbitrairement toutes les données de marque.

### 1.3. Product Design Studio

Capacités possibles : créer un projet, générer ou mettre à jour des artefacts de discovery, vérifier un parcours, construire une proposition d'interface, consommer une release de Design System, lancer une validation de prototype et préparer un handoff.

Le workflow doit préserver les liens de traçabilité entre exigences, parcours, écrans et composants lorsque le moteur les expose.

### 1.4. Animation Studio

Capacités possibles : préparer une scène, résoudre les ressources référencées, exécuter un traitement ou rendu, attendre son résultat, soumettre une séquence à revue et exporter selon un profil déclaré.

Le workflow ne remplace ni le Scene Graph, ni la Timeline Engine, ni le système d'animation.

### 1.5. Capacités transversales

Les workflows peuvent utiliser les services communs : résolution de ressources, publication de versions, contrôles de droits, commentaires, approbations, notifications et handoff.

### 1.6. Scénario de référence inter-studios

**Pipeline de campagne de marque — scénario proposé :**

1. Déclenchement manuel depuis un Workspace.
2. Saisie du brief et de ses contraintes.
3. Human Task de clarification ou validation du brief.
4. Brand Studio produit une proposition d'identité.
5. Review & Approval valide une révision de l'identité.
6. Les éléments sélectionnés sont publiés dans Asset & Resource Management.
7. Product Design consomme une release de Design System ou les tokens approuvés et prépare les supports numériques.
8. Graphic Studio crée les déclinaisons visuelles prévues.
9. Animation Studio prépare une séquence animée à partir des ressources compatibles.
10. Les rendus et documents sont soumis à une revue finale.
11. Les livrables validés sont exportés et regroupés dans un Delivery Package.
12. Le workflow termine avec un rapport qui référence les révisions, exports, droits et éventuels avertissements.

Le scénario n'exige pas que tous les studios soient exécutés à chaque campagne. Les branches peuvent être conditionnelles et les sorties partielles explicitement définies.

## 2. Scénarios de validation

### 2.1. Brand → Product Design

Une release de Design System publiée dans Brand est proposée comme entrée d'un workflow. Le Product Design Engine la résout, valide sa compatibilité, prépare un mapping de tokens puis attend une validation humaine avant mise à jour du projet produit.

Vérifier les droits de lecture et d'utilisation, l'épinglage de la release, le mapping, la revue de la migration et l'absence de mise à jour silencieuse.

### 2.2. Graphic → Animation

Un workflow attend une révision graphique approuvée, résout les ressources et dépendances, demande à Animation de préparer un document de scène, puis attend la validation des mappings et du rig avant rendu.

Vérifier la fidélité de l'import, les pertes déclarées, la provenance et les droits sur les assets.

### 2.3. Pipeline de campagne

Un processus enchaîne brief, identité, revue, publication des ressources, déclinaisons graphiques, supports Product Design, animation conditionnelle et livraison finale.

Vérifier les branches facultatives, les dépendances, les approbations, les sorties partielles et le rapport final.

### 2.4. Échec après effet externe

Une étape publie un livrable à un service externe, puis l'étape suivante échoue. Vérifier que le workflow ne prétend pas annuler la publication sans confirmation du service ou compensation effective.

### 2.5. Interruption et reprise

Un Run est interrompu après qu'une étape a été acceptée mais avant la réception de sa confirmation. Vérifier la déduplication, la réconciliation de statut et l'absence de double effet.

### 2.6. Révocation d'accès

L'accès de l'initiateur est révoqué pendant un Run suspendu. Vérifier que la reprise réévalue les permissions avant toute nouvelle étape sensible.

### 2.7. Agent qui propose un workflow

Un agent prépare un workflow à partir d'un brief. Vérifier que les capacités sont déclarées, que les mappings sont validés, que les risques sont visibles et qu'une personne autorisée doit publier la version.

## Références et dépendances

- `02-studio-engine-contracts.md` pour les capacités, événements et adapters déclarés par les moteurs.
- `03-operation-system.md` pour l'exécution des modifications documentaires.
- `05-creative-infrastructure.md` pour les tâches longues et les runtimes.
- `10-studio-interoperability.md` pour les échanges et conversions entre studios.
- `13-collaboration-platform.md`, `14-asset-resource-management.md` et `15-design-system-component-management.md` pour les services transversaux consommés par les workflows.


## 3. Publication et Delivery dans les scénarios inter-studios

Les sorties validées des studios sont transmises au Publishing & Delivery System sous forme d'artifacts typés, de packages et de révisions source identifiées. Le workflow référence les profils, builds, artifacts, validations et livraisons, sans lire les structures natives des moteurs.

Un workflow multi-studios doit conserver les dépendances épinglées, le manifeste de package, les rapports de preflight, les avertissements de fidélité et les validations humaines. La réussite d'un build ne signifie pas que la publication ou la livraison a réussi.

Voir `20-publishing-delivery-foundation.md`, `21-export-profiles-artifact-build.md` et `22-publishing-destinations-delivery-governance.md`.


## Quality Gates inter-studios

Les workflows multi-studios peuvent exécuter des validations propres à chaque moteur, puis agréger uniquement les résultats prévus par le profil. Un passage Brand → Product Design peut contrôler la cohérence des tokens et releases ; Graphic → Animation peut contrôler les dépendances de personnage/rig ; Product Design → Delivery peut contrôler les interactions et l'accessibilité déclarées ; Animation → Publishing peut distinguer le QA de la scène du succès du rendu et du preflight.

## Garde-fous de réalisation

- Les scénarios inter-studios décrivent les premiers flux à tester, pas une obligation d'implémenter toutes les combinaisons possibles.
- Chaque intégration doit commencer par un cas d'usage de bout en bout avec un artefact source, une conversion, une validation et une preuve de sortie.
