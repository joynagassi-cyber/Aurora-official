# Briefing agent — reprendre MIRACraft

## 0. Prompt de reprise (à coller dans une nouvelle session)

```text
Tu reprends MIRACraft (https://github.com/joynagassi-cyber/MIRACraft), suite créative web
React/TypeScript dont le moteur de composition est FigCraft (Rust). Réponds en français.

1. Clone le dépôt et lis docs/miracraft/HANDOFF.md en entier : c'est le briefing de passation.
2. Installe et vérifie AVANT de coder : npm install (pas npm ci), puis npm test (76 tests),
   npm run lint, npm run build, npm run check:registry, et
   python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py.
   Si un de ces contrôles échoue, répare-le d'abord et dis-le-moi.
3. Le moteur Rust vit HORS du dépôt : clone joynagassi-cyber/miracraft-figcraft au commit
   113ad665e38b dans <workspace>/engines/figcraft, puis construis engines/mira-engine-figcraft
   avec CARGO_PROFILE_DEV_DEBUG=0, -j 2, CARGO_TARGET_DIR=../../../engines/figcraft/target.
   Détails et pièges : HANDOFF.md §2 et §7.

État : gateway, conteneur .miracraft, stockage local, stockage Supabase et panneau d'ouverture
dans l'interface sont livrés et testés. Rien ne fonctionne encore dans le navigateur côté moteur
(pas de transport WASM) : on ouvre, inspecte et retélécharge un projet, on ne l'édite pas.

Tâche immédiate : rendre le stockage Supabase réellement vérifié.
- Projet Supabase : frhwxttcziluwwnnptnr (il répond, mais le jeton de l'environnement reçoit 403).
- La migration supabase/migrations/20261205120000_miracraft_projects.sql n'a jamais été appliquée.
- Ne touche JAMAIS au projet hhgovvrnalibhgpakswi : c'est une application de production sans rapport.
- Si tu n'as pas les droits : ne bricole pas de contournement, demande-moi la clé ou applique
  la migration avec moi, et livre en attendant ce qui est vérifiable sans la base.

Règles : une branche feat/* par jalon, merge --no-ff sur main, push immédiat (le conteneur peut
être détruit à tout moment), tests + lint + build + docs verts avant chaque merge. Toute
affirmation de progrès doit s'appuyer sur une exécution réelle. Ne présente jamais comme prouvé
ce que HANDOFF.md §5 liste comme non prouvé.
```

Document de passation. Il décrit l'état **réel** du dépôt au 2026-12-05, ce qui est prouvé,
ce qui ne l'est pas, et les pièges qui coûtent du temps quand on les découvre en route.

## 1. Mission

MIRACraft est une suite créative web : une interface unique, plusieurs moteurs de composition.
FigCraft (Rust) sert de socle de composition, PhotoCraft traitera le raster, VectorCraft le
vecteur. Le navigateur ne voit jamais les types internes d'un moteur : tout passe par un
gateway JSON versionné (9 opérations), et les projets sont des conteneurs `.miracraft`.

Décision structurante : [`architecture/v1.7/adr/ADR-031.md`](architecture/v1.7/adr/ADR-031.md).
Contrat du gateway : [`integration/engine-gateway.md`](integration/engine-gateway.md).
Format de projet : [`integration/project-format.md`](integration/project-format.md).

## 2. Démarrage

```bash
git clone https://github.com/joynagassi-cyber/MIRACraft && cd MIRACraft
npm install                     # PAS npm ci (voir §7)
npm test                        # 76 tests, doit être entièrement vert
npm run lint && npm run build
npm run dev                     # application, vue Projets = #/projects
```

Le moteur Rust se construit à part, et **hors du dépôt** :

```bash
git clone https://github.com/joynagassi-cyber/miracraft-figcraft <workspace>/engines/figcraft
git -C <workspace>/engines/figcraft checkout 113ad665e38b
cd engines/mira-engine-figcraft
export PATH="$HOME/.cargo/bin:$PATH"
export CARGO_PROFILE_DEV_DEBUG=0          # sinon 10-15 Go de cible
export CARGO_TARGET_DIR=../../../engines/figcraft/target
cargo test -j 2                            # 13 tests unitaires + 12 de contrat
cargo build -j 2                           # binaire mira-engine-figcraft-stdio
```

Le crate gateway dépend du clone FigCraft par chemins relatifs (`../../../engines/figcraft`) :
sans ce clone au bon commit, il ne compile pas. Il réplique aussi le `[patch.crates-io] krilla`
de craft-libs, sinon `craft-pdf` échoue.

## 3. Où est quoi

| Chemin | Rôle |
|---|---|
| `src/engines/contract.ts` | Schémas Zod du contrat gateway 1.0.0 (9 opérations) |
| `src/engines/project.ts` | Manifeste `.miracraft`, `isSafeProjectPath`, versionnage |
| `src/engines/container.ts` | `packProject` / `unpackProject` / `readManifest`, ZIP `fflate`, SHA-256 |
| `src/engines/project-store.ts` | `FileProjectStore` (atomique, verrou, CAS) et `MemoryProjectStore` |
| `src/engines/project-store-supabase.ts` | Même contrat sur Supabase : CAS sur `(id, updated_at)`, objets adressés par contenu |
| `src/engines/supabase-backend.ts` | Mapping PostgREST/Storage, types structurels (aucune dépendance au paquet) |
| `src/engines/project-file.ts` | Ouverture/retéléchargement d'un fichier `.miracraft` côté navigateur |
| `src/components/ui/ProjectContainerPanel.tsx` | Panneau d'inspection dans la vue Projets |
| `engines/mira-engine-figcraft/` | Gateway Rust (lib + binaire stdio), versionné ici |
| `supabase/migrations/` | Schéma des projets sur Supabase (RLS + bucket) |
| `tools/figcraft-poc/` | Hôte de rejeu du POC headless |
| `docs/miracraft/` | ADR, specs v1.7, docs d'intégration |

