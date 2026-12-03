# MIRACraft — Visual Foundation & Platform Design System

**Version :** 0.2  
**Date :** 2026-12-02  
**Document :** `16-miracraft-visual-foundation.md`  
**Statut :** Contraintes principales retenues ; palette extraite du logo ; détails d'application encore à valider.

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet

Ce document définit les contraintes visuelles propres à MIRACraft. Il distingue les décisions explicites de l'utilisateur, les couleurs échantillonnées dans le logo fourni et les paramètres graphiques qui restent à préciser.

La source chromatique est exclusivement le papillon fourni par l'utilisateur. Aucune palette d'accent extérieure ne doit être ajoutée pour compléter ou « équilibrer » la palette.

## 2. Décisions explicites retenues

Les règles suivantes sont désormais des **décisions retenues** :

1. **Fond sombre OLED :** le fond principal sombre de MIRACraft est le noir pur `#000000`.
2. **Source des couleurs de marque :** utiliser uniquement les couleurs présentes dans le papillon fourni. Ne pas inventer, ajouter ou substituer des couleurs d'accent.
3. **Pas d'indigo imposé :** aucune couleur indigo ou autre couleur arbitraire ne doit être imposée comme couleur d'action.
4. **Boutons dark/light :** le bouton peut être sombre ou clair selon sa fonction, son emplacement et le contraste nécessaire.
5. **Gradient conique sur les boutons :** le gradient conique issu des couleurs du logo fait partie de la signature des boutons MIRACraft.
6. **Finesse et précision réglables :** l'épaisseur, l'angle, les stops, la longueur de l'arc et la douceur de transition doivent être paramétrables.
7. **Pas de halo diffus :** le gradient doit rester net et maîtrisé ; il ne doit pas devenir un glow/halo décoratif omniprésent.

Ces décisions s'appliquent au Platform Design System de MIRACraft. Elles ne doivent pas être confondues avec les systèmes de marque que les utilisateurs créeront dans Brand Studio.

## 3. Source chromatique et méthode d'extraction

Le fichier image du papillon fourni dans la conversation constitue la référence chromatique. L'image est un raster avec des dégradés continus, des reflets et des transitions ; elle ne contient donc pas une palette vectorielle officielle ni une liste de stops source.

Les valeurs ci-dessous sont des **échantillons représentatifs extraits des pixels opaques de cette image**. Elles servent à documenter les couleurs effectivement présentes et à bâtir les tokens. Elles ne prétendent pas reconstituer les stops originaux d'un fichier vectoriel inexistant.

### 3.1. Échantillons de couleurs présents dans le logo

| Zone visuelle | Échantillon issu du logo | Valeur |
|---|---|---|
| Bleu électrique profond | <span style="display:inline-block;width:2.2em;height:1em;background:#2530E7;border-radius:3px"></span> | `#2530E7` |
| Bleu soutenu | <span style="display:inline-block;width:2.2em;height:1em;background:#2163F4;border-radius:3px"></span> | `#2163F4` |
| Bleu lumineux | <span style="display:inline-block;width:2.2em;height:1em;background:#0D87F6;border-radius:3px"></span> | `#0D87F6` |
| Cyan bleu | <span style="display:inline-block;width:2.2em;height:1em;background:#36C5F8;border-radius:3px"></span> | `#36C5F8` |
| Cyan vif | <span style="display:inline-block;width:2.2em;height:1em;background:#49E0FA;border-radius:3px"></span> | `#49E0FA` |
| Aqua clair | <span style="display:inline-block;width:2.2em;height:1em;background:#7FE7F9;border-radius:3px"></span> | `#7FE7F9` |
| Violet | <span style="display:inline-block;width:2.2em;height:1em;background:#A83BF2;border-radius:3px"></span> | `#A83BF2` |
| Violet rosé | <span style="display:inline-block;width:2.2em;height:1em;background:#D485F7;border-radius:3px"></span> | `#D485F7` |
| Magenta | <span style="display:inline-block;width:2.2em;height:1em;background:#F364E0;border-radius:3px"></span> | `#F364E0` |
| Rose lumineux | <span style="display:inline-block;width:2.2em;height:1em;background:#FB87EC;border-radius:3px"></span> | `#FB87EC` |
| Rose clair | <span style="display:inline-block;width:2.2em;height:1em;background:#FCAFC0;border-radius:3px"></span> | `#FCAFC0` |
| Rose chaud | <span style="display:inline-block;width:2.2em;height:1em;background:#FB8990;border-radius:3px"></span> | `#FB8990` |
| Orange | <span style="display:inline-block;width:2.2em;height:1em;background:#FBB14D;border-radius:3px"></span> | `#FBB14D` |
| Jaune doré | <span style="display:inline-block;width:2.2em;height:1em;background:#FCCF72;border-radius:3px"></span> | `#FCCF72` |
| Reflet très clair | <span style="display:inline-block;width:2.2em;height:1em;background:#ECF0FD;border:1px solid #888;border-radius:3px"></span> | `#ECF0FD` |

