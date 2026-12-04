# FIGCRAFT-HEADLESS-POC

**Décision : GO WITH RESERVES**

Preuve que `figcraft-engine` peut créer, modifier, sauvegarder, rouvrir et exporter un document sans `figcraft-ui-egui`, sans fenêtre et sans la CLI FigCraft comme unique surface.

**Date :** 2026-12-04.

> **Note de restauration.** Ce rapport a été produit dans la session du 2026-12-04. Les artefacts binaires (clone, hôte, `target/`, documents et exports) se trouvaient dans un conteneur éphémère détruit depuis. Les mesures ci-dessous sont celles du rapport d'origine ; les artefacts doivent être régénérés avec l'annexe B avant toute réutilisation. Aucune valeur n'a été réinventée.

## 0. Résumé exécutif

| Question | Réponse |
|---|---|
| `figcraft-engine` compile-t-il sans ui-egui ? | Oui. 296 paquets uniques, aucun egui, eframe, winit, wgpu, accesskit ni rfd. |
| Un programme indépendant peut-il piloter le moteur ? | Oui. Hôte Rust de ~120 lignes, sans egui, utilisant `Session::execute`. |
| Le cycle complet fonctionne-t-il ? | Oui : création → modification → `.figcraft` → réouverture → PNG/SVG/PDF. |
| Les exports sont-ils exploitables ? | Oui : PNG 1280×800, SVG 28 831 octets, PDF 1 page 640×400 pt. |
| Décision | GO WITH RESERVES — moteur exploitable, intégration à encadrer (patchs Cargo, polices, API interne, poids de build). |

Temps mesurés sur 4 vCPU, 15 Go de RAM, Linux x86_64 :

- compilation `figcraft-engine` : 8 min 08 s (debug) ;
- compilation `figcraft-cli` : 6 min 41 s (debug) ;
- compilation de l'hôte après dépendances : 4 s ;
- scénario complet à l'exécution : 602 ms ;
- cible de build : 10 Go après nettoyage du cache incrémental (15 Go avant).

## 1. Périmètre

- Uniquement FigCraft, au commit épinglé. PhotoCraft et VectorCraft ne sont ni compilés ni intégrés.
- Environnement séparé, hors du dépôt MIRACraft.
- Aucune modification des sources FigCraft : `git status --short` vide après compilation.
- Aucune release, aucun push, aucun code d'intégration dans MIRACraft.

## 2. Commit et toolchain

| Élément | Valeur |
|---|---|
| Dépôt source | `storytold/figcraft` |
| Commit compilé | `113ad665e38bd967f5f780252bef92d68f52f7b5` |
| Date du commit | 2026-12-04 23:39:39 +0700 |
| Sujet | `fix(pages): deleting the open page keeps the pages list where it was (#3022) (#3023)` |
| Version du crate | `figcraft-engine 0.19.0` |
| rustc | `1.95.0 (59807616e 2026-04-14)` |
| cargo | `1.95.0 (f2d3ce0bd 2026-03-21)` |
| Édition | 2024 |
| `Cargo.lock` SHA-256 | `80859e1d416a5a5ebded8b9fdf9de06d81ebae293a0dde022b61d88168554830` |
| OS de build | Linux x86_64 (Debian, GCC 14.2.0) |

Aucun `rust-toolchain.toml` n'est fourni par le dépôt ; la version 1.95.0 a été installée via `rustup` avec le profil minimal.

## 3. Commandes exactes exécutées

### 3.1 Toolchain

```bash
curl -sSf -o /tmp/rustup-init.sh https://sh.rustup.rs
sh /tmp/rustup-init.sh -y --profile minimal --default-toolchain 1.95.0 --no-modify-path
rustc --version
cargo --version
```

### 3.2 Clone et positionnement sur le commit

