# MIRACraft — Design System & Component Management

**Version :** 0.2  
**Document :** `15-design-system-component-management.md`  
**Statut :** Proposition d'architecture approfondie ; décisions produit à valider  
**Domaine :** Capability Platform transversale aux studios prioritaires

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Définir comment MIRACraft permet de créer, organiser, documenter, publier, partager, consommer et faire évoluer des systèmes de conception structurés.

Ce domaine doit couvrir les design tokens, composants, propriétés, variantes, états, modes, bibliothèques, releases, règles de validation, documentation, dépendances et migrations.

Il doit servir Graphic, Brand, Product Design et Animation sans leur imposer un modèle documentaire ou un moteur de rendu identique.

La spécification distingue les décisions déjà communiquées par l'utilisateur des propositions d'architecture encore à valider. Elle ne choisit ni base de données, ni format natif final, ni framework d'interface.

## 2. Trois systèmes distincts

### 2.1. MIRACraft Platform Design System

Système interne qui gouverne l'apparence et les comportements de l'application MIRACraft : shell, navigation, boutons, champs, panneaux, commandes d'éditeur, états, typographie, densité, accessibilité et thèmes éventuellement pris en charge.

Il est gouverné par l'équipe produit MIRACraft. Il ne s'agit ni d'un Brand Identity System client, ni d'un User-Created Design System.

Ses contraintes visuelles proviennent de `16-miracraft-visual-foundation.md` : fond sombre OLED pur `#000000`, couleurs chromatiques provenant exclusivement du papillon fourni, boutons dark/light selon le contexte, gradient conique du logo sur les boutons, absence de halo diffus omniprésent. L'ordre exact des stops, les valeurs d'opacité, la typographie et l'existence d'un thème clair global restent ouverts.

### 2.2. User-Created Design Systems

Systèmes de conception créés par les utilisateurs pour leurs propres produits, marques, clients ou organisations. Ils peuvent contenir :

- tokens et variables typés ;
- palettes, couleurs sémantiques et modes ;
- typographies, échelles et règles de texte ;
- espacements, grilles, dimensions, rayons et bordures ;
- effets et styles ;
- composants, sous-composants, variantes, états et slots ;
- contraintes responsive et comportements ;
- règles d'accessibilité et de composition ;
- documentation, exemples et ressources liées.

**Règle de séparation :** les restrictions chromatiques de la marque MIRACraft ne s'appliquent pas aux créations des utilisateurs. Ceux-ci restent libres de définir les palettes et identités visuelles autorisées pour leurs propres projets.

### 2.3. Brand Identity System

Système d'identité produit dans Brand Studio : stratégie de marque, logos, variantes, palette, typographie, motifs, iconographie, langage visuel et règles d'usage.

Un Brand Identity System peut fournir des valeurs et ressources à un User-Created Design System. Il ne se transforme pas automatiquement en bibliothèque de composants d'interface.

## 3. Responsabilités et exclusions

| Responsabilité | Domaine propriétaire |
|---|---|
| Interface de MIRACraft | Platform Design System |
| Création d'une identité de marque | Brand Engine |
| Création et maintenance de tokens/composants produit | Design System & Component Management |
| Dessin et manipulation des objets natifs | Creative Engine du studio concerné |
| Fichiers, médias, versions de ressources | Asset & Resource Management |
| Partage, rôles, revue, historique collaboratif | Collaboration Platform |
| Exécution d'une opération de modification | Operation System et moteur propriétaire |

Le Design System & Component Management ne remplace pas les moteurs natifs, le Resource System ou la Collaboration Platform.

## 4. Capacités fonctionnelles du domaine

Le domaine doit fournir les capacités suivantes :

1. Créer un système de conception dans un périmètre autorisé.
2. Organiser et typer des tokens.
3. Définir des modes et des valeurs contextuelles.
4. Construire des composants éditables et composables.
5. Définir propriétés, variantes, états, slots et contraintes.
6. Prévisualiser les composants dans des contextes contrôlés.
7. Documenter les règles et exemples d'utilisation.
8. Organiser les éléments dans des bibliothèques.
9. Publier des releases immuables.
10. Consommer des releases dans plusieurs documents et studios.
11. Détecter les dépendances et l'impact des changements.
12. Proposer et valider des migrations.
13. Importer et exporter par des adapters avec signalement des pertes.
14. Contrôler les droits d'utilisation, de modification, de publication et d'administration.

## 5. Expérience de gestion et d'édition

### 5.1. Design System Manager