Les appellations des zones servent uniquement à repérer les teintes ; elles ne créent pas une nouvelle couleur ni une palette de couleurs par studio.

### 3.2. Règles d'usage des échantillons

- Le gradient de marque doit être composé exclusivement de stops prélevés dans le logo.
- Les échantillons peuvent être sélectionnés, ordonnés et positionnés pour reconstruire le mouvement chromatique du papillon.
- Une nouvelle teinte hexadécimale ne peut pas être ajoutée comme accent MIRACraft sans validation explicite de l'utilisateur.
- Les variantes obtenues par transparence d'un échantillon sur le noir OLED sont des traitements de surface, pas de nouvelles couleurs chromatiques.
- Le logo fourni demeure la référence visuelle principale si une différence apparaît entre un échantillon raster et une future source vectorielle officielle.

## 4. Fond sombre OLED

### 4.1. Décision retenue

`platform.dark.canvas = #000000`

Le noir OLED pur est le fond de référence de l'expérience sombre MIRACraft. Les grands espaces de travail, le shell applicatif et les fonds principaux des studios doivent conserver ce noir.

### 4.2. Hiérarchie des surfaces

La profondeur ne doit pas être créée en introduisant une gamme de gris ou de bleus-noirs indépendants. Elle peut être obtenue par :

- des surfaces noires ;
- des bordures discrètes utilisant le reflet clair du logo à faible opacité ;
- des variations de transparence du reflet clair `#ECF0FD` au-dessus du noir ;
- l'espacement, la séparation des zones et la hiérarchie typographique.

Exemples de traitements dérivés, à calibrer visuellement :

```css
:root {
  --mc-oled: #000000;
  --mc-logo-highlight: #ECF0FD;

  --mc-surface-1: rgba(236, 240, 253, 0.035);
  --mc-surface-2: rgba(236, 240, 253, 0.065);
  --mc-surface-3: rgba(236, 240, 253, 0.095);

  --mc-border-subtle: rgba(236, 240, 253, 0.10);
  --mc-border-strong: rgba(236, 240, 253, 0.20);

  --mc-text-primary: #ECF0FD;
  --mc-text-secondary: rgba(236, 240, 253, 0.76);
  --mc-text-muted: rgba(236, 240, 253, 0.56);
}
```

Ces opacités sont des valeurs de travail et doivent être testées sur les écrans réels. Elles ne constituent pas des couleurs chromatiques supplémentaires.

### 4.3. Thème clair

La validation du fond OLED concerne le thème sombre. Elle ne signifie pas que l'utilisateur a déjà demandé la suppression définitive d'un éventuel thème clair.

Le thème clair complet reste **à décider**. En revanche, la variante de bouton claire peut être utilisée dans l'interface sombre lorsque le contexte le justifie. Cette variante de bouton ne doit pas être confondue avec l'existence d'un thème clair global.

## 5. Boutons MIRACraft

### 5.1. Décision retenue

Les boutons MIRACraft utilisent :

- une variante **dark** ou **light** selon le contexte ;
- un gradient conique de marque comme signature sur les boutons ;
- une épaisseur et une finesse réglables ;
- un contraste de texte adapté au fond du bouton.

Le gradient n'est pas remplacé par une couleur unie arbitraire. Les stops proviennent uniquement du logo.

### 5.2. Variantes de surface

| Variante | Fond | Texte | Contour |
|---|---|---|---|
| Dark | `#000000` | `#ECF0FD` | Gradient conique du logo |
| Light | `#ECF0FD` | `#000000` | Gradient conique du logo |
| Dark subtle | Noir / noir translucide | Reflet clair du logo | Gradient conique discret |
| Light subtle | Reflet clair du logo à opacité maîtrisée | Noir | Gradient conique discret |

La variante est choisie selon la hiérarchie, la surface et l'action. Le texte du bouton doit rester lisible dans tous les états.

### 5.3. Étendue d'application

