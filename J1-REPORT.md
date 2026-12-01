# Aurora — rapport d’intégration J1 et mise à jour de main

## Résolution de conflits

La branche `main` contenait l’application Studio Canvas/Agnes (PR #1), en conflit avec le shell J1. Conformément au choix de garder J1 à la racine, `/` affiche le shell. Le Studio déjà présent sur `main` est accessible sur `/studio` et `/creer`; le papillon 3D est isolé sur `/butterfly`, où son journal/état est étiqueté simulé.

Les endpoints `/api/copilotkit` et `/api/agnes/background` sont désactivés en développement et en production : ils répondent `503` jusqu’à l’ajout d’une authentification et de quotas serveur par utilisateur. Aucun appel Agnes ne peut être déclenché par ces routes. Le canvas local demeure disponible.

## Modifications conservées depuis J1

- L’espace affiche « Workspace / Aurora » ; les références d’exemple et initiales fictives ont été supprimées. Le logo transparent Aurora issu de Drive est utilisé dans le shell.
- Les 27 sources v4.1 sont archivées dans `design/maquettes-v4.1-sources/`.
- Déclinaisons PNG/WebP, favicon, Apple touch icon et icônes PWA standard/maskable dans `public/assets/brand/`; détails dans son `README.md`. La source étant raster, aucun faux SVG n’a été créé.
- Tokens de thème sombre, mesh, surfaces opaques et gradient signature canonique `--au-grad-aurora` (cyan → azur → indigo → violet → rose → orange); palette complète de huit couleurs issue de la planche v4.1. Les rendus verre/translucides ont été retirés à la demande de l’utilisateur. Six types dans l’ordre du menu définis dans `creation-types.json` et SVG outline groupés dans `Icon.tsx`.
- Sous-navigation/recherche de Projets, suppression des numéros de section et liens « Voir tout », marqueurs « (simulé) » pour les projets de démonstration.

## Vérifications exécutées

- `npm run check:registry` — PASS.
- `npm run lint` — PASS, sans avertissement après stabilisation du callback dans `GridaCanvasSurface.tsx`.
- `npm test` — 8 tests passés.
- `npm run build` — PASS. Avertissements conservés sur `node:fs`/`node:crypto` externalisés par `grida-canvas-wasm` et sur les chunks CopilotKit/Studio volumineux.
- Smoke test HTTP sur le serveur de production : `/`, `/projets`, `/modeles`, `/marque`, `/studio`, `/creer`, `/butterfly`, `/e/graphics/demo-story`, le manifeste et un asset logo répondent `200`.
- Sécurité testée sur la production : `/api/copilotkit/info`, `/api/copilotkit` et `/api/agnes/background` répondent `503`, sans appel externe.
- `npm audit --omit=dev` a signalé 33 vulnérabilités transitives dans la pile Studio/CopilotKit (dont hautes); elles ne sont pas déclarées corrigées ici. Une mise à jour sûre exige de vérifier les changements de versions compatibles.

## Phase suivante — rapprochement Modèles et Marque

`/modeles` filtre maintenant les aperçus par catégories réellement supportées; les autres familles apparaissent désactivées plutôt que simulant un filtre. L’état des boutons catégorie/sous-catégorie/format est exposé avec `aria-pressed`. Le format choisi et le modèle sont consommés à l’ouverture du Studio : dimensions réelles du canvas et six calques texte/formes éditables sont créés pour le modèle; l’action « Page vierge » démarre un canvas vide au format choisi. Les paramètres sont retirés de l’URL après initialisation pour ne pas réappliquer le modèle aux rechargements ultérieurs. `/marque` présente les éléments de la planche v4.1 (gradient et palette, variantes avec/sans halo, typographie Inter et exemples verre), avec libellés FR/EN et responsive.

Les contrôles après mise à jour sont PASS : `npm run check:registry`, `npm run lint`, `npm test` (8 tests), `npm run build`. Les quatre modèles ont été validés par le schéma avec chacun des quatre formats.

## Limites restantes

**J1 n’est toujours pas validé visuellement.** Aucun navigateur de capture ni comparaison côte à côte, test clavier manuel, bascule interactive FR/EN ou persistance au rechargement n’a été exécuté. Les écarts par écran sont documentés dans `J1-COMPARISON.md`. `/modeles` n’applique pas encore le modèle choisi; la route éditeur `/e/:typeId/:projectId` demeure provisoire. Ne pas présenter le jalon comme prêt à validation visuelle ou le déploiement public comme prêt.
