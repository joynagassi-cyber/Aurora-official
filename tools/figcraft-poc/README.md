# figcraft-poc — hôte headless de preuve

Programme Rust qui pilote `figcraft-engine` sans egui, sans fenêtre et sans la CLI FigCraft :
création d'un document, modification, sauvegarde `.figcraft`, réouverture, export PNG/SVG/PDF.

Le rapport, les mesures et les réserves sont dans
[`docs/miracraft/integration/poc/FIGCRAFT-HEADLESS-POC.md`](../../docs/miracraft/integration/poc/FIGCRAFT-HEADLESS-POC.md).

Ce code vit dans le dépôt parce que la première version avait été écrite hors dépôt et a été
perdue avec le conteneur. C'est la seule partie du POC qui n'est pas régénérable.

## Prérequis

- `rustc` / `cargo` 1.95.0 (édition 2024) : `rustup toolchain install 1.95.0 --profile minimal`
- un clone de FigCraft au commit épinglé, à côté du dépôt :

```bash
mkdir -p ../engines
git clone --filter=blob:none --no-checkout \
  https://github.com/joynagassi-cyber/miracraft-figcraft.git ../engines/figcraft
git -C ../engines/figcraft checkout 113ad665e38bd967f5f780252bef92d68f52f7b5
sha256sum ../engines/figcraft/Cargo.lock
# 80859e1d416a5a5ebded8b9fdf9de06d81ebae293a0dde022b61d88168554830
```

Le manifeste pointe en dur vers `../../../engines/figcraft/crates/*` : l'arborescence attendue est
`<workspace>/project` (ce dépôt) et `<workspace>/engines/figcraft` (clone).

## Compilation et exécution

```bash
cd tools/figcraft-poc
export PATH="$HOME/.cargo/bin:$PATH"
export CARGO_PROFILE_DEV_DEBUG=0          # 2,1 Go de cible au lieu de ~10 Go
export CARGO_TARGET_DIR=../../../engines/figcraft/target
cargo build -j 2
$CARGO_TARGET_DIR/debug/miracraft-headless-poc ../../../engines/poc/artifacts
```

Le programme écrit `miracraft-poc.figcraft`, `.png`, `.svg` et `.pdf` dans le répertoire passé en
argument et imprime un résumé JSON (identifiants, tailles, enfants du frame après réouverture).

`-j 2` et `CARGO_PROFILE_DEV_DEBUG=0` ne sont pas décoratifs : c'est ce qui maintient le build sous
la RAM et le disque disponibles (15 Go / 25 Go).

## Résultats mesurés (2026-12-04, rejeu)

| Mesure | Valeur |
|---|---|
| Paquets dans le graphe de `figcraft-engine` | 296, dont aucun egui / eframe / winit / wgpu / accesskit / rfd |
| Build moteur à froid (`-j 2`, sans debuginfo) | 11 min 34 s, cible 2,1 Go |
| Build de cet hôte (dépendances chaudes) | 2,8 s |
| Scénario complet | 430–458 ms |
| `miracraft-poc.figcraft` | 1 293 o |
| `miracraft-poc.png` | 1280×800, 22 607 o |
| `miracraft-poc.svg` | 26 813 o, texte vectorisé |
| `miracraft-poc.pdf` | 1 page 640×400 pt, 11 976 o, texte extractible |

Deux exécutions indépendantes produisent des artefacts aux SHA-256 identiques : le rendu est
déterministe pour ce document.

## Limites connues

- Une seule famille de polices (DejaVu de secours, Inter absente) : les métriques ne sont pas
  celles du bureau FigCraft.
- Aucun profil release mesuré ; aucun build WASM de cet hôte.
- Le scénario ne couvre ni images, ni composants, ni auto-layout, ni undo, ni gros fichiers.
- `Session::execute` et `cmd::file::frames_pdf` sont des API internes : le commit est épinglé pour
  cette raison.