Le gradient conique est un principe du système de boutons, pas uniquement une décoration réservée au bouton principal. Son intensité visuelle peut toutefois varier selon la hiérarchie :

- bouton primaire : contour plus perceptible ;
- bouton secondaire : contour plus fin ;
- bouton compact ou iconique : traitement réduit pour préserver la lisibilité ;
- bouton désactivé : état clairement non interactif, sans laisser croire à une action disponible.

Cette hiérarchie ne doit pas introduire de nouvelle couleur.

### 5.4. États

Chaque bouton documente au minimum :

- default ;
- hover ;
- pressed ;
- focus-visible ;
- disabled ;
- loading ;
- selected lorsque pertinent.

Le gradient de marque ne doit jamais être le seul indicateur de focus, d'erreur, de validation ou de danger. Les états doivent également être compréhensibles par la forme, le texte, l'icône et le comportement.

## 6. Gradient conique — paramètres de précision

Le gradient conique est un artefact de marque paramétrable. Le système doit permettre de contrôler :

| Paramètre | Responsabilité |
|---|---|
| `startAngle` | Angle de départ du gradient. |
| `colorStops` | Échantillons exclusivement issus du logo. |
| `stopPositions` | Positions et distribution des stops. |
| `arcCoverage` | Portion angulaire couverte par le spectre. |
| `ringThickness` | Épaisseur physique du contour. |
| `transitionSmoothness` | Douceur entre les couleurs du logo. |
| `edgePrecision` | Netteté du masque et du contour. |
| `animationMode` | Statique ou animé, selon décision d'expérience. |
| `rotationSpeed` | Vitesse si l'animation est activée. |
| `reducedMotion` | Respect de la préférence de réduction des mouvements. |

Exigences :

- pas de flou externe ni de halo diffus ;
- pas de fuite du gradient à l'intérieur du bouton ;
- contour net à différents niveaux de densité de pixels ;
- pas de scintillement lors des transitions ;
- pas de changement arbitraire de couleur entre les états ;
- respect de `prefers-reduced-motion` ;
- dégradation maîtrisée si le masque conique n'est pas disponible.

Les valeurs de finesse doivent être définies dans les tokens du Platform Design System. Une interface de réglage publique n'est pas automatiquement requise.

## 7. Couleurs et accents des studios

Aucune palette autonome n'est ajoutée pour Graphic, Brand, Product Design ou Animation.

Les studios partagent la signature chromatique du logo MIRACraft. Ils peuvent être distingués par leurs icônes, leurs noms, leurs formes, leurs compositions et leurs métadonnées, sans recevoir arbitrairement quatre couleurs étrangères au logo.

## 8. Couleurs sémantiques et états fonctionnels

Les états success, warning, danger, info et focus doivent être identifiables sans inventer une palette chromatique parallèle.

La spécification fonctionnelle devra tester :

- des icônes et libellés explicites ;
- des motifs ou formes différenciantes ;
- le contraste avec le noir OLED ;
- l'emploi éventuel d'une teinte du logo uniquement si elle reste perceptuellement et fonctionnellement appropriée.

Aucune association définitive « vert = succès », « rouge = danger » ou « jaune = warning » n'est validée dans cette version. Les états ne peuvent pas reposer uniquement sur la couleur.

## 9. Typographie

Les familles typographiques, les graisses et les licences restent à définir. Elles ne doivent pas introduire une couleur supplémentaire.

La typographie devra être testée sur le noir OLED, dans les éditeurs denses, les panneaux, les menus, les commentaires et les petites métadonnées.

## 10. Tokens logiques proposés

```text
miracraft.platform
├── color
│   ├── brand.logo.blue.*
│   ├── brand.logo.cyan.*
│   ├── brand.logo.violet.*
│   ├── brand.logo.magenta.*
│   ├── brand.logo.pink.*
│   ├── brand.logo.orange.*
│   ├── brand.logo.gold.*
│   ├── brand.logo.highlight
│   └── dark.oled
├── surface
│   ├── oled
│   ├── overlay.*
│   └── border.*
├── text
│   ├── primary
│   ├── secondary
│   └── muted
├── gradient
│   ├── conic.stops
│   ├── conic.start-angle
│   ├── conic.thickness
│   ├── conic.arc-coverage
│   └── conic.precision
├── typography
├── spacing
├── radius
├── motion
└── component
    ├── button.dark.*
    ├── button.light.*
    ├── input.*
    ├── panel.*
    └── navigation.*
```

