# MIRACraft — Plan des preuves techniques v1.7

**Revue documentaire :** 3 décembre 2026
**Statut :** à exécuter avant acceptation des ADR de moteur et avant les premières données privées de production.  
**Principe :** chaque POC doit être reproductible, comparer des alternatives utiles et laisser une décision possible de rejet.

## Règle de preuve

Conserver commit, versions exactes, OS/navigateur/appareil, fixtures, scripts, sorties brutes, mesures p50/p95, erreurs, captures non sensibles, coûts, licences SPDX, dépendances transitives, limites et décision. Définir les appareils et seuils acceptables avant d'exécuter les mesures. Une démo ne constitue pas un benchmark.

## POC-01 — Supabase backend vertical slice

**Question :** Supabase couvre-t-il le backend commun et ses frontières de sécurité pour les volumes de départ ?

**Parcours :** Auth → créer user/org/workspace/project → document Graphic JSON versionné dans PostgreSQL → upload d'un asset dans Storage → créer Job + message Queues → worker conteneurisé traite miniature avec libvips/Sharp → écrire artifact/état → Broadcast privé → rouvrir le document.

**Tests négatifs obligatoires :** utilisateur anonyme, non-membre, membre d'une autre organisation, invité en lecture seule, membre révoqué avec JWT encore valide, rôle insuffisant, tentative de changer owner_id, accès Storage hors bucket, accès channel Broadcast non autorisé, fonction SECURITY DEFINER mal configurée, vue exposée, upsert sans SELECT/UPDATE, job non acquitté, URL signée expirée ou déjà en cache.

**Tests Edge Functions obligatoires :** une fonction `auth: 'user'` via `@supabase/server` refuse l'appel sans JWT utilisateur et n'accède qu'aux lignes RLS autorisées ; une fonction machine `auth: 'secret'` est isolée, la clé secret n'est jamais intégrée dans les bundles ; le project key est transmis via `apikey` et n'est pas interprété comme un JWT dans `Authorization`. Toute configuration `verify_jwt = false` doit être couplée au wrapper/contrôle d'accès du handler.

**Mesures :** latence auth/CRUD, RLS p50/p95, latence Edge Function et durée CPU, débit job, temps worker, taille/temps upload TUS, coût de stockage/egress/Realtime/compute, temps de restauration, redelivery et déduplication.

**Sortie :** RLS tests passent, aucun secret dans les bundles, jobs idempotents, migration locale/staging reproductible. Si Realtime ne tient pas l'édition concurrente, limiter Realtime à transport d'événements et évaluer un sync-server dédié.

## POC-02 — Comparer le renderer Graphic

**Candidats :** CanvasKit/Skia + interactions minimales MIRACraft ; Fabric.js pour l'éditeur objet ; Paper.js seulement pour la géométrie ; ne pas comparer PixiJS comme candidat équivalent de photo/vector editor.

**Fixtures identiques :** logo complexe avec chemins composés, flyer avec texte/photo, document multipage, SVG importé, masques, blending et quelques filtres.

**Tests :** sélection/hit testing, déplacement, resize/rotation, édition de points Bézier, union/intersection/subtraction, texte, chargement fontes, raster/vector combinés, save/reopen, undo/redo, export SVG/PNG/PDF, round-trip import SVG, memory lifecycle WASM/GPU.

**Mesures :** frame-time p50/p95, input-to-render latency, memory CPU/WASM/GPU, temps de chargement, taille du bundle initial et lazy-loaded, export, fuite mémoire session longue. POC doit prouver le binding PathOps et Runtime Effects SkSL du package CanvasKit exact ou les écarter.

## POC-03 — Photo pipeline non destructif

**Parcours :** importer un original → vérifier fichier et checksum → proxy + tuiles → masque vectoriel → réglages/filtres → blending → texture → détourage automatique → correction manuelle → sauvegarder la recette → fermer/réouvrir → exporter depuis source haute résolution.

**Comparer :** renderer GPU pour prévisualisation ; libvips pour tâches serveur ; au moins un adaptateur de segmentation (local ou distant). Tester les mêmes photos sur cheveux, transparences, objets fins, arrière-plans complexes et faible lumière.

**Mesures :** qualité masque (jeu d'évaluation annoté et métrique choisie avant test), temps, RAM/VRAM, taille proxy, écart preview/export, gestion profils couleurs, droits/licence du code et des poids. ML Kit Android reste une option bêta, pas une dépendance obligatoire.

## POC-04 — Animation motion design

**Parcours :** logo motion 5–10 s, vidéo promotionnelle 20–30 s, texte, formes, images, transitions, caméra simple, multi-pistes audio, keyframes et export vidéo.

**Comparer :** preview PixiJS/WebGL2 ; export FFmpeg worker ; WebCodecs + Mediabunny en option locale seulement.

**Mesures :** temps frame, stabilité timeline, frame rate exact, synchronisation audio, codec/container réellement lisible, taille, mémoire, reprise job, annulation, reproductibilité et licence du build FFmpeg.

**Hors portée de ce POC :** preuve complète d'un film manga, rigging avancé, mesh warp, lip-sync et FX complexes. Ces fonctions disposent d'étapes distinctes après le motion design.

## POC-05 — Brand réutilise Graphic

Créer un brief, distinguer source/observation/hypothèse, développer plusieurs directions, construire un logo vectoriel dans Graphic, variantes, palettes et BrandRelease. Utiliser les mêmes assets dans un flyer et un écran Product Design. Modifier la release et vérifier le graphe de dépendances, sans mise à jour silencieuse.

## POC-06 — Product Design : définition → prototype

À partir d'un brief, produire exigences, use cases, diagrammes, user flow, wireframe, écran UI responsive et prototype navigable.

Comparer : Penpot intégré en tant qu'application complète avec SSO/permissions/assets/versioning/handoff ; modèle UI natif DOM/CSS de MIRACraft. React Flow n'est évalué que pour les graphes et user flows. Mesurer effort d'intégration, accessibilité, performance, continuité exigences→écrans et portabilité des documents.

## POC-07 — Plateformes

1. Web : navigateur de bureau et mobile en tant que première cible.
2. Capacitor : seulement ensuite pour iOS et Android ; tester vraies WebViews, mémoire, GPU, fichiers, permissions, uploads, background/foreground et plugins natifs.
3. Electron : plus tard ; vérifier isolation de contexte, Node Integration désactivée, sandbox, validation IPC sender, CSP, update et stockage local.

## Portes de décision

Un ADR n'est accepté que si le POC démontre le besoin, l'adéquation fonctionnelle, les performances sur appareils cibles, l'accessibilité, la sécurité, la licence exacte et les coûts d'exploitation. Si une solution passe le test avec moins de dépendances ou de maintenance, préférer la solution la plus simple.
