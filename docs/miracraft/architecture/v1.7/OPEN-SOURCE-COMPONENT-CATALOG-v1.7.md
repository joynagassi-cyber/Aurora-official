# MIRACraft — Catalogue des briques techniques et open source v1.7

**Revue des sources :** 3 décembre 2026  
**Revue documentaire :** 3 décembre 2026
**Statut :** composants candidats ou services retenus ; aucune intégration n'est présumée faite. Les licences doivent être revérifiées sur le tag, package et binaire verrouillés.

## 1. Plateforme backend retenue

| Composant | Nature | Rôle | Statut / limites |
|---|---|---|---|
| Supabase Auth | Service managé | Identité, sessions, OAuth | Retenu par l'utilisateur ; les rôles métier MIRACraft restent dans ses tables. |
| Supabase PostgreSQL | Service managé basé sur PostgreSQL | Données relationnelles, transactions, migrations | Retenu ; le schéma et RLS doivent être sous migrations SQL. |
| Supabase RLS | PostgreSQL | Autorisation ligne par ligne | Obligatoire sur les tables exposées ; GRANT Data API distincts. |
| Supabase Storage | Service managé | Originaux, assets, previews, artifacts | Retenu ; versioning Storage Public Alpha complémentaire, pas source métier. |
| Supabase Realtime | Service managé | Broadcast/Presence | Retenu comme premier transport ; ne remplace pas le stockage durable ou une vraie solution de sync collaborative. |
| Supabase Edge Functions | Runtime géré | Webhooks, actions courtes, création de jobs | Retenu ; utiliser `@supabase/server` (`auth: 'user'` ou `auth: 'secret'`) avec les nouvelles clés ; pas de libvips/Sharp, FFmpeg ou rendu GPU lourd. |
| Supabase Queues / pgmq | Extension PostgreSQL et service | Files durables de messages | Retenu pour le dispatch initial ; consumers idempotents obligatoires. |
| Supabase CLI | Outil | Local, migrations, validation config | Retenu ; version à épingler. CLI 3.4.0+ initialise `config.jsonc`, TOML reste pris en charge. |

Supabase hébergé est un service managé s'appuyant sur des composants open source ; il ne faut pas décrire toute l'offre managée comme une bibliothèque installée dans MIRACraft.

## 2. Frontend et clients

| Brique | Licence de référence | Rôle | Statut |
|---|---|---|---|
| React | MIT | Shell, navigation et surfaces des studios | Base proposée ; POC frontend nécessaire. |
| TypeScript | Apache-2.0 | Types et contrats clients | Base proposée. |
| Vite | MIT | Build et développement Web | Base proposée. |
| `@supabase/supabase-js` | MIT | Client Supabase | Client proposé ; version exacte à épingler. |
| Capacitor | MIT | Enveloppe native mobile iOS/Android | Différé après Web. |
| Electron | MIT | Client desktop | Différé ; appliquer les recommandations de sécurité Electron. |

## 3. Graphic — composition, vectoriel et photo

| Brique | Licence | Rôle limité | Limites et décision |
|---|---|---|---|
| Skia / CanvasKit | BSD-3-Clause (Skia) ; vérifier les fichiers distribués | Renderer 2D WASM, paths, texte, images, paints et surface WebGL | Candidat de rendu, pas éditeur. CanvasKit WebGL est le chemin POC ; WebGPU n'est pas supposé. Gestion explicite de la mémoire WASM. |
| Paper.js | MIT | Paths Bézier et opérations booléennes | Candidat géométrie. Le document MIRACraft reste indépendant du modèle Paper.js. |
| Fabric.js | MIT | Manipulation d'objets et couche d'interaction canvas | Alternative à comparer ; ne pas empiler par défaut avec CanvasKit. |
| PixiJS v8 | MIT | Renderer de scènes 2D et preview Animation | WebGL/WebGL2 recommandé/stable pour la production ; WebGPU est expérimental selon la documentation v8. Pas un éditeur vectoriel/photo complet. |
| libvips | LGPL-2.1-or-later | Redimensionnement, conversion, thumbnails, tuiles et traitements batch | Worker conteneurisé externe. Pas Supabase Edge Functions. |
| Sharp | Apache-2.0 pour Sharp ; dépendance native libvips à auditer | API Node d'accès à libvips | Worker Node externe ; vérifier artefacts natifs et licences transitives. |
| HarfBuzz | MIT avec notices spécifiques possibles | Shaping typographique avancé | Ajouter seulement si la mesure révèle une lacune du shaping navigateur/Skia. |
| VTracer | MIT | Vectorisation raster vers SVG | Point de départ assisté ; nettoyer les chemins. Pas une garantie de logo professionnel. |
| PptxGenJS | MIT | Génération PPTX depuis un SlideDeckDocument | Exporteur, pas éditeur de présentation. |

### Règles Graphic

- `GraphicDocument` est le modèle natif source de vérité ; aucun modèle de renderer ne le remplace.
- CanvasKit/Skia fournit le dessin ; MIRACraft construit l'éditeur, hit testing, outils, historique, sélection et opérations.
- Skia C++ PathOps ne prouve pas que ces fonctions sont exposées dans CanvasKit JS ; le binding ciblé doit être testé.
- Paper.js est une alternative ciblée pour la géométrie si la conversion native est exacte.
- libvips/Sharp opère dans un worker ; les filtres interactifs non destructifs restent dans le pipeline du moteur.

## 4. Brand