Les groupes de tokens sont une convention logique. Les noms techniques finaux seront définis lors de l'implémentation du système.

## 11. Accessibilité et lisibilité

- Le texte principal clair est basé sur l'échantillon très clair du logo `#ECF0FD` sur le noir OLED.
- Les transparences des textes secondaires doivent être testées et ajustées.
- Les boutons dark/light doivent avoir un contraste mesuré pour chaque état.
- Le contour gradient ne remplace pas le focus clavier.
- Les états ne doivent pas être communiqués uniquement par couleur.
- La réduction des mouvements est obligatoire pour tout gradient animé.
- Les tailles de texte, zoom et cibles tactiles doivent rester utilisables dans les quatre studios.

Aucune conformité WCAG n'est revendiquée avant mesure effective des couples de couleurs et des états.

## 12. Critères de validation visuelle

| ID | Critère vérifiable |
|---|---|
| VIS-001 | Le fond principal sombre est exactement `#000000`. |
| VIS-002 | Aucun accent chromatique MIRACraft n'est ajouté hors des couleurs échantillonnées du logo sans validation. |
| VIS-003 | Les boutons possèdent des variantes dark et light adaptées à leur contexte. |
| VIS-004 | Le gradient conique de marque est utilisé sur les boutons. |
| VIS-005 | L'épaisseur, les stops, l'angle et la précision du gradient sont paramétrables. |
| VIS-006 | Le gradient ne produit aucun halo externe diffus. |
| VIS-007 | Les surfaces secondaires sont créées à partir du noir OLED et de transparences du reflet clair du logo, sans gamme de gris/bleu-noir arbitraire. |
| VIS-008 | Les couleurs des quatre studios ne créent pas de palettes autonomes étrangères au logo. |
| VIS-009 | Le focus clavier est visible indépendamment du gradient. |
| VIS-010 | Les états fonctionnels restent compréhensibles sans s'appuyer uniquement sur la couleur. |
| VIS-011 | Les contrastes sont mesurés sur les écrans et états réels. |
| VIS-012 | Les animations du gradient respectent la réduction des mouvements. |
| VIS-013 | L'éventuel thème clair global n'est pas considéré comme approuvé par la seule existence des boutons light. |

## 13. Décisions retenues et points à valider

### Décisions retenues par l'utilisateur

| ID | Décision | Statut |
|---|---|---|
| VDEC-001 | Utiliser exclusivement les couleurs du logo comme palette chromatique de MIRACraft. | Retenu |
| VDEC-002 | Fond sombre OLED pur `#000000`. | Retenu |
| VDEC-003 | Boutons dark/light selon leur fonction et leur contexte. | Retenu |
| VDEC-004 | Gradient conique du logo sur les boutons. | Retenu |
| VDEC-005 | Finesse et précision du gradient réglables. | Retenu |
| VDEC-006 | Ne pas imposer une couleur indigo ou un accent extérieur au logo. | Retenu |
| VDEC-007 | Ne pas utiliser de halo diffus comme décoration omniprésente. | Retenu |

### À valider ou préciser

- L'ordre définitif des stops du gradient conique.
- L'épaisseur et l'étendue du gradient pour chaque hiérarchie de bouton.
- Le comportement statique ou animé par défaut.
- Les valeurs d'opacité précises des surfaces et textes secondaires dérivés de `#ECF0FD`.
- L'existence d'un thème clair global ; les boutons light ne suffisent pas à l'établir.
- Les familles typographiques, graisses et licences.
- La représentation des états success, warning, danger, info et focus sans couleur étrangère au logo.

## 14. Règle de gouvernance

Le logo fourni est la source chromatique de référence. Toute extraction ultérieure depuis une version vectorielle officielle pourra affiner les valeurs, mais ne doit pas introduire de nouvelles familles de couleurs.

Toute modification de palette nécessite une validation explicite de l'utilisateur. Les anciennes palettes candidates sont retirées et ne doivent plus être utilisées comme référence de conception.

## Garde-fous de réalisation

- La source chromatique de marque est le fichier papillon fourni et les échantillons qui en sont extraits. Aucun accent arbitraire ne doit être ajouté. Le fond de référence sombre reste `#000000`.
- Les valeurs exactes du gradient doivent être extraites et validées sur le fichier source original ; les échantillons visuels de travail ne deviennent pas des tokens approuvés automatiquement.
- Le thème clair global reste non décidé. Les variantes de boutons light ne suffisent pas à approuver un thème clair complet.