**Proposition d'architecture :** fournir un espace transversal de gestion des systèmes de conception. Ce n'est pas un cinquième studio métier ; c'est une capacité accessible depuis les Workspaces, les bibliothèques et les studios autorisés.

L'espace peut présenter :

- liste des Design Systems accessibles ;
- propriétaire et périmètre ;
- état et release active ;
- tokens et modes ;
- bibliothèque de composants ;
- documentation ;
- dépendances et consommateurs ;
- demandes de publication et historique.

### 5.2. Token Editor

Surface de création et d'organisation des tokens avec :

- arborescence de groupes ;
- nom, type, valeur, description et statut ;
- référence ou alias vers un autre token ;
- aperçu des modes ;
- contrôle des références invalides ;
- recherche et remplacement contrôlé ;
- visualisation des composants et documents consommateurs.

### 5.3. Component Editor

Surface dédiée à la définition des composants :

- structure hiérarchique ;
- propriétés typées ;
- variantes et axes ;
- états ;
- slots ;
- règles de layout ;
- tokens associés ;
- aperçu et documentation ;
- tests de validation.

L'éditeur de composants doit conserver une structure manipulable. Une capture d'écran, un bitmap ou un bloc de code opaque ne constitue pas à lui seul une définition de composant MIRACraft.

### 5.4. Library Browser

Permet de rechercher, filtrer, prévisualiser et consommer des bibliothèques et releases accessibles. Il doit afficher clairement le propriétaire, la version, la compatibilité, les droits, les dépendances et le statut de maintenance.

### 5.5. Points d'entrée dans les studios

- **Brand Studio :** publier les éléments de marque autorisés (couleurs, styles typographiques, logos et ressources) comme sources ou tokens sélectionnés.
- **Product Design :** créer et maintenir les systèmes de composants de produits, puis les utiliser dans les écrans et prototypes.
- **Graphic :** consommer des tokens et ressources compatibles pour les styles, documents et éléments réutilisables.
- **Animation :** consommer les ressources, styles et composants compatibles avec une scène ; la timeline, le rigging et les keyframes restent natifs au moteur Animation.

## 6. Concepts principaux

| Concept | Définition |
|---|---|
| DesignSystem | Conteneur versionné d'un système de conception utilisateur. |
| TokenGroup | Organisation hiérarchique de tokens. |
| DesignToken | Valeur nommée, typée, stable et réutilisable. |
| TokenAlias | Référence contrôlée vers un autre token. |
| DesignMode | Ensemble contextuel de valeurs, par exemple thème ou marque. |
| ComponentDefinition | Définition source d'un composant réutilisable. |
| ComponentInstance | Instance d'un composant dans un document natif. |
| ComponentProperty | Propriété configurable et typée. |
| VariantAxis | Axe de variante déclaré, avec valeurs autorisées. |
| ComponentState | État visuel ou interactif distinct d'une variante statique. |
| ComponentSlot | Emplacement contrôlé pour contenu ou sous-composant. |
| ComponentPart | Partie interne identifiable d'un composant. |
| DesignRule | Contrainte de composition ou d'utilisation vérifiable. |
| ComponentDocumentation | Description, exemples, do/don't et notes d'accessibilité. |
| DesignLibrary | Collection partageable de tokens et composants. |
| DesignSystemRelease | Version publiée et immuable d'un système ou d'une bibliothèque. |
| DependencyEdge | Relation entre tokens, composants, ressources et documents consommateurs. |
| MigrationPlan | Proposition de transition d'une version vers une autre. |

## 7. Modèle de données logique

```text
DesignSystem
├── Metadata
│   ├── id, name, description
│   ├── owner_scope (personal | workspace | organization)
│   ├── owner_id, created_by, created_at
│   ├── status, schema_version
│   └── source_brand_system_id? (optional)
├── Modes
│   └── DesignMode
├── TokenGroups
│   └── DesignTokens
│       ├── TypeDefinition
│       ├── Value / Alias
│       ├── ModeValues
│       └── Provenance
├── ComponentDefinitions
│   ├── ComponentParts
│   ├── Properties
│   ├── VariantAxes
│   ├── States
│   ├── Slots
│   ├── LayoutRules
│   ├── TokenBindings
│   └── Documentation
├── DesignRules
├── Libraries
│   └── Releases
├── Dependencies
├── MigrationPlans
└── AuditHistory
```

Une `ComponentInstance` appartient au modèle natif du document consommateur et référence une définition et une release déterminées. Elle n'est pas stockée comme une copie anonyme dans le Design System.

## 8. Design Tokens

### 8.1. Contrat minimal d'un token

