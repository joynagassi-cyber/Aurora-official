# MIRACraft — Animation Studio & Engine

**Version :** 0.1  
**Document :** `09-animation-engine.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de studio et moteur créatif
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Spécification de domaine — Animation Studio & Animation Engine

### 1.1. Mission

Créer des animations éditables à partir de scènes structurées, d'éléments graphiques, de personnages, de mouvements et de temporalités maîtrisées.

### 1.2. Périmètre fonctionnel à spécifier

- projets, séquences et scènes ;
- import d'illustrations et d'éléments graphiques ;
- hiérarchie des objets et des calques ;
- personnages et éléments articulés ;
- rigging et contrôleurs ;
- timeline, pistes et images clés ;
- interpolation et courbes de mouvement ;
- animation d'objets, de formes et de personnages ;
- expressions et déformations selon les besoins ;
- effets et compositing ;
- audio et synchronisation ;
- aperçu, rendu et export.

### 1.3. Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Project & Sequence Model | Projets, séquences, scènes et durée |
| Scene Graph | Objets, relations hiérarchiques et transformations |
| Layer System | Organisation, visibilité et profondeur |
| Character Model | Structure des personnages et éléments articulés |
| Rigging Engine | Squelettes, contrôleurs et contraintes |
| Timeline Engine | Temps, pistes, clips et navigation temporelle |
| Keyframe System | Images clés et propriétés animables |
| Motion & Interpolation | Interpolation, courbes et comportement du mouvement |
| Effects & Compositing | Effets, couches et assemblage visuel |
| Audio Synchronization | Pistes audio, repères et synchronisation |
| Preview & Render | Lecture interactive, rendu et export |

### 1.4. Modèle natif — principes

L'animation doit conserver les objets, leur hiérarchie, les rigs, les contrôleurs, les pistes, les images clés et les paramètres de mouvement. Une vidéo rendue est un résultat d'export, pas le document source.

L'Animation Engine doit pouvoir consommer des ressources graphiques réutilisables sans supposer que chaque ressource importée possède déjà un rig ou une structure animable.

**À décider :** animation vectorielle ou raster ou hybride, approche de rigging, gestion des déformations, limites de temps réel, formats d'échange, audio et codecs de rendu.


### 1.5. Export Profiles & Render Artifacts

L'Animation Engine déclare les profils de rendu et d'export qu'il supporte réellement : aperçus, rendus temporels, séquences, médias et packages de scène selon ses capacités. Les profils exposent les paramètres applicables (durée, cadence, résolution, synchronisation, audio, codecs), contraintes et pertes de structure. Les rendus lourds passent par le Background Execution Runtime. Le moteur reste responsable de la cohérence temporelle et sémantique de l'export ; Publishing & Delivery enregistre les artifacts et contrôle leur distribution. Les formats et codecs concrets restent à décider. Voir les spécifications 20 à 22.


### 1.6. Quality Validation Adapter — Animation

L'Animation Engine expose les contrôles de scène, références de ressources, intégrité des rigs, pistes, images clés, plages temporelles, cadence, synchronisation audio mesurable et intégrité des rendus. Les heuristiques de flicker ou de fluidité sont signalées comme telles. L'expressivité, le timing narratif et la qualité artistique restent soumis à la revue humaine. Voir `25-studio-quality-profiles-conformance.md`.

## 2. Modèle natif Animation — proposition détaillée

Le document natif est une structure temporelle et spatiale : `AnimationProject`, `Sequence`, `Scene`, `SceneGraph`, `Layer`, `Character`, `Rig`, `Bone`, `Control`, `Pose`, `Timeline`, `Track`, `Keyframe`, `Interpolation`, `Camera`, `AudioTrack`, `Effect`, `RenderProfile`, `RenderJobRef` et `AssetDependency`.

Le moteur déclare timebase (fps rationnels ou unité choisie), durée, résolution, espace colorimétrique, ordre de calques et règles de synchronisation. Les timestamps ne doivent pas dépendre du framerate de l'écran.

## 3. Scene Graph & Character System

Les scènes contiennent objets et groupes avec transform parent/enfant, visibilités, propriétés animables et dépendances. Character System distingue source art, structure de personnage, rig, contrôles, poses et instances de scène. Le rig ne doit pas détruire l'illustration source.

## 4. Rigging et motion

Définir types de rig (cut-out, skeletal ou autres à valider), hiérarchie, contraintes, contrôleurs, limites, skin/deformation et mapping des parties. Les opérations de rig sont versionnées et vérifiées. Toute conversion depuis Graphic déclare les éléments non riggables ou aplatis.

## 5. Timeline & Keyframes

Les tracks possèdent cible, propriété, interpolation, keyframes et unités. Les opérations de déplacement temporel doivent définir ripple/insert/overwrite behavior. Les keyframes ont un ID stable et peuvent être ancrées pour commentaires/review. Les collisions sont résolues par cible/propriété/plage temporelle.

## 6. Preview et Render

Preview interactif peut utiliser un quality tier réduit ; rendu final possède un profil déclaré, paramètres/version moteur, dépendances épinglées, rapport et artifact. Le preview ne doit pas être présenté comme preuve de qualité du rendu final.

## 7. Audio & Synchronization

Les clips/audio tracks ont media refs, offsets, trim, gain et unités. Lip-sync/transcription sont des capacités optionnelles, avec provenance et contrôle utilisateur. Les traitements audio nécessitent permissions/licences explicites et pipeline média contrôlé.

## 8. Collaboration Adapter — Animation

Déclarer scene/layer/track/keyframe IDs et ancres temporelles. Les conflits sur pistes distinctes peuvent être fusionnés ; modifications sur même propriété/intervalle suivent des règles du moteur. Presence peut signaler playhead et sélection sans les enregistrer comme opérations.

## 9. Capabilities candidates

`animation.sequence.create`, `animation.scene.create`, `animation.layer.add`, `animation.character.import`, `animation.rig.create`, `animation.pose.create`, `animation.keyframe.add`, `animation.track.move`, `animation.interpolation.set`, `animation.audio.sync`, `animation.preview.render`, `animation.final.render`, `animation.validate`, `animation.export`.

## 10. Critères moteur supplémentaires

- `ANI-001` Le document se rouvre avec scène, tracks et keyframes éditables.
- `ANI-002` Le timebase est explicite et stable.
- `ANI-003` Les IDs de scènes, pistes et keyframes sont stables.
- `ANI-004` Le déplacement temporel respecte une sémantique déclarée.
- `ANI-005` Le rig conserve le lien avec l'art source.
- `ANI-006` Les imports inter-studios indiquent les pertes de structure.
- `ANI-007` Preview et render final sont distingués.
- `ANI-008` Un job de rendu référence toutes ses dépendances épinglées.
- `ANI-009` Les commentaires peuvent cibler scène et intervalle temporel.
- `ANI-010` Undo collaboratif ne supprime pas les keyframes d'un autre auteur.

## 11. Décisions spécifiques ouvertes

Technique d'animation 2D, rigging, déformation, lip-sync, audio, courbes/interpolation, rendu serveur/client, performance longue séquence, import formats tiers et stratégie de collaboration sur timeline.

## Garde-fous de portée

- Valider la technique d'animation cible avant de figer les modèles : animation par images clés, animation cut-out/rig, ou combinaison bornée. Ces approches ne sont pas interchangeables.
- Le MVP doit choisir un type de scène et un pipeline de rendu représentatifs. Rigging avancé, déformation, lip-sync, simulation physique, compositing complexe et synchronisation audio complète sont des lots séparés à justifier.
- Les contraintes de fréquence d'images, durée, taille de scène et export doivent être mesurées sur un prototype.

## Architecture technique complémentaire

Voir `54-animation-engine-technical-design.md`. La cible couvre motion design, vidéo promotionnelle et pipeline de film organisé en épisodes/scènes/plans. La première implémentation commence par une tranche motion design mesurable ; voir ADR-025.
