# Aurora — studio de création

Application Aurora construite avec React, TypeScript et Vite. La page d’entrée présente le shell J1 et ses lieux; le studio de création conversationnel est accessible via Créer ou `/studio`. Le papillon Three.js est conservé comme démonstration isolée sur `/butterfly`.

## Lancer localement

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Le secret `AGNES_API_KEY` doit rester côté serveur et ne jamais être commité ni exposé sous une variable `VITE_*`.

## Services IA — désactivés jusqu’à l’ajout d’une authentification

Les routes `/api/copilotkit` et `/api/agnes/background` renvoient `503` sans appeler Agnes. Cette coupure est appliquée dans le serveur de développement et le serveur de production : aucun appel ni coût Agnes ne peut être déclenché de façon anonyme. Le canvas local reste disponible. Ne réactiver ces endpoints qu’après mise en place et tests d’une authentification et de quotas côté serveur, par utilisateur.

Les routes de recherche d’assets design ne déclenchent pas Agnes; elles conservent leur limitation de débit.

## Routes principales

- `/` — shell Aurora J1 (accueil, projets, modèles, marque).
- `/creer` et `/studio` — studio graphique conversationnel et canvas.
- `/butterfly` — démonstration 3D isolée; états et journal d’activité explicitement simulés.
- `/projets`, `/modeles`, `/marque`, `/e/:typeId/:projectId` — lieux et route éditeur J1.

Les données UI, textes FR/EN et tokens de l’interface J1 sont dans `src/registry/` et `src/tokens/tokens.css`. Les sources de maquettes v4.1 sont archivées dans `design/maquettes-v4.1-sources/`. Les déclinaisons du logo, favicon et icônes PWA se trouvent dans `public/assets/brand/`.

## Vérification

```sh
npm run check:registry
npm run lint
npm test
npm run build
```

Le build peut émettre un avertissement sur la taille des chunks du studio CopilotKit. Les tests d’agents existants emploient des réponses mockées; aucun secret n’est nécessaire.

## État du jalon J1

J1 n’est pas déclaré visuellement validé : consulter `J1-COMPARISON.md` pour les différences qui restent, et `J1-REPORT.md` pour les contrôles réellement exécutés. Aucune capture côte à côte n’est revendiquée.
