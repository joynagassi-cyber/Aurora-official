# MIRACraft — Feuille de route technique des quatre moteurs v1.7

**Revue documentaire :** 3 décembre 2026
**Statut :** ordre de réalisation proposé ; composants et frameworks créatifs restent soumis aux POC.  
**Backend :** Supabase, décision utilisateur ADR-028.  
**Plateformes :** Web → Capacitor iOS/Android → Electron desktop (ADR-030).

## Principes de livraison

- Construire une tranche verticale complète avant d'étendre un moteur.
- Un moteur doit rester utile manuellement avant d'être piloté par IA.
- Le document natif MIRACraft est la source de vérité ; le renderer est interchangeable.
- Un job lourd ne bloque pas l'éditeur ; il rend un résultat versionné et vérifiable.
- Les décisions de dépendances sont prises à partir de POC, pas de préférences ou de tableaux de fonctionnalités seuls.

## Phase 0 — Supabase et application Web minimale

Créer le projet Web React/TypeScript/Vite candidat ; établir Supabase Auth, PostgreSQL, RLS, Storage, Realtime, Edge Functions et Queues/pgmq ; versionner migrations SQL ; configurer les buckets privés ; déployer un worker externe.

**Sortie :** l'utilisateur crée un projet, sauvegarde un document JSON versionné, importe un fichier, déclenche une miniature, suit le job et rouvre le projet. Le compte non membre ne peut rien lire. Les POC RLS, key exposure, TUS et idempotence passent.

## Phase 1 — GraphicDocument indépendant du renderer

Définir schéma versionné, pages/artboards, groupes/calques, shapes, paths, textes, images, références d'assets, masques, pile d'effets, unités et profil couleur. Ajouter serialization, migration et fixtures.

**Sortie :** save/close/reopen ne perd ni ordre, ni géométrie, ni références d'assets.

## Phase 2 — POC renderer et interaction Graphic

Comparer CanvasKit/Skia à Fabric.js sur les mêmes fixtures ; tester Paper.js pour les paths booléens ; mesurer gestion mémoire WASM/GPU. PixiJS ne fait pas partie de ce comparatif Graphic, il est évalué pour Animation.

**Sortie :** ADR-029 accepté après preuve de rendu, sélection, édition, import/export, mémoire et performance sur appareils définis.

## Phase 3 — Graphic vectoriel, typographie et documents

Construire outils de sélection, déplacement, transformation, alignement, guides, snapping, groupes, paths, texte et styles. Ajouter les modèles documentaires : flyer, poster, carte, CV, brochure, carrousel social et document multipage. Construire `SlideDeckDocument` séparé pour présentations et tester PPTX export.

**Sortie :** chaque type prioritaire reste éditable après fermeture/réouverture et passe ses profils d'export.

## Phase 4 — Graphic photo non destructif

Conserver l'original, générer proxy/tiles, construire masks et pile d'effets, réglages colorimétriques, blending, textures, détourage via adaptateur et correction manuelle. Les jobs lourds libvips/Sharp sont dans un worker.

**Sortie :** la source est intacte ; preview et export rejouent la même recette ; qualité du masque est mesurée.

## Phase 5 — Brand sur Graphic

Créer Brand Brief, sources, hypothèses, directions, logo master/variants, palettes, typographies, guidelines et BrandRelease. Réutiliser Graphic pour la création vectorielle et Asset Management pour versions/dépendances.

**Sortie :** une release de marque est réutilisée dans un flyer et un écran Product Design ; une nouvelle release révèle les dépendances sans les modifier automatiquement.

## Phase 6 — Animation Motion Design et promotion

Construire modèle projet/scène/plan, timeline, timebase rationnelle, tracks, clips, texte, formes, images, keyframes, transitions, audio, caméra simple et preview PixiJS. FFmpeg worker pour rendu/encodage de référence ; évaluer WebCodecs + Mediabunny en option.

**Sortie :** produire un logo motion et une vidéo promo courte éditables, reproductibles depuis une révision épinglée.

## Phase 7 — Animation narrative et manga/cartoon

Étendre épisodes, séquences, scènes, plans, storyboards, animatics, personnages, pivots, rigs, squelettes, poses, expressions, morphing, lip-sync, FX procéduraux et compositing. Chaque capacité avancée a son propre POC.

**Sortie :** plusieurs plans réutilisent un même personnage et ses assets sans aplatir le projet en vidéo finale.

## Phase 8 — Product Definition

Brief, sources, recherches, observations, hypothèses, exigences, critères d'acceptation, use cases, architecture de l'information, décisions et liens de traçabilité. Les résultats IA ne sont pas qualifiés de recherche utilisateur réelle sans preuve externe.

**Sortie :** exigences reliées aux cas d'utilisation et aux flows, avec sources identifiables.

## Phase 9 — Product UX/UI et prototypes

Diagrammes/user flows via React Flow ; wireframes, écrans, composants, variantes et prototypage DOM/CSS natif ou Penpot intégré après POC. Vérifier responsive, clavier, accessibilité, liens et états d'interaction.

**Sortie :** un brief est traçable jusqu'à prototype navigable et package de handoff.

## Phase 10 — Plateformes secondaires

Après la maturité Web : Capacitor iOS/Android et plugins Swift/Kotlin si besoin natif démontré. Electron desktop ensuite ; pas de Capacitor desktop. Electron doit utiliser context isolation, sandbox, Node integration désactivée, CSP stricte et IPC validé.

## Garde-fous

- Aucun objectif 60 FPS sans appareils, scènes et mesures établis.
- Aucun engagement de parité Photoshop/Illustrator avant profils de capacité et tests de régression.
- Aucun rendu lourd dans Edge Functions.
- Pas d'empilement automatique de plusieurs bibliothèques canvas.
- Les licences des packages, fonts, modèles, codecs et binaires sont vérifiées séparément.
