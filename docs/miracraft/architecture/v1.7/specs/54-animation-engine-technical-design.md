# MIRACraft — Architecture technique de l'Animation Engine

**Document :** `54-animation-engine-technical-design.md`  
**Statut :** Architecture cible phasée ; renderer, timeline et outils soumis aux POC  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification technique de moteur créatif  
**Parent canonique :** `09-animation-engine.md`  
**Décisions liées :** ADR-025, ADR-028, ADR-030

## 1. Mission

Construire progressivement un mini-studio d'animation capable de créer :

- animations de logo et motion design ;
- vidéos promotionnelles et contenus pour réseaux sociaux ;
- scènes animées 2D manga/cartoon ;
- personnages articulés, poses, expressions et lip-sync ;
- épisodes, séquences, scènes et plans d'un film d'animation ;
- effets visuels, caméra, audio, compositing et rendu final.

L'ambition finale est un environnement de production structuré. Le premier lot utilisable commence par les animations de logo et vidéos courtes, mais le modèle de projet ne doit pas empêcher d'organiser une série ou un film complet.

## 2. Structure native de production

Un projet Animation peut suivre cette hiérarchie :

```text
AnimationProject
├── Production (Film | Series | MotionDesign)
├── Season? 
│   └── Episode?
│       └── Sequence
│           └── Scene
│               └── Shot
│                   ├── SceneGraph
│                   ├── Camera
│                   ├── Timeline
│                   ├── Tracks
│                   └── Audio
├── CharacterLibrary
├── AssetReferences
└── RenderProfiles
```

Season/Episode sont facultatifs pour un logo motion ou une courte vidéo. Le modèle conserve une relation claire entre projet, séquences, scènes et plans.

## 3. Ne pas fusionner les modèles Graphic et Animation

Graphic fournit des ressources et documents spatiaux : paths, formes, textes, images, groupes et calques. Animation référence des IDs/version d'objets graphiques et leur applique un contexte de temps, de pose ou de déformation.

Animation possède ses structures propres : `AnimationScene`, `Shot`, `Rig`, `Bone`, `Control`, `Pose`, `Timeline`, `Track`, `Keyframe`, `Camera`, `AudioClip`, `Effect` et `CompositeLayer`.

Un personnage conçu dans Graphic n'est pas automatiquement articulé. Le transfert vers Animation passe par une étape d'import/adaptation où l'utilisateur ou l'agent définit les parties, pivots, hiérarchie et contrôles nécessaires.

## 4. Sous-systèmes du moteur

| Sous-système | Responsabilité |
|---|---|
| Production Manager | Films, séries, épisodes, séquences, scènes et plans |
| Scene Graph | Objets et transformations spatiales de la scène animée |
| Character System | Personnages, parties, expressions et bibliothèques |
| Rigging | Os, pivots, contrôleurs et hiérarchie articulée |
| Deformation | Mesh warp et déformations locales, selon capacités POC |
| Timeline | Pistes, clips, durée, timebase et frame rate |
| Keyframe/Interpolation | Valeurs clés, courbes d'interpolation et easing |
| Camera | Plans, cadrage et mouvements de caméra |
| FX | Particules, lignes de vitesse, trames, impacts et effets procéduraux |
| Compositing | Ordre des couches, masques, blending et passes de rendu |
| Audio | Import, pistes, synchronisation et prévisualisation |
| Render/Export | Preview, rendu image par image, encodage et muxing |

Le modèle de film et la timeline sont des objets natifs MIRACraft. Un outil externe peut exécuter une partie du travail, mais ne doit pas devenir la source de vérité du projet sans décision spécifique.

## 5. Rendu et composants open source

### 5.1 PixiJS comme candidat de preview

PixiJS est un renderer 2D GPU candidat pour afficher les scènes, sprites, textures, transformations, filtres et particules. La documentation v8 recommande WebGL/WebGL2 comme renderer stable de production et indique WebGPU comme expérimental. PixiJS ne fournit pas à lui seul une timeline de production, un système de rig complet, le modèle de film ou l'éditeur visuel.