| Composant | Rôle | Position |
|---|---|---|
| Graphic Engine MIRACraft | Dessiner, éditer et exporter les logos et applications | Réutilisé ; aucun renderer Brand séparé. |
| Brand Model MIRACraft | Brief, stratégies, directions, logo variants, règles, releases | À construire. |
| Asset & Design System | Polices, palettes, tokens, assets et versions | Réutiliser les domaines transversaux. |

## 5. Animation et vidéo

| Brique | Licence | Rôle | Limites et décision |
|---|---|---|---|
| PixiJS v8 | MIT | Preview et scènes 2D GPU | WebGL/WebGL2 production ; WebGPU expérimental. Timeline, rig et modèle film restent MIRACraft. |
| FFmpeg | LGPL-2.1-or-later par défaut ; composants/options GPL possibles | Encodage, transcodage, muxing, audio et rendu vidéo | Worker conteneurisé ; auditer flags, codecs, binaries et obligations. Ne pas supposer qu'un build tiers est LGPL. |
| WebCodecs | API de navigateur, pas un package OSS | Encode/decode frames/chunks dans le navigateur | Ne fournit pas le muxing MP4/WebM ; codecs différents selon navigateur/appareil. |
| Mediabunny | MPL-2.0 | Lecture/écriture, mux/demux et conteneurs en JavaScript | **Licence corrigée : MPL-2.0, pas MIT.** Vérifier compatibilité codecs et bundle exact. |
| OpenTimelineIO | Apache-2.0 | Échange d'informations de timeline et montage | Format/API d'interchange ; pas document natif de production ni renderer. |
| Motion Canvas | MIT | Animations vectorielles code-first et templates | Outil spécialisé ; ne remplace pas le studio visuel animé. |
| OpenToonz | Modified BSD, composants tiers à examiner | Référence d'animation 2D et pipeline traditionnel | Application native autonome, pas package React. Étudier l'interopérabilité avant intégration. |
| ML Kit Subject Segmentation Android | SDK propriétaire Google Play services ; conditions de service distinctes | Détourage de sujet Android | Beta, sans SLA ni politique de compatibilité ; unbundled, dépend de Play services. Ne pas le choisir comme capacité obligatoire multi-plateforme. |

## 6. Product Design

| Brique | Licence | Rôle | Limites et décision |
|---|---|---|---|
| React Flow / xyflow | MIT | Éditeur de graphes, user flows, nodes/edges | Pas l'éditeur de maquettes UI. |
| Penpot | MPL-2.0 | Application complète de design vectoriel/UI et prototype | Pas un package React. Application autonome à intégrer ou non après POC SSO, permissions, versioning, assets et export. |
| DOM/CSS Runtime MIRACraft | Code MIRACraft | Modèles d'écrans, composants et prototypes interactifs | Option native à comparer avec Penpot ; pas une bibliothèque existante. |

## 7. Ce qui n'est pas retenu au départ

- NestJS comme backend complet parallèle à Supabase.
- Drizzle comme deuxième propriétaire de migrations de schéma.
- BullMQ/Valkey avant preuve que Supabase Queues ne répond pas au besoin.
- PixiJS, Fabric.js, Paper.js et CanvasKit empilés simultanément dans un même renderer sans mesure.
- WebGPU comme prérequis navigateur.
- ML Kit Android comme seul service de détourage.
- Un agent LLM autorisé à écrire directement dans le document sans validation Operation System.

## 8. Règle de sélection et de conformité

Avant adoption permanente : verrouiller tag/package/version, vérifier licence SPDX et licences transitives, produire SBOM, examiner maintenance et vulnérabilités, POC sur fixtures MIRACraft, mesurer CPU/RAM/GPU/latence/bundle, contrôler export et stratégie de sortie. Les modèles IA, poids, fonts, assets, codecs, exécutables FFmpeg et plugins natifs ont des droits distincts du code du wrapper.

## 9. Sources primaires

- Supabase : https://supabase.com/docs/guides/functions/limits ; https://supabase.com/docs/guides/database/postgres/row-level-security ; https://supabase.com/docs/guides/storage/buckets/object-versioning
- Skia / CanvasKit : https://docs.skia.org/docs/user/modules/canvaskit/ ; https://skia.org/docs/user/modules/quickstart/
- Paper.js : https://paperjs.org/reference/pathitem/
- PixiJS : https://pixijs.com/8.x/guides/components/renderers
- libvips : https://www.libvips.org/
- FFmpeg : https://ffmpeg.org/legal.html
- WebCodecs : https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API
- Mediabunny : https://github.com/Vanilagy/mediabunny
- ML Kit : https://developers.google.com/ml-kit/vision/subject-segmentation/android
- Penpot : https://help.penpot.app/technical-guide/developer/architecture/
- React Flow : https://reactflow.dev/

## 11. Frontière Supabase / workers

- Supabase couvre l'identité, les données transactionnelles, RLS, les fichiers, le temps réel, les actions courtes et le dispatch initial des jobs.
- Les Edge Functions ne sont pas le runtime du traitement photo ou vidéo lourd.
- Les workers conteneurisés exécutent libvips/Sharp, FFmpeg, les exports lourds et les modèles de segmentation nécessitant CPU/GPU.
- Supabase Queues/pgmq remplace BullMQ comme file initiale ; ne pas ajouter Valkey par défaut.
- Ajouter un backend généraliste (ex. NestJS) seulement si un besoin mesuré exige un serveur persistant, un protocole spécialisé ou une logique qui ne tient pas dans Supabase + workers.
