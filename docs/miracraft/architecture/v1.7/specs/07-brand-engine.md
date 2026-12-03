# MIRACraft — Brand Studio & Engine

**Version :** 0.2
**Document :** `07-brand-engine.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de studio et moteur créatif
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Spécification de domaine — Brand Studio & Brand Engine

### 1.1. Mission

Concevoir et maintenir une identité de marque cohérente comme un système structuré. Le résultat ne doit pas se limiter à un logo ou à une planche d'inspiration.

### 1.2. Périmètre fonctionnel à spécifier

- brief et stratégie de marque ;
- territoire créatif et références ;
- logo principal et variantes ;
- construction et variantes vectorielles ;
- palette et rôles des couleurs ;
- typographies et hiérarchies ;
- iconographie, motifs, formes et langage visuel ;
- règles de composition ;
- déclinaisons et applications ;
- charte et guidelines ;
- bibliothèque de ressources de marque ;
- contrôle de cohérence et export du kit.

### 1.3. Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Brand Brief Model | Objectifs, audience, positionnement et contraintes documentées |
| Brand Identity Model | Structure globale et relations entre éléments de l'identité |
| Logo System | Versions, variantes, zones de protection et règles d'usage |
| Color System | Palette, rôles, valeurs et combinaisons |
| Typography System | Familles, styles, échelles et usages |
| Visual Language | Formes, motifs, icônes, images et direction artistique |
| Application Templates | Déclinaisons sur supports et contextes |
| Guidelines Engine | Assemblage et publication des règles de marque |
| Brand Library | Ressources, versions, provenance et droits |
| Consistency Validation | Vérification des usages contre les règles définies |

### 1.4. Différence entre Graphic et Brand

Graphic Studio est un environnement généraliste de création graphique. Brand Studio est un environnement gouverné par un système d'identité : les composants, couleurs, logos et règles y sont liés et leurs usages peuvent être contrôlés.

Brand Studio peut utiliser les capacités du Graphic Engine pour éditer certains éléments visuels, mais il conserve son propre modèle métier de marque.

### 1.5. Relation avec les Design Systems

Brand Studio gère un Brand Identity System : identité, logos, palette, typographie, langage visuel et règles d'usage. Il peut publier explicitement une sélection de couleurs, styles typographiques, logos, motifs et ressources vers un User-Created Design System. Cette publication conserve la provenance et ne convertit pas automatiquement tout le document de marque en composants d'interface.

Le User-Created Design System décide ensuite comment mapper les éléments de marque vers ses propres tokens sémantiques et composants. Les mises à jour de l'identité source sont signalées ; elles ne changent pas silencieusement les produits consommateurs.

Le Platform Design System propre à MIRACraft reste distinct des marques créées par les utilisateurs. Ses contraintes visuelles sont documentées dans `16-miracraft-visual-foundation.md` : fond OLED `#000000` et couleurs chromatiques limitées au logo fourni.

### 1.6. Modèle natif — principes

Le document Brand doit relier les actifs visuels à leurs rôles et règles : un logo n'est pas seulement un fichier, une couleur n'est pas seulement une valeur hexadécimale, et une police n'est pas seulement un nom de famille typographique.

**À décider :** structure du brief, niveau de contrainte des guidelines, modèle de validation, formats de logo et de charte, gestion des polices et export multi-supports.


### 1.7. Export Profiles & Brand Deliverables

Le Brand Engine peut déclarer des profils pour les variantes de logo, palettes et tokens, kits de marque, documents de guidelines et packages d'assets. Une sortie doit référencer la version de l'identité, les ressources exactes et les règles associées. Le moteur déclare les représentations et pertes éventuelles ; le système Publishing & Delivery vérifie les droits connus, assemble le package et gère la remise. Aucun transfert de droits juridiques n'est déduit de la génération ou de la livraison d'un brand kit. Voir les spécifications 20 à 22.


### 1.8. Quality Validation Adapter — Brand

Le Brand Engine expose les règles définies dans le Brand Identity System : variantes autorisées, zones de protection, tailles minimales, rôles des couleurs, associations, typographies et versions des ressources. Une règle n'est exécutée que si son seuil et son contexte sont explicitement définis. Les jugements de positionnement, originalité, adéquation culturelle et force de marque restent des tâches de revue humaine ou d'aide heuristique, jamais des certifications automatiques. Voir `25-studio-quality-profiles-conformance.md`.

## 2. Modèle natif Brand — proposition