Un token doit posséder :

- `id` stable ;
- `name` unique dans son scope ;
- `type` explicite ;
- valeur ou alias ;
- description facultative ;
- groupe ;
- statut ;
- source/provenance ;
- informations de version ;
- valeurs par mode, si le type et le système le permettent.

### 8.2. Catégories de types

Types initiaux proposés :

- `color` ;
- `dimension` ;
- `spacing` ;
- `number` ;
- `string` ;
- `fontFamily` ;
- `fontWeight` ;
- `fontSize` ;
- `lineHeight` ;
- `letterSpacing` ;
- `duration` ;
- `easing` ;
- `radius` ;
- `border` ;
- `shadow` ;
- `gradient` ;
- `opacity` ;
- `assetReference`.

Les types complexes devront avoir un schéma explicite et validable. Une valeur invalide ne doit pas être propagée aux composants consommateurs.

### 8.3. Trois niveaux de tokens

1. **Primitive tokens :** valeurs brutes et réutilisables, par exemple une couleur ou une dimension.
2. **Semantic tokens :** rôles indépendants d'un composant, par exemple `surface.canvas`, `text.primary` ou `border.subtle`.
3. **Component tokens :** paramètres spécifiques d'un composant, par exemple `button.padding.inline`.

La résolution doit suivre une chaîne contrôlée. Le système doit détecter les références cassées, cycles d'alias, types incompatibles et valeurs manquantes.

### 8.4. Modes et héritage

Un Design System utilisateur peut définir des modes : light, dark, high contrast, marque ou contexte d'usage. Un mode fournit des valeurs alternatives aux mêmes rôles sémantiques.

Règles proposées :

- un mode possède un mode de base explicite ou une stratégie de fallback ;
- une valeur manquante est résolue selon une règle déclarée, jamais par une valeur arbitraire ;
- l'aperçu indique les tokens hérités et les tokens surchargés ;
- un changement de mode est visualisable avant publication ;
- aucun changement de mode ne modifie les valeurs sources du système.

Les modes des User-Created Design Systems sont indépendants du thème interne de MIRACraft.

### 8.5. Tokens de marque et tokens d'interface

Un Brand Identity System peut fournir une source de valeurs de marque. Le User-Created Design System les mappe explicitement vers des rôles opérationnels d'interface. Cette correspondance doit conserver la provenance et permettre de détecter les changements de source.

## 9. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| DSM-001 | Un utilisateur autorisé peut créer un Design System dans un périmètre personnel, Workspace ou organisation. |
| DSM-002 | Un système distingue tokens primitifs, sémantiques et tokens de composants. |
| DSM-003 | Chaque token possède type, valeur ou alias, identifiant stable et provenance. |
| DSM-004 | Des modes peuvent fournir des valeurs différentes aux mêmes tokens sémantiques. |
| DSM-005 | Un composant déclare propriétés, variantes, états, slots et dépendances. |
| DSM-006 | Une instance conserve la référence à une définition et une release déterminées. |
| DSM-007 | Une bibliothèque peut être publiée sous forme de release immuable. |
| DSM-008 | Une publication ne modifie pas silencieusement les consommateurs. |
| DSM-009 | Le système identifie les consommateurs d'un token ou composant. |
| DSM-010 | L'utilisateur peut examiner l'impact d'une mise à jour avant de l'accepter. |
| DSM-011 | Un composant peut être utilisé sans autoriser la modification de sa source. |
| DSM-012 | Une instance détachée conserve sa provenance. |
| DSM-013 | Brand peut publier des valeurs et ressources sélectionnées vers un Design System. |
| DSM-014 | Product Design consomme les tokens et composants sans perdre son modèle natif. |
| DSM-015 | Graphic et Animation déclarent les catégories qu'ils peuvent réellement consommer via leurs adapters. |
| DSM-016 | Lecture, utilisation, modification, publication et administration sont contrôlées séparément. |
| DSM-017 | L'import signale les éléments non pris en charge et les pertes potentielles. |
| DSM-018 | Publications et changements sensibles sont auditables. |
| DSM-019 | Les références de tokens invalides et les cycles d'alias sont détectés. |
| DSM-020 | Un mode indique sa stratégie de fallback et les valeurs héritées. |
| DSM-021 | Les variantes invalides ou incompatibles sont rejetées par validation. |
| DSM-022 | Les slots appliquent leurs types et cardinalités déclarés. |
| DSM-023 | Le Preview Runtime ne modifie pas les documents de production. |
| DSM-024 | Les états et comportements clavier déclarés sont vérifiables par les tests applicables. |
| DSM-025 | L'adapter expose explicitement ses capacités et limitations. |
| DSM-026 | Une release distingue rupture structurelle et impact visuel dans son changelog. |
| DSM-027 | Une MigrationPlan montre sources, cibles, consommateurs, pertes et validations nécessaires. |
| DSM-028 | Une migration peut être refusée ou différée par un utilisateur autorisé. |
| DSM-029 | Un agent ne peut publier ou migrer globalement sans l'autorisation requise. |
| DSM-030 | Le retrait d'une bibliothèque ne détruit pas silencieusement les documents qui la référencent. |
| DSM-031 | Les composants imbriqués conservent des identifiants stables pour les commentaires et dépendances. |
| DSM-032 | Un document indique la release exacte de chaque composant externe consommé. |
| DSM-033 | Un export indique le niveau de fidélité et les capacités perdues. |
| DSM-034 | Les Design Systems des utilisateurs ne reçoivent aucune palette MIRACraft par héritage implicite. |
| DSM-035 | Le Platform Design System respecte les contraintes visuelles définies dans la spécification 16. |

