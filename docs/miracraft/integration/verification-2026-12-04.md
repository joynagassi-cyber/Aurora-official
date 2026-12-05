# Vérification factuelle — décision FigCraft / PhotoCraft / VectorCraft

**Date :** 2026-12-04
**Objet :** contrôler les affirmations de la décision d'architecture avant enregistrement.
**Méthode :** API GitHub, fichiers `Cargo.toml`, README et `docs/architecture.md` aux commits épinglés. Aucun moteur n'a été cloné ni compilé pour cette vérification documentaire.

## 1. Affirmations confirmées

| Affirmation | Résultat |
|---|---|
| FigCraft, PhotoCraft et VectorCraft existent sous `storytold/*` | Confirmé |
| Commits `113ad665`, `e87789cb`, `f22d0f0c` | Confirmés, tous datés du 2026-12-04 |
| Révisions craft-libs `d45308b7…`, `26ea14b7…`, `77ade517…` | Confirmées dans les trois `Cargo.toml` |
| Licence MIT ou Apache-2.0 | Confirmée : `license = "MIT OR Apache-2.0"` pour les trois workspaces |
| Marques et assets hors licence | Confirmé : licence de marque séparée, notices d'assets |
| 697 commandes moteur FigCraft | Confirmé : 687 + 10 commandes `motion.*` |
| Couches basses sans egui | Confirmé : rien sous L6 ne dépend d'egui, eframe, rfd ou winit ; contrôle `cargo xtask layers` |
| Rendu partagé canvas/exports | Confirmé : renderer CPU unique pour canvas, exports et navigateur |
| PhotoCraft et VectorCraft en alpha | Confirmé : « early alpha » et « alpha » dans leurs README |
| Les trois compilent en WebAssembly | Confirmé : builds web documentés pour les trois |
| Modules cités dans la décision | Confirmés : les crates internes et les crates craft-libs existent aux révisions indiquées |

## 2. Corrections et précisions

| Point de la décision | Précision |
|---|---|
| « FigCraft = moteur central » | Exact pour la composition, mais FigCraft ne porte ni la sémantique d'affiche (rôles, bleed, CMJN) ni le pipeline raster/vectoriel avancé. Ces responsabilités restent dans MIRACraft et dans les moteurs spécialisés. |
| « Trois moteurs isolés communiquent par un contrat commun » | Exact, mais le contrat doit être hors processus : trois révisions craft-libs interdisent de partager des types Rust. Le transport JSON et la séparation worker/processus sont une exigence, pas un détail. |
| « Raccorder PhotoCraft et VectorCraft » | Les deux compilent en WASM avec leur UI egui. Aucune API moteur headless documentée n'est exposée. Il faut construire des bindings wasm-bindgen autour de leurs crates moteur. Le coût n'est pas mesuré. |
| « Les transformations des objets liés sont référencées dans le projet principal » | Risque de double source de vérité. Le schéma retient la géométrie dans le nœud FigCraft et la liaison dans le manifeste ; le manifeste ne duplique pas les transformations. |
| « undo/redo via le gateway » | Chaque moteur possède son historique. Une annulation atomique inter-moteurs n'existe pas et n'est pas promise par le contrat 1.0. |
| « 697 commandes exposées » | Elles existent, mais MIRACraft doit exposer un sous-ensemble curaté. Exposer 697 commandes à l'interface et à l'agent créerait une surface instable et dangereuse. |
| « Le format `.miracraft` est notre propriété » | Exact pour le conteneur et le manifeste ; les schémas internes `.figcraft`, `.pcraft`, `.vectorcraft` restent la propriété des moteurs. |

## 3. État réel du dépôt MIRACraft

| Élément | État constaté |
|---|---|
| Application | React 19, TypeScript, Vite, prototype shell Aurora |
| Document | `PosterDocument` Zod, calques texte/forme/tracé/image, provenance |
| Canvas | rendu SVG, outils locaux, historique, export |
| Renderer externe | `@grida/canvas-wasm` facultatif avec repli SVG |
| Agent | CopilotKit + Agnes, outils poster typés |
| Moteurs Rust | absents du dépôt |
| Gateway | absent (seul le contrat TypeScript existe depuis ADR-031) |
| Conteneur `.miracraft` | absent |
| Toolchain Rust | absente de l'environnement de développement standard |
| Tests | `node --test` sur les modules serveur et le contrat de moteurs ; pas de test navigateur |

Le prototype actuel n'est donc pas une base d'intégration des trois moteurs ; il reste la surface produit à remplacer ou à raccorder.

## 4. Points non vérifiés

- Compilation des trois moteurs aux commits épinglés avec la toolchain 1.95 et l'édition 2024 — **fait pour FigCraft seul**, voir `poc/FIGCRAFT-HEADLESS-POC.md`. Le build a été **reproduit sur un clone neuf** le 2026-12-04 (session 2) : mêmes versions, mêmes résultats, mesures refaites en §12 du rapport.
- Existence ou coût de bindings moteur headless pour PhotoCraft et VectorCraft.
- Comportement réel des trois modules WASM dans un même navigateur (mémoire, GPU, polices).
- Fidélité de composition d'un aperçu raster/vectoriel dans FigCraft et à l'export.
- Performances de cold start, taille de bundle et consommation mémoire.
- Absence de régression sur les parcours affiche A4 et 1080 × 1350.
- Conformité des notices et attributions pour une distribution commerciale.

## 5. Conclusion

La décision est cohérente avec les dépôts upstream et techniquement plausible. Les deux risques qui peuvent invalider le calendrier sont les bindings moteur headless de PhotoCraft/VectorCraft et l'orchestration de l'export inter-moteurs. Ils doivent être traités comme des preuves de faisabilité avant toute promesse de livraison.

Le POC headless FigCraft a depuis apporté la preuve du socle : `figcraft-engine` compile et fonctionne sans egui, avec création, sauvegarde, réouverture et exports PNG/SVG/PDF. Décision du POC : **GO WITH RESERVES**. Les réserves portent sur les patchs Cargo, les polices, l'API interne non stable et le poids du build.

Le rejeu du 2026-12-04 (session 2) a reproduit ce résultat sur un clone neuf et réduit la réserve de poids : `CARGO_PROFILE_DEV_DEBUG=0` ramène la cible de 10 Go à 2,1 Go, et les artefacts sont déterministes (SHA-256 identiques sur deux exécutions). La réserve sur le texte PDF non sélectionnable est close : `pypdf` extrait le texte des PDF produits. Le code de l'hôte de preuve est désormais versionné dans `tools/figcraft-poc/` ; seul le crate gateway reste à réécrire.