```bash
git clone <miroir local de storytold/figcraft> figcraft
cd figcraft
git remote rename origin local-mirror
git remote add upstream https://github.com/storytold/figcraft.git
git checkout 113ad665e38bd967f5f780252bef92d68f52f7b5
git rev-parse HEAD
```

### 3.3 Compilation du moteur

```bash
cargo build -p figcraft-engine
# Finished `dev` profile [unoptimized + debuginfo] target(s) in 8m 08s
# EXIT=0
```

### 3.4 Vérification du graphe graphique

```bash
cargo tree -p figcraft-engine --edges normal | wc -l          # 834 lignes
cargo tree -p figcraft-engine --edges normal --prefix none \
  | awk '{print $1}' | sort -u | wc -l                        # 296 paquets uniques
for c in egui eframe winit wgpu accesskit rfd figcraft-ui-egui; do
  cargo tree -p figcraft-engine -i "$c"
done
# 0 ligne pour chacun
```

### 3.5 Compilation de la CLI headless (contre-vérification)

```bash
cargo build -p figcraft-cli
# Finished `dev` profile [unoptimized + debuginfo] target(s) in 6m 41s
# EXIT=0
```

### 3.6 Hôte indépendant

```bash
cd headless-host
CARGO_TARGET_DIR=../figcraft/target cargo build
# Finished `dev` profile [unoptimized + debuginfo] target(s) in 4.05s
# EXIT=0
```

### 3.7 Scénario

```bash
../figcraft/target/debug/miracraft-headless-poc ../artifacts
# EXIT=0, 602 ms
```

### 3.8 Contre-vérifications CLI

```bash
figcraft-cli info   artifacts/miracraft-poc.figcraft --json
figcraft-cli render artifacts/miracraft-poc.figcraft -o artifacts/cli-render.png
figcraft-cli export artifacts/miracraft-poc.figcraft -o artifacts/cli-export.svg
figcraft-cli commands --json   # 716 commandes
```

## 4. Graphe des dépendances graphiques

| Crate recherché | Présent dans le graphe de `figcraft-engine` ? |
|---|---|
| egui | Non |
| eframe | Non |
| winit | Non |
| wgpu | Non |
| accesskit | Non |
| rfd | Non |
| figcraft-ui-egui | Non |

Constats :

- Le workspace FigCraft déclare des `[patch.crates-io]` pour egui, eframe, winit, etc. Cargo télécharge donc les dépôts git correspondants pendant la résolution, mais affiche `patch ... was not used in the crate graph` : ils ne sont pas compilés pour `figcraft-engine`.
- Les seules occurrences d'egui dans `crates/engine/src` sont des commentaires et des tests de parité (`proto_behaviour_tests.rs`, `canvas/textedit.rs`) ; aucune dépendance de code.
- Le graphe contient en revanche `vectorcraft-geom` (géométrie VectorCraft, via le chemin vector drawable). C'est un point à connaître pour la future intégration, pas un blocage.
- L'hôte indépendant a lui aussi un graphe sans egui ni winit (`cargo tree -i egui` et `-i winit` : 0 ligne).

## 5. Résultats de compilation

| Cible | Profil | Durée | Code retour | Artefact |
|---|---|---|---|---|
| `figcraft-engine` | debug | 8 min 08 s | 0 | `libfigcraft_engine-*.rlib` 135 Mo |
| `figcraft-cli` | debug | 6 min 41 s | 0 | binaire 210 Mo |
| `miracraft-headless-poc` | debug | 4 s (dépendances déjà compilées) | 0 | binaire 956 Mo |
| scénario | — | 602 ms | 0 | 4 fichiers |

Le binaire de l'hôte est volumineux parce qu'il est en debug avec symboles et parce qu'il embarque les codecs image et le rendu. Le profil release n'a pas été mesuré ; c'est une réserve.

## 6. Scénario de création, modification, sauvegarde, réouverture et export

L'hôte (`headless-host/src/main.rs`) utilise directement :