## 4. Ce qui est prouvé

- **Gateway** : 25 tests Rust (13 unitaires + 12 de contrat), 9 opérations, révisions,
  idempotence. POC headless : create→edit→save→reopen→PNG/SVG/PDF en 430-458 ms, artefacts
  identiques sur deux exécutions.
- **Conteneur** : 15 tests PF-001..PF-010, sortie reproductible (entrées triées, horodatage figé).
- **Stockage local** : 10 tests, écriture atomique, reprise après verrou périmé, conflits.
- **Stockage Supabase** : 12 tests, CAS, adressage par contenu, triple contrôle en lecture.
- **Interface** : panneau d'ouverture vérifié au navigateur sur un conteneur réel de 10 916 octets.
- **Total** : 76 tests TS, lint 0, build 0, vérificateur docs 0 erreur / 0 lien cassé.

## 5. Ce qui n'est PAS prouvé

À ne pas présenter comme acquis :

- **Aucun aller-retour contre une vraie base Supabase.** L'adaptateur est testé contre un backend
  en mémoire et un client espion ; la migration n'a jamais été exécutée sur une instance.
- **Aucun moteur dans le navigateur** : pas de transport WASM. L'application ouvre, inspecte et
  retélécharge un projet, mais ne l'édite pas.
- PhotoCraft et VectorCraft n'ont aucune liaison headless.
- Undo atomique multi-moteurs, export inter-moteurs, polices en WASM, profil release : non traités.

## 6. Chantier ouvert immédiat : Supabase

Le projet `frhwxttcziluwwnnptnr` existe et répond (HTTP 401 sur `/rest/v1/`), mais le jeton
`SUPABASE_ACCESS_TOKEN` de l'environnement renvoie **403** dessus : il appartient à un autre compte
(il ne voit que `hhgovvrnalibhgpakswi`, « Lumina-project », qui est une application de production
sans rapport — **ne rien y écrire**).

Prochaine étape, dans cet ordre :

1. appliquer `supabase/migrations/20261205120000_miracraft_projects.sql` (SQL Editor du dashboard) ;
2. contrôler : table vide, bucket privé, 4 politiques sur la table + 4 sur `storage.objects` ;
3. faire tourner un aller-retour réel (sauvegarde, relecture, conflit, `list`, suppression) avec un
   vrai client `@supabase/supabase-js` et une session authentifiée — les politiques RLS supposent
   `auth.uid()`, donc une clé anonyme ne suffit pas pour écrire ;
4. brancher l'application : `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`, puis
   `new SupabaseProjectStore(createSupabaseBackend(createClient(...)))`.

Détails et requêtes de contrôle : [`integration/supabase-projects.md`](integration/supabase-projects.md) §6.

## 7. Pièges

- `npm ci` échoue (lockfile sans binaires optionnels de plateforme). Utiliser `npm install`.
- Pas de toolchain Rust préinstallée : `rustup --profile minimal --default-toolchain 1.95.0`.
- Build Rust : `CARGO_PROFILE_DEV_DEBUG=0` et `-j 2`, sinon la cible atteint 10-15 Go et sature
  le disque. Lancer en arrière-plan avec un log (`nohup … > build.log 2>&1 &`) : un `cargo build`
  en avant-plan est refusé au-delà de ~1080 s.
- Le moteur ne scanne pas les polices seul : appeler `figcraft_text::scan_system_fonts_on_demand()`,
  sinon largeur 1.0 et glyphes vides.
- `src/pages/*.tsx` est du **code mort** : les vues sont rendues en ligne dans `src/App.tsx`.
  Modifier `src/pages/Projects.tsx` n'a aucun effet visible.
- `.sr-only` de `styles.css` s'appuie sur `--au-u-1`, variable non définie : l'élément reste
  visible. Utiliser une classe locale pour masquer un contrôle.
- `node --test` exécute les `.ts` en mode *strip-only* : pas de *parameter properties*
  (`constructor(private x)`), pas d'`enum`. Déclarer les champs explicitement.
- Conteneur éphémère : `/workspace` persiste, `$HOME` non. Après recréation, l'identité git et le
  jeton du remote disparaissent :
  `git config user.name openhands && git config user.email openhands@all-hands.dev`
  puis `git remote set-url origin https://${GITHUB_TOKEN}@github.com/joynagassi-cyber/MIRACraft.git`.
- Tout travail non poussé est perdu : committer et pousser à chaque étape.

## 8. Règles de travail

- Répondre en **français**.
- Une branche `feat/*` par jalon, merge `--no-ff` sur `main`, push immédiat.
- Avant chaque merge : `npm test`, `npm run lint`, `npm run build`, `npm run check:registry`,
  et `python3 docs/miracraft/architecture/v1.7/tools/verify_docs_v1_7.py` (0 erreur, 0 lien cassé).
- Le vérificateur docs exige **exactement 58 specs** (00-57) : ne pas en ajouter.
- Toute affirmation de progrès doit s'appuyer sur une exécution réelle, pas sur une relecture.
- Ne jamais écrire dans un projet Supabase qui n'appartient pas à MIRACraft.

## 9. Critères de sortie de l'étape en cours

- La migration est appliquée et les quatre contrôles SQL sont conformes.
- Un aller-retour réel sauvegarde puis relit un conteneur dont l'empreinte est identique.
- Une seconde écriture avec un jeton périmé est refusée par la base, ligne inchangée.
- Les 76 tests restent verts et la documentation reflète l'état vérifié.