Le projet Brand est un système de marque structuré, pas un simple tableau de logos. Il peut contenir : `BrandProject`, `BrandBrief`, `Strategy`, `Audience`, `Positioning`, `BrandAttributes`, `VisualTerritory`, `LogoFamily`, `LogoVariant`, `ColorPalette`, `TypographySet`, `GraphicLanguage`, `IconographySet`, `ImageryRules`, `Application`, `GuidelineSection`, `BrandAssetRef`, `BrandRule` et `BrandRelease`.

Les éléments possèdent des liens entre eux : une application référence les versions du logo, de la palette et des styles utilisés. Une variante ne doit pas être écrasée silencieusement par la mise à jour d'un master.

## 3. Parcours métier

1. Cadrer le brief et les contraintes.
2. Organiser les informations de marque et les hypothèses.
3. Explorer des territoires créatifs clairement identifiés comme propositions.
4. Développer les pistes et variantes.
5. Construire le système visuel et ses règles.
6. Tester les applications et cas d'usage.
7. Réviser, comparer et faire approuver.
8. Publier une Brand Release immuable.
9. Exporter kit et guidelines depuis cette release.

L'IA peut proposer stratégie, pistes et variantes, mais ne valide pas à la place des responsables de marque.

## 4. Logo System

Définir masters vectoriels, lockups, variations, zones de protection, tailles minimales, fonds autorisés/interdits, variantes monochromes si conçues, formats et usage. Les règles doivent être attachées à une version et testables quand elles sont mesurables. Les contrôles subjectifs restent des recommandations.

## 5. Color & Typography Systems

Les palettes déclarent valeurs, espace colorimétrique, rôles, contrastes, usage et relations. Les fontes référencent licence, source, poids disponibles, fallback et restrictions d'embed. Un manque de police doit produire un finding visible et non une substitution silencieuse.

## 6. Relation avec les Design Systems

Brand Release peut publier tokens, logos, couleurs et typographies vers User Design System via mapping explicite. Le Brand Engine ne devient pas propriétaire du token editor et ne modifie pas silencieusement les bibliothèques déjà publiées.

## 7. Collaboration et revue

Commentaires ancrés à une version/élément, review par piste et validation de release. Les reviewers doivent voir la provenance de la proposition et les changements depuis la révision précédente. Approbation d'une release ne valide pas automatiquement les futures versions.

## 8. Capabilities candidates

`brand.brief.update`, `brand.strategy.propose`, `brand.territory.create`, `brand.logo.variant.create`, `brand.palette.update`, `brand.typography.assign`, `brand.rule.add`, `brand.application.create`, `brand.guideline.compose`, `brand.release.prepare`, `brand.release.publish`, `brand.validate`, `brand.export`. Toutes sont contrôlées par schemas et policies.

## 9. Critères moteur supplémentaires

- `BRD-001` Un projet rassemble stratégie, système visuel, règles et applications.
- `BRD-002` Chaque variante de logo référence son master ou sa provenance.
- `BRD-003` Une Brand Release est immuable.
- `BRD-004` Les applications déclarent les versions d'éléments qu'elles utilisent.
- `BRD-005` Les fontes ont licence/provenance ou statut inconnu explicite.
- `BRD-006` Les publications vers User Design System demandent un mapping.
- `BRD-007` Les validations distinguent règles mesurables et jugement créatif.
- `BRD-008` Les changements peuvent être comparés entre releases.
- `BRD-009` Les assets liés conservent droits et provenance.
- `BRD-010` Les exports conservent le manifeste des composants inclus.

## 10. Décisions spécifiques ouvertes

Étendue de la stratégie de marque, éventuelle génération/vectorisation de logo, charte auto-layout, formats de livraison, intégration font licensing, modèle de validation client, templates et niveau d'assistance stratégique IA.

## Garde-fous de portée

- Brand Engine structure les décisions et règles de marque ; il ne doit pas présenter les recommandations d'un modèle comme une étude de marché ou une stratégie validée.
- Les décisions de positionnement, de public cible, de nom et de territoire créatif nécessitent les éléments fournis ou validés par l'utilisateur.
- Le MVP peut structurer brief, éléments d'identité, variantes de logo, couleurs, typographies, règles et guidelines ; les campagnes automatisées et évaluations subjectives avancées sont différées.

## Architecture technique complémentaire

Voir `53-brand-engine-technical-design.md`. La proposition est de conserver un modèle métier Brand indépendant tout en utilisant les documents et outils du Graphic Engine pour dessiner logos, applications et guidelines. Voir ADR-024.