- `figcraft_engine::Session::new()` ;
- `Session::execute("node.create" | "shape.rectangle" | "fill.set" | "node.set" | "file.rename")` ;
- `figcraft_format::save_file` / `load_file` ;
- `figcraft_render::render_view` + `encode_export` ;
- `figcraft_svg::try_export_svg` ;
- `figcraft_engine::cmd::file::frames_pdf`.

### 6.1 Étapes

1. Initialisation des polices : `figcraft_text::scan_system_fonts_on_demand()`.
2. Création d'un frame `MIRACraft POC` 640×400, fond `#F8FAFC`.
3. Création d'un rectangle `Card` 240×140, rayon 16, remplissage `#2563EB`.
4. Création d'un texte `Title` 32 px, `MIRACraft x FigCraft`, couleur `#0F172A`.
5. Création d'un texte `Body` 16 px, couleur `#334155`.
6. Modification : déplacement de la carte de `x=48` à `x=56`, remplissage passé à `#1D4ED8`.
7. Renommage du document en `MIRACraft POC`.
8. Sauvegarde native `.figcraft`.
9. Réouverture du fichier et vérification des identifiants, du nom et des enfants.
10. Export PNG ×2, SVG et PDF.

### 6.2 Résultat imprimé par l'hôte

```json
{
  "body_id": 5,
  "card_id": 3,
  "document": "artifacts/miracraft-poc.figcraft",
  "document_bytes": 7941,
  "frame_children_at_save": 3,
  "frame_id": 2,
  "page": 1,
  "pdf": "artifacts/miracraft-poc.pdf",
  "pdf_bytes": 12004,
  "pdf_pages": 1,
  "png": "artifacts/miracraft-poc.png",
  "png_bytes": 23587,
  "png_height": 800,
  "png_width": 1280,
  "reopen_notes": [],
  "reopened_frame_children": 3,
  "reopened_title": "Title",
  "svg": "artifacts/miracraft-poc.svg",
  "svg_bytes": 28831,
  "title_id": 4
}
```

### 6.3 Persistance vérifiée dans le document rouvert

| Nœud | Type | Taille | Remplissage | Transformation |
|---|---|---|---|---|
| MIRACraft POC | frame | 640×400 | `#F8FAFC` | — |
| Card | rectangle | 240×140 | `#1D4ED8` (un seul fill) | translation (56, 120) |
| Title | texte | 321×37 | `#0F172A` | — |
| Body | texte | 491×19 | `#334155` | — |

Les largeurs de texte ne sont plus `1.0` : la mise en page a bien mesuré les glyphes après initialisation des polices. Le document contient 5 nœuds, 1 page, `next_id=6`, et l'archive contient `document.json` (2 549 octets) + `thumbnail.png` (6 550 octets).

## 7. Artefacts et vérifications