### 5.2 Graphic Engine comme source des assets

Les illustrations, personnages, arrière-plans et éléments vectoriels peuvent être créés ou nettoyés dans Graphic. Animation les référence par ID/version et les adapte à son propre scene graph. Les conversions doivent déclarer les structures perdues.

### 5.3 Outils d'interchange

OpenTimelineIO peut être évalué pour échanger des informations de montage avec d'autres outils. Il n'est pas le document natif Animation et ne couvre pas à lui seul le rigging, les FX, les formes, les contraintes ou les modèles de personnages.

Motion Canvas peut servir de laboratoire pour des animations vectorielles générées par code et des templates promotionnels ; il ne remplace pas un éditeur visuel général.

OpenToonz est une référence et une possible voie d'interopérabilité pour l'animation dessinée, mais c'est une application native, pas un package React à intégrer dans la WebView.

## 5.4 Choix du renderer et du pipeline de production

PixiJS v8 est le candidat de preview temps réel pour sprites, scènes 2D, filtres et particules. Le POC vise WebGL/WebGL2 pour le chemin stable documenté ; WebGPU reste optionnel et n'est pas requis pour la première livraison. Le moteur de données, le rig, la timeline, la caméra et les FX restent du code MIRACraft.

Le renderer de preview n'est pas le moteur de production. Les rendus reproductibles utilisent un `RenderJob` qui épingle la révision, les versions d'assets, le timebase, le profil, les polices et les versions des outils. Le traitement et l'encodage sont effectués par un worker externe, avec FFmpeg comme candidat de référence.

WebCodecs peut accélérer certains exports locaux lorsque le navigateur expose un codec adapté ; il ne produit pas seul le conteneur MP4/WebM. Un muxer tel que Mediabunny est nécessaire et sa licence MPL-2.0 doit être prise en compte. L'export local ne doit jamais devenir l'unique voie de sortie.

Le pipeline FX conserve les paramètres typés et leur version. Les effets procéduraux (trames, lignes de vitesse, particules, impacts, grain, cel shading) doivent rester éditables et être évalués en preview et en rendu final. Les effets qui ne disposent pas d'un rendu export déterministe ne sont pas déclarés prêts à produire.

## 6. Pipeline temporel et exécution

- Le temps est stocké avec une timebase explicite, un frame rate rationnel et une unité définie.
- Les keyframes sont associées à des propriétés typées et à un objet cible stable.
- Les interpolations sont versionnées et reproductibles.
- Les prévisualisations utilisent des proxies lorsque nécessaire.
- Les `RenderJob` épinglent révision source, assets/version, profil, frame rate, renderer et versions des outils.
- Les jobs longs sont asynchrones via Supabase Queues et workers séparés.
- L'annulation, la reprise et les retries produisent des états explicites ; un job rejoué ne duplique pas les artifacts.

## 7. FX manga/cartoon et déformation

Les FX procéduraux prioritaires à étudier comprennent screentones, grain, cel shading, speed lines, particules, impacts, onomatopées, ombres et motion blur. Les paramètres sont des données éditables, pas des images aplaties lorsque le rendu peut être reconstruit.

Le rigging doit distinguer :

- pivot et transformations hiérarchiques simples ;
- skeleton/bones et contrôleurs ;
- mesh deformation/warp ;
- morph targets pour expressions et bouche ;
- lip-sync assisté à partir d'un audio ou d'un texte, avec correction humaine.

Le premier POC doit commencer par la hiérarchie de transformations et quelques keyframes. Mesh warp et morphing facial avancés sont des lots séparés, car ils demandent des outils de manipulation, des algorithmes et des tests spécifiques.

## 8. Export vidéo

FFmpeg dans un worker conteneurisé est le chemin de rendu/encodage serveur à évaluer. Les builds et codecs réellement utilisés doivent être contrôlés : FFmpeg est LGPL par défaut dans sa configuration habituelle, mais des composants/options GPL peuvent changer la licence du build.