## 10. Scénarios de validation

### Scénario A — Brand vers Product Design

Un Brand Designer publie une sélection de couleurs, styles typographiques et ressources. Un Product Designer les mappe vers les tokens sémantiques de son produit. Une nouvelle version est publiée. MIRACraft identifie les écrans et composants concernés, présente les différences et ne modifie aucune instance sans validation.

### Scénario B — évolution d'un composant

Un mainteneur change une définition utilisée dans plusieurs documents. Le système calcule les dépendances, classe les changements, signale les incompatibilités et laisse les consommateurs accepter, différer ou refuser une migration.

### Scénario C — bibliothèque d'organisation

Une organisation publie une bibliothèque. Un membre peut utiliser les composants sans modifier leur source. Un mainteneur publie une nouvelle release. Un invité ne voit la bibliothèque qu'avec un accès explicite.

### Scénario D — mode sombre et mode clair d'un produit utilisateur

Un utilisateur définit deux valeurs pour les mêmes rôles sémantiques. Le Product Design Preview permet de basculer entre les modes sans dupliquer les composants et sans modifier les valeurs source.

### Scénario E — composant consommé dans plusieurs studios

Un composant visuel publié est utilisé dans Product Design et Graphic. Chaque adapter interprète uniquement les propriétés qu'il prend en charge. Le système signale les différences de représentation et conserve les liens d'origine.

## 11. Décisions ouvertes

- Format natif et sérialisation des Design Systems.
- Formats d'import/export à prendre en charge en premier.
- Niveau de compatibilité entre bibliothèques et studios.
- Politique de migration automatique ou manuelle selon la catégorie de changement.
- Gestion avancée des variables calculées, alias et modes complexes.
- Modèle final de documentation et contribution communautaire.
- Règles de publication, licence et partage des bibliothèques.
- Breakpoints et contraintes responsive initialement supportés.
- Niveau de code handoff et cibles de génération.
- Profondeur du Preview Runtime et modes de test des composants.
- Gestion des composants interactifs et des comportements personnalisés.

## 12. Hors périmètre

Cette spécification ne définit pas la palette visuelle de MIRACraft : elle relève de `16-miracraft-visual-foundation.md`. Elle ne définit pas les moteurs de rendu natifs de Graphic, Brand, Product Design ou Animation. Elle ne transforme pas le code exporté en source de vérité du Design System.


## Spécifications complémentaires

- [`47-design-system-component-authoring.md`](./47-design-system-component-authoring.md) — modèle des composants, composition, propriétés, variantes, états et prévisualisation.
- [`48-design-system-library-release-integration.md`](./48-design-system-library-release-integration.md) — bibliothèques, publications de versions, dépendances et intégration aux studios.

## Garde-fous de réalisation

- Utiliser DTCG 2025.10 comme format d'échange pour les tokens lorsque pertinent, pas comme modèle complet des composants ou comme preuve d'une conformité W3C.
- Prioriser les tokens, styles, composants UI réutilisables et versions nécessaires au Product Design. Un éditeur visuel complet de composants, un moteur de contraintes universel et une marketplace sont différés jusqu'à validation de l'usage.
- Distinguer tokens de marque et tokens d'interface ; ne pas mélanger le système utilisateur avec l'identité visuelle propre à MIRACraft.

## Référentiels industriels applicables

Design Tokens Community Group Format v2025.10 pour l’échange de tokens uniquement ; pas pour tout le modèle de composants.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.