| Fichier | Taille | Vérification |
|---|---|---|
| `miracraft-poc.figcraft` | 7 941 o | Archive lue par `figcraft-cli info` : 5 nœuds, 1 page, 1 frame |
| `miracraft-poc.png` | 23 587 o | 1280×800, couleurs `#F8FAFC` / `#1D4ED8`, texte présent (bandes d'encre à y≈100 et y≈600) |
| `miracraft-poc.svg` | 28 831 o | 4 remplissages exacts (`#F8FAFC`, `#1D4ED8`, `#0F172A`, `#334155`), texte vectorisé |
| `miracraft-poc.pdf` | 12 004 o | `%PDF-1.7`, 1 page, MediaBox 640×400 pt (vérifié avec `pypdf`) |
| `cli-render.png` | 10 374 o | 640×400, rendu CLI |
| `cli-export.svg` | 28 831 o | SHA-256 identique à l'export de l'hôte |

Empreintes SHA-256 :

```
519ee14339e5336cd4c5c2dde81fbcd8ae79c25bfeb730fa3a2de9c2d9f42f2d  miracraft-poc.figcraft
a39d2cdbfd9d42ade4de2d3406c735001ec62ec2e827d1b33f47b9767c96ca90  miracraft-poc.png
a6bad80f0b0b99b342a2bc8fcbb9031578ac4bf05faeb3a3581350e9a897e11c  miracraft-poc.svg
906541365aabf9a9cda116540bd187dae6d689234d8fcafc4b077292f8dd8f01  miracraft-poc.pdf
3cc3634c12e4884d78f4233e30247e1baaf4187f80b65c2a162a0dd271741954  cli-render.png
```

L'identité des SVG produits par l'hôte et par la CLI montre que le rendu vectoriel est déterministe pour ce document.

## 8. Problèmes rencontrés et résolutions

1. **`/usr/bin/time` absent.** Mesures faites avec `date +%s%3N`. Sans impact.
2. **Hôte externe : `craft-pdf` ne compile pas (8 erreurs).** Sans le `[patch.crates-io]` du workspace, Cargo résout `krilla` depuis crates.io ; l'API ne correspond pas au `krilla` vendu par craft-libs. Résolution : ajouter au manifeste de l'hôte `krilla = { git = "https://github.com/storytold/craft-libs", rev = "d45308b..." }`. C'est une contrainte réelle pour le futur crate gateway.
3. **Texte non mesuré, SVG avec chemins vides.** Le moteur ne scanne pas les polices tout seul. La CLI appelle `figcraft_text::scan_system_fonts_on_demand()`. Sans cet appel, `width` restait à `1.0` et les glyphes étaient vides. Résolution : appel explicite dans l'hôte.
4. **Remplissages empilés.** `fill.add` ajoute un fill au fill par défaut ; le rendu superposait `#1D4ED8` et `#2563EB`. Résolution : définir le fill initial via `props.fill`, puis `fill.set` sur l'index 0.
5. **Police par défaut Inter absente.** `figcraft-cli info` signale `missingFonts: [{family: "Inter", layers: 2}]`. Le rendu utilise une police de secours (DejaVu présent dans le conteneur), donc les métriques ne sont pas celles du desktop. À corriger pour des exports reproductibles.
6. **Poids du build.** 15 Go de cible avant nettoyage, 10 Go après suppression du cache incrémental. Le workspace dispose de 25 Go ; il faut prévoir un cache CI et éviter les builds debug complets en local.
7. **Pas de test release/WASM.** Seul le profil debug Linux x86_64 a été mesuré.

## 9. Réserves

| # | Réserve | Impact | Mitigation |
|---|---|---|---|
| R1 | L'hôte doit reproduire les `[patch.crates-io]` du workspace (krilla) ou vivre dans le workspace | Blocage de compilation sinon | Crate gateway dans le workspace, ou patch explicite + test CI |
| R2 | Police Inter absente ; secours DejaVu | Métriques et rendu non déterministes | Embarquer Inter (OFL) ou imposer une famille + polices fournies |
| R3 | API interne (`Session::execute`, `cmd::file::frames_pdf`) sans garantie de stabilité | Rupture à chaque montée de version | Épingler le commit, encapsuler dans un crate mince, tests de contrat |
| R4 | 296 paquets, 8 min de build debug, 10 Go de cible | Coût CI et développeur | Cache Cargo, profil release mesuré, build WASM séparé |
| R5 | Scénario limité aux formes, textes et fills | Non prouvé : images, composants, auto-layout, vecteurs, undo, gros fichiers, collaboration | Deuxième scénario avant intégration |
| R6 | Texte PDF vectorisé, non sélectionnable | Recherche/copie impossibles dans le PDF | Utiliser le chemin texte du PDF si requis |
| R7 | Linux x86_64 seulement | macOS/Windows non prouvés | Build matrix avant release |
| R8 | Forks GitHub créés, mais token sans `Contents: write` | Pas de branche de pin ni de push | Token avec `Contents: write` |

## 10. Décision

**GO WITH RESERVES.**

Le socle central est exploitable : `figcraft-engine` compile et fonctionne sans egui, un programme indépendant crée et manipule un document réel, le sauvegarde, le rouvre et produit des exports valides. Les réserves R1–R3 doivent être traitées avant d'écrire le gateway MIRACraft ; R4–R7 doivent être mesurées avant de figer l'architecture de build.

Prochaine étape recommandée : créer un crate `mira-engine-figcraft` dans le workspace FigCraft (ou avec ses patchs), exposant uniquement les opérations du contrat MiraEngineGateway, et y ajouter les tests de contrat avant de toucher à Aurora.

## 11. Gateway natif — validation

Le crate `mira-engine-figcraft` a été construit hors du dépôt MIRACraft, avec :

- les 9 opérations du contrat 1.0.0 ;
- 24 commandes curatées exposées par la découverte de capacités ;
- les codes d'erreur, les révisions et l'idempotence du contrat ;
- un binaire JSON stdio pour les tests d'intégration ;
- 10 tests de contrat exécutés contre le vrai moteur : 10/10 en 0,80 s ;
- un parcours `create → edit → inspect → PNG` via le binaire, code retour 0 ;
- 297 paquets, toujours sans egui.

Deux limites de contrat ont été découvertes et consignées :

1. `requestId` doit être renvoyé tel quel même lorsqu'une réponse idempotente est servie depuis le cache.
2. `import_asset` doit vérifier `expectedRevision` comme toute mutation.

Une extension native `export_asset(format = "figcraft")` a été ajoutée : le contrat 1.0 ne prévoyait pas la sauvegarde du document natif, alors que le conteneur `.miracraft` en a besoin.

Le module WASM se construit et expose `miraenginefigcraft_new`, `_describe` et `_handle`. En revanche :

- le gateway n'est validé qu'en natif pour le parcours complet ;
- le chargement des polices en WASM n'est pas résolu (`scan_system_fonts_on_demand` n'existe pas dans le navigateur) ;
- la taille du module WASM en debug (609 Mo) interdit de conclure sur le poids de production.

