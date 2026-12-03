# MIRACraft — Design Systems : bibliothèques, versions et intégrations

**Document :** `48-design-system-library-release-integration.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Dérivée de la spécification `15-design-system-component-management.md` ; périmètre architectural proposé, décisions techniques à enregistrer séparément  
**Document parent :** [`15-design-system-component-management.md`](./15-design-system-component-management.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire comment les systèmes de design sont partagés, publiés, versionnés, consommés par les quatre studios, modifiés sans casser leurs utilisateurs et exportés. Une bibliothèque versionnée ne devient pas un magasin public ou une marketplace par défaut.

Cette spécification complète le document parent. Elle ne crée pas un service déployable distinct par défaut. Les responsabilités décrites peuvent être implémentées comme modules internes du monolithe modulaire initial. Les choix de technologie restent soumis aux ADR indiqués dans le registre des décisions.

## Contenu repris et règles de lecture

Le contenu ci-dessous est extrait de la spécification parent afin de réduire sa taille et de rendre les sujets autonomes. Les critères d'acceptation communs restent dans le document parent lorsqu'ils y sont déjà déclarés ; ils ne sont pas dupliqués ici.

## 3. Bibliothèques et publication

Les bibliothèques peuvent être personnelles, liées à un projet, à un Workspace ou à une organisation. Une bibliothèque peut exposer des tokens seuls, des composants seuls ou un ensemble cohérent.

Cycle de vie proposé :

`Draft → In Review → Published → Deprecated → Archived`

Une publication crée une release immuable. Les consommateurs peuvent :

- épingler une release précise ;
- suivre une branche de release selon une politique explicite ;
- différer une mise à jour ;
- accepter une migration proposée ;
- détacher une instance si le moteur autorise cette opération.

Les consommateurs ne sont jamais modifiés silencieusement par une publication.

### 3.1. Versioning

Proposition : utiliser un versioning sémantique pour les releases, sous réserve d'une politique de compatibilité :

- major : rupture de compatibilité ou migration nécessaire ;
- minor : ajout compatible ;
- patch : correction ne modifiant pas le contrat consommateur.

Un changement visuel peut être techniquement compatible tout en étant significatif pour l'utilisateur. Le changelog doit donc distinguer compatibilité structurelle et impact visuel.

## 4. Dépendances et propagation des changements

Le système maintient un graphe entre :

- tokens et alias ;
- composants et parties ;
- variantes et slots ;
- ressources ;
- bibliothèques et releases ;
- instances et documents natifs ;
- écrans, prototypes et règles associées lorsque le moteur expose ces relations.

Lorsqu'une source change, MIRACraft doit identifier les consommateurs et classer l'impact : compatible, visuel, comportemental, structurel ou bloquant.

Une MigrationPlan doit présenter :

- version source et version cible ;
- consommateurs affectés ;
- changements proposés ;
- propriétés à convertir ;
- éléments supprimés ou renommés ;
- erreurs ou pertes potentielles ;
- possibilité de rollback ;
- validation requise.

Les politiques sont configurables : rester épinglé, proposer une migration, appliquer après validation ou détacher. Aucune mise à jour destructive n'est automatique.

## 5. Intégration avec les quatre studios

### 5.1. Brand Studio

Brand Studio reste propriétaire du Brand Identity System. Il peut publier des valeurs sélectionnées vers un User-Created Design System : palette, rôles de couleurs, typographies, motifs, logos et ressources. La publication est explicite et conserve la provenance.

Un système de marque peut fournir plusieurs identités ou sous-marques. Le Design System consommateur décide comment mapper ces valeurs à ses tokens sémantiques.

### 5.2. Product Design Studio

Product Design est le principal environnement de composition et de consommation des composants d'interface. Il relie les exigences, flows, écrans, instances de composants, prototypes et versions du Design System.

Une mise à jour de composant doit permettre d'identifier les écrans et prototypes affectés, d'afficher les différences et de valider la migration.

### 5.3. Graphic Studio

Graphic peut consommer des tokens, styles typographiques, palettes, ressources et composants compatibles. Il garde la structure de ses documents, calques, objets, tracés et règles de composition. L'adapter doit déclarer les propriétés qu'il peut interpréter et celles qu'il ignore.

### 5.4. Animation Studio

Animation peut consommer des ressources, styles, couleurs, typographies et composants visuels compatibles. Les rigs, scènes, timelines, keyframes et transitions restent natifs au moteur. Un composant d'interface interactif n'est pas automatiquement un objet d'animation.

## 6. Contrat d'intégration des moteurs

Chaque adapter de studio doit déclarer :

- types de tokens consommables ;
- catégories de composants prises en charge ;
- propriétés interprétées ;
- variantes et états reconnus ;
- slots et règles de composition supportés ;
- limitations d'import et d'export ;
- transformations avec ou sans perte ;
- règles d'identité stable des instances ;
- validations propres au moteur.

L'absence d'une capacité doit être explicite. Un adapter ne doit pas prétendre prendre en charge un composant s'il ne peut en préserver les propriétés essentielles.

## 7. Opérations et capacités exposées

Exemples de capacités :

- `design-system.create` ;
- `design-system.token.create/update/alias` ;
- `design-system.mode.create/update` ;
- `design-system.component.create/update` ;
- `design-system.component.variant.add` ;
- `design-system.component.preview` ;
- `design-system.component.validate` ;
- `design-system.library.create` ;
- `design-system.library.release` ;
- `design-system.dependency.inspect` ;
- `design-system.migration.propose/validate/apply` ;
- `design-system.instance.detach` ;
- `design-system.export`.

Chaque opération déclare permissions, préconditions, validation, effets sur les dépendances, stratégie d'annulation et événement d'audit.

Les agents peuvent proposer ou effectuer ces opérations uniquement dans le cadre de leurs permissions. Une publication, migration globale ou suppression d'une définition doit respecter la politique d'approbation configurée.

## 8. Collaboration et gouvernance

Le domaine réutilise la Collaboration Platform : membres, rôles, commentaires, revue, validation, historique, notifications et partage.

Les permissions doivent distinguer au minimum :

- lire le système ;
- utiliser une bibliothèque ;
- créer une branche de travail ;
- modifier les sources ;
- demander une revue ;
- approuver ;
- publier une release ;
- administrer les permissions ;
- déprécier ou retirer une bibliothèque.

Utiliser un composant ne donne pas automatiquement le droit de modifier sa définition source. Les releases publiées sont identifiables, et leurs changements de licence ou de disponibilité doivent déclencher une analyse d'impact.

## 9. Import, export et code handoff

Le domaine doit permettre l'import/export via des adapters. Les formats seront sélectionnés sur la base des besoins et de tests de fidélité ; aucun format externe unique n'est imposé dans cette phase.

Tout import doit signaler :

- propriétés non reconnues ;
- tokens manquants ;
- références externes non disponibles ;
- composants convertis en éléments non éditables ;
- pertes de comportement ou de structure.

Le code handoff est une sortie possible, pas la source de vérité du Design System. Les documents natifs et leurs contrats structurés restent la référence. Les cibles de génération et leur niveau de fidélité sont à décider.

## 10. Sécurité et droits

- Contrôler l'accès au niveau du système, de la bibliothèque, de la release et de la définition si nécessaire.
- Séparer les bibliothèques des organisations.
- Ne pas exposer les tokens ou ressources référencées sans permission.
- Conserver licences, auteurs et provenance lorsqu'ils sont disponibles.
- Valider les imports et isoler tout comportement exécutable provenant de sources externes.
- Auditer publications, changements de permission, migrations et retraits.
- Préserver les documents consommateurs en cas de retrait d'une bibliothèque : signaler les dépendances et appliquer une politique de rétention explicite.

## 12. Utilisation des Design Systems dans les workflows

Les workflows peuvent consommer des tokens, composants, bibliothèques et releases publiées par Design System & Component Management. Une étape doit référencer une release précise ou une politique explicite de résolution ; elle ne doit pas consommer silencieusement une version courante qui changerait pendant l'exécution.

La publication d'une release de Design System peut produire un événement utilisable comme trigger. Toute migration ou mise à jour d'un projet consommateur passe par le moteur concerné, l'Operation System et, lorsque requis, une validation humaine. Le Workflow Engine ne modifie pas directement les définitions de tokens ou de composants.

## 13. Publication des Design System Releases dans les livrables

Un export ou package qui utilise des tokens, composants ou bibliothèques externes doit référencer les releases exactes utilisées. Les releases immuables servent à reconstruire ou expliquer le livrable et à identifier les dépendances qui doivent être incluses, converties ou laissées comme références.

Un package de handoff peut inclure une release ou une représentation consommable du Design System lorsque les permissions et licences l'autorisent. La livraison d'un rendu visuel n'accorde pas automatiquement le droit de redistribuer la bibliothèque source ou ses composants. Voir les spécifications 20 à 22.

## Intégration Quality Assurance

Les Design Systems utilisateurs exposent des règles validables : références de tokens, valeurs typées, contraintes de composants, variantes, états, slots, dépendances et compatibilité de releases. Le QA peut détecter les références invalides, les overrides non autorisés, les composants obsolètes ou les incohérences par rapport aux règles explicites. Les jugements sur la beauté ou la qualité intrinsèque d'un système restent hors d'une certification automatique. Les palettes des utilisateurs restent libres ; les règles chromatiques OLED/logo s'appliquent uniquement au Platform Design System de MIRACraft.
