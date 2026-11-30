# Aurora frontend — rapport J1

## Portée du jalon

J1 reste Shell & lieux uniquement. Le menu Créer est intégré au shell et les vues `/creer` et `/e/:typeId/:projectId` restent provisoires : aucun développement J2/J3 n’est annoncé ici.

## Modifications de cette passe

- Les références d’organisation d’exemple et les initiales fictives ont été retirées de l’interface ; l’espace affiche « Workspace / Aurora ». Le logo Aurora transparent trouvé sur Drive est désormais l’asset réel de l’en-tête et du rail.

- Les 27 sources HTML v4.1 sont copiées dans `design/maquettes-v4.1-sources/` et peuvent être consultées dans le workspace.
- Le logo transparent Aurora a été récupéré depuis Drive et décliné en PNG/WebP responsive, tailles d’icônes 16–512 px, favicon ICO multi-résolution, Apple touch icon et icônes PWA standard/maskable. Inventaire dans `public/assets/brand/README.md`. La source étant raster, aucun faux SVG n’a été créé.
- Tokens sombres repris des sources : fond mesh `#0A0A22`, surfaces inset et verre, bordures, rayons, ombres, dimensions shell et gradient signature `--au-grad-types`.
- Le rail est ajusté à 88 px ; panneau intérieur desktop à rayon 24 px et effets de profondeur de la source.
- Texte d’espace « Workspace / Aurora » ; français reste la langue initiale, EN reste persisté, et l’attribut HTML `lang` suit la langue sélectionnée.
- Les six types visibles du menu sont ordonnés par `createMenuTypeIds` dans `src/registry/creation-types.json`. Le champ agent précède le titre de choix de type, les six choix (LogoMotion / Animation distincts) puis le lien Modèles. Les SVG outline sont regroupés dans `src/components/ui/Icon.tsx`.
- Ajout d’une sous-navigation et d’une recherche titre dans Projets ; suppression des numéros de section et des liens « Voir tout » de l’accueil. Les projets de démonstration portent leur marqueur simulé et une mention traduite.
- Les écarts par vue et les limites sont consignés dans `J1-COMPARISON.md`.

## Contrôles exécutés

- `npm run check:registry` — PASS : lieux, sept types conservés dans le registre, six types ordonnés du menu, formats, clés FR/EN, tabbar et IDs.
- `npm run lint` — PASS.
- `npm run build` — PASS : `tsc -b` et build Vite.
- Le manifeste PWA référence quatre icônes existantes ; HTTP `200` pour les pages principales, les routes provisoires, les exports logo WebP/PNG, le favicon et le manifeste.
- Smoke test HTTP contre le serveur Vite — `200` pour `/`, `/projets`, `/modeles`, `/marque`, `/creer` et `/e/graphics/demo-story`. Cela vérifie le fallback SPA et non le rendu/chargement des vues.
- Aucun test clavier manuel, basculement FR/EN en navigateur, test de persistance après rechargement, capture ou comparaison pixels côte à côte n’a été exécuté dans cette passe. Ces contrôles ne sont donc pas revendiqués.

## Statut

**J1 non validé visuellement.** La fidélité reste incomplète notamment pour les vues Modèles et Marque. Le logo est maintenant intégré, mais l’affichage n’a pas été comparé en capture navigateur. Consulter `J1-COMPARISON.md` avant la suite. Ne pas démarrer J2 tant que les écarts et preuves visuelles ne sont pas traités.
