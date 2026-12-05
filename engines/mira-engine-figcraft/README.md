# mira-engine-figcraft — gateway MiraEngineGateway 1.0.0 sur FigCraft

Seule voie d'accès de MIRACraft au moteur FigCraft : neuf opérations, JSON versionné,
aucun type interne du moteur ne traverse la frontière. Contrat :
[`docs/miracraft/integration/engine-gateway.md`](../../docs/miracraft/integration/engine-gateway.md).

Cette première version avait été écrite hors dépôt et perdue avec le conteneur ; elle est
désormais versionnée ici, avec ses tests.

## Prérequis

Identiques à ceux du POC headless :

- `rustc`/`cargo` 1.95.0 (édition 2024) ;
- un clone FigCraft au commit `113ad665e38b` dans `<workspace>/engines/figcraft`
  (voir [`tools/figcraft-poc/README.md`](../../tools/figcraft-poc/README.md)).

## Construire et tester

```bash
cd engines/mira-engine-figcraft
export PATH="$HOME/.cargo/bin:$PATH"
export CARGO_PROFILE_DEV_DEBUG=0
export CARGO_TARGET_DIR=../../../engines/figcraft/target
cargo test -j 2        # 13 tests unitaires + 12 tests de contrat
cargo build -j 2
```

## Utiliser

```rust
use mira_engine_figcraft::Gateway;
use serde_json::json;

let mut gateway = Gateway::new();
let response = gateway.handle(&json!({
    "contractVersion": "1.0.0",
    "requestId": "req_0001",
    "engine": "figcraft",
    "operation": "create_document",
    "documentId": "doc_affiche",
    "payload": { "title": "Affiche", "width": 640, "height": 400, "unit": "px", "colorProfile": "srgb" }
}));
```

Transport de test, une requête JSON par ligne :

```bash
mira-engine-figcraft-stdio --describe          # découverte des capacités
mira-engine-figcraft-stdio < requetes.jsonl    # une réponse par ligne
```

## Contrat implémenté

| Opération | Sortie principale |
|---|---|
| `create_document` | `documentId`, `documentRevision: 0`, `documentRef { pageId, rootFrameId, width, height, unit, colorProfile }` |
| `open_document` | `documentId`, `documentRevision`, `summary { title, pageCount, nodeCount }` |
| `execute_command` | `documentRevision`, `changedNodeIds` |
| `inspect_document` | `summary` (pages, bounds, compteurs), `tree` (nœuds normalisés), `selection` |
| `render_preview` | `blob`, `width`, `height`, `documentRevision` |
| `import_asset` | `assetId`, `blob`, `metadata { kind, name, mimeType, bytes, sha256, provenance }` |
| `export_asset` | `blob`, `mimeType`, `format`, `width`, `height` |
| `undo` / `redo` | `documentRevision`, `undone` / `redone` |

Garanties vérifiées par les tests de contrat (`tests/contract.rs`) :

| Critère | Test |
|---|---|
| GW-001 majeure inconnue refusée sans effet | `gw_001_unknown_major_is_refused_without_effect` |
| GW-002 `expectedRevision` obsolète → `CONFLICT` sans effet | `gw_002_stale_revision_conflicts_without_effect` |
| GW-003 même `idempotencyKey` → un seul effet | `gw_003_idempotency_key_produces_one_effect` |
| GW-004 commande invalide → `VALIDATION_FAILED`, révision intacte | `gw_004_invalid_command_leaves_revision_unchanged` |
| GW-005 `undo` puis `redo` restaure l'empreinte exacte | `gw_005_undo_then_redo_restores_exact_fingerprint` |
| GW-006 un aperçu ne modifie pas le document | `gw_006_preview_never_mutates_the_document` |
| GW-007 aucun handle natif dans le JSON | `gw_007_json_carries_no_native_handle` |
| GW-008 moteur indisponible isolé | `gw_008_unavailable_engine_does_not_block_others` |
| GW-009 document trop gros refusé avant chargement | `gw_009_oversized_document_is_refused_before_loading` |
| GW-010 découverte sans charger de document | `gw_010_descriptor_needs_no_document` |

Le parcours complet (`create → edit → inspect → preview → export → réouverture → import`)
est couvert par `journey_create_edit_inspect_export_reopen`.

## Identifiants de nœuds

Les nœuds sortent sous la forme opaque `n42` et **c'est la seule forme acceptée en entrée** :
le gateway traduit toute chaîne de cette forme, à n'importe quelle profondeur des `params`,
en identifiant interne avant d'appeler le moteur. MIRACraft ne voit jamais `NodeId(u64)`.

## Commandes exposées

24 commandes curatées (`src/commands.rs`), jamais les 716 commandes FigCraft :

```
node.create  node.set  node.get  node.reorder  edit.duplicate  edit.delete  frame.create
shape.rectangle  shape.ellipse  shape.polygon  shape.line  text.create
fill.set  fill.add  fill.remove  stroke.set  effect.set
object.group  object.ungroup  bool.union  bool.subtract
image.place  file.rename  page.add
```

Toute autre commande est refusée en `UNSUPPORTED_OPERATION`.

## Erreurs

| Situation | Code |
|---|---|
| Enveloppe ou payload non conforme | `INVALID_REQUEST` |
| Opération ou commande absente de la liste exposée | `UNSUPPORTED_OPERATION` |
| `expectedRevision` obsolète, `idempotencyKey` réutilisée avec une autre requête, `documentId` déjà pris | `CONFLICT` |
| Paramètres refusés par le moteur (`BadParams`) ou contrainte violée | `VALIDATION_FAILED` |
| Document ou nœud inconnu | `NOT_FOUND` / `INVALID_DOCUMENT` |
| Blob au-delà de 256 Mio | `RESOURCE_LIMIT` |
| Document marqué indisponible | `ENGINE_UNAVAILABLE` |
| Panique interne du moteur | `INTERNAL` |

## Limites connues

- **Pas de transport Web** : le module WASM n'est pas construit ici ; le chargement des polices
  en WASM reste non résolu (`scan_system_fonts_on_demand` n'existe pas dans un navigateur).
- **`undoGroup` ignoré** : l'historique est local au moteur, un groupe MIRACraft n'a pas
  d'équivalent ; la réponse porte un warning.
- **`BlobRef project-path` refusé** : le moteur ne lit pas le système de fichiers.
- **Export multi-pages refusé** : une page par appel (le contrat 1.0 ne définit pas le
  regroupement).
- **Assets non stockés** : le gateway valide et renvoie les octets, MIRACraft les stocke.
- **Profil couleur** : FigCraft ne connaît que sRGB et Display-P3 ; toute autre demande
  produit un warning et un export sRGB.