WebCodecs fournit des primitives d'encodage/décodage de frames et chunks, mais ne construit pas seul un conteneur MP4/WebM. Un muxer, tel que Mediabunny, doit être ajouté et les codecs réels vérifiés pour chaque navigateur/appareil. L'export local est une optimisation facultative après POC, pas le seul chemin de livraison.

## 9. Intégration Supabase et plateformes

Supabase PostgreSQL conserve projets, documents, révisions, références d'assets, jobs et métadonnées de rendu. Supabase Storage conserve médias sources et rendus. Une Edge Function autorisée crée un job et retourne rapidement son ID ; le worker FFmpeg/rendering effectue le travail puis enregistre l'artifact et le statut. Realtime diffuse uniquement des événements d'avancement et de révision aux membres autorisés.

Le Web est la première plateforme ; Capacitor iOS/Android vient ensuite. Electron est différé pour desktop. La disponibilité GPU, les codecs, la mémoire et les API locales sont détectées à l'exécution.

## 10. Phasage fonctionnel

1. Motion design : logo, formes, texte, images, transitions, keyframes et audio simple.
2. Vidéo promotionnelle : scènes/plans, caméra simple, timeline multi-pistes et export contrôlé.
3. Storyboard/animatic : épisodes, séquences, scènes, plans, références et durée.
4. Character animation : parties, pivots, rig et contrôleurs simples.
5. Advanced 2D : mesh warp, morphing, expressions, FX procéduraux et synchronisation labiale.
6. Film/series pipeline : gestion de production, réutilisation de personnages, rendu par lots, audio et compositing avancé.

## 11. Commandes sémantiques destinées aux agents

Exemples :

- `animation.project.create`
- `animation.sequence.add`
- `animation.scene.add`
- `animation.shot.add`
- `animation.asset.import_graphic_reference`
- `animation.character.rig.prepare`
- `animation.timeline.track.add`
- `animation.keyframe.set`
- `animation.camera.move`
- `animation.fx.apply_preset`
- `animation.render.request`

Les agents manipulent une intention et des paramètres de haut niveau ; le moteur vérifie les cibles, les timecodes, les dépendances et les limites du projet.

## 12. Critères techniques

- `ANIT-001` Un projet peut contenir série, saison, épisode, séquence, scène et plan, ou un motion design simple.
- `ANIT-002` Les temps et framerates sont stockés dans une timebase explicite.
- `ANIT-003` Le preview ne remplace pas le rendu final.
- `ANIT-004` Timeline et keyframes restent éditables après réouverture.
- `ANIT-005` Une source importée de Graphic conserve ses références et déclare les pertes de structure.
- `ANIT-006` Un RenderJob épingle révision, dépendances, profils et versions des outils.
- `ANIT-007` Le rendu long ne bloque pas l'éditeur.
- `ANIT-008` L'annulation et les retries ont un état réel et idempotent.
- `ANIT-009` Le rendu audio/vidéo est vérifié par mesure, y compris synchronisation.
- `ANIT-010` Les capacités de rigging et de dessin sont activées seulement quand leur modèle natif et tests sont présents.
- `ANIT-011` WebCodecs est utilisé uniquement si le navigateur expose un encodeur compatible et un muxer validé.
- `ANIT-012` Le build FFmpeg embarqué/exécuté est associé à une configuration et une revue de licence conservées.

## 13. Références

- PixiJS renderers : https://pixijs.com/8.x/guides/components/renderers
- FFmpeg licensing : https://ffmpeg.org/legal.html
- WebCodecs processing concepts : https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Video_processing_concepts
- Mediabunny formats/codecs : https://mediabunny.dev/guide/supported-formats-and-codecs
- OpenTimelineIO : https://github.com/AcademySoftwareFoundation/OpenTimelineIO
- Motion Canvas : https://motioncanvas.io/
- OpenToonz : https://opentoonz.github.io/e/

---

**Limite :** le premier lot ne prétend pas produire un long métrage complet. Le modèle et les contrats préparent cette ambition ; chaque capacité avancée exige son propre POC.