## Annexe A — Forks GitHub

| Fork | Parent | Commit épinglé |
|---|---|---|
| https://github.com/joynagassi-cyber/miracraft-figcraft | `storytold/figcraft` | `113ad665e38bd967f5f780252bef92d68f52f7b5` |
| https://github.com/joynagassi-cyber/miracraft-photocraft | `storytold/photocraft` | `e87789cb8d77c33ba867b3c2c20af51c25dd326e` |
| https://github.com/joynagassi-cyber/miracraft-vectorcraft | `storytold/vectorcraft` | `f22d0f0c41d44c02c4be0ddfddd7cd2afa6b6649` |

Les trois dépôts sont publics, `fork=true`, branche par défaut `main`, et chaque commit épinglé est un ancêtre de `main`.

Le token utilisé autorisait la création de forks mais pas l'écriture de contenu (`git push` → 403, `POST /git/refs` → 403). Aucune branche `miracraft/pin-<sha>` n'a donc pu être ajoutée. Pour pousser du code, il faut un token avec `Contents: write` sur les trois forks.

## Annexe B — Reproductibilité

```
poc/
├── figcraft/                 # clone au commit 113ad665, sources non modifiées
├── headless-host/            # hôte indépendant (Cargo.toml + src/main.rs)
├── mira-engine-figcraft/     # crate gateway (9 opérations, tests de contrat)
├── artifacts/                # document, PNG, SVG, PDF, exports CLI
└── FIGCRAFT-HEADLESS-POC.md  # ce rapport
```

Pour rejouer :

```bash
export PATH="$HOME/.cargo/bin:$PATH"
cd poc/headless-host
CARGO_TARGET_DIR=../figcraft/target cargo build
../figcraft/target/debug/miracraft-headless-poc ../artifacts
```

Le dépôt MIRACraft n'a reçu aucun fichier, aucun commit et aucun push pendant le POC.
