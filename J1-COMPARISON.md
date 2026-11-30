# J1 — comparaison des vues aux maquettes v4.1

Références locales : `design/maquettes-v4.1-sources/` (27 fichiers HTML + `INDEX.md`). La comparaison ci-dessous porte sur les structures et règles CSS des HTML sources et sur les composants de l’application. Elle **n’est pas une comparaison de captures rendues** : aucun navigateur automatisé n’est installé dans l’environnement et aucune capture côte à côte n’a été produite.

## Accueil — `03-Accueil-desktop.html` et `20-Mobile-Accueil.html`

- **Maquette :** shell Aurora sur fond mesh, rail de 88 px, panneau intérieur noir avec bordure/liseré et ombre ; titre centré au dégradé Aurora ; champ de demande au contour dégradé ; points de départ organisés en quatre groupes ; section « Reprendre ».
- **Implémenté dans cette correction :** tokens partagés pour le mesh, le panneau inset, le gradient signature, le rail et l’échelle de tailles ; panneau de contenu desktop et rail alignés sur les dimensions visibles ; titre gradient ; champ de demande plus proche du motif source ; retrait du breadcrumb `Aurora / Workspace`, de l’aide redondante, de la numérotation `01`/`02` et des liens « Voir tout » ; raccourcis limités aux six types du hub, issus du registre.
- **Écart restant :** le contenu des points de départ reste une grille simple de types plutôt que les quatre groupes interactifs exacts de la maquette ; la disposition mobile n’a pas été vérifiée en navigateur ni capturée.

## Hub Projets — `04-Hub-Projets.html`

- **Maquette :** sous-navigation Projets de 232 px, recherche, titre « Récents », filtres, vignettes 140 px et menu Créer ancré près du rail. Le menu contient d’abord le champ agent, ensuite « OU CHOISISSEZ UN TYPE », six types distincts puis « Ou partir d’un modèle → ».
- **Implémenté dans cette correction :** sous-navigation Projets, recherche réelle sur le titre, filtres construits depuis les six ID ordonnés dans `creation-types.json`, menu Créer accessible ouvert par l’action du rail, ordre et structure demandés, lien Modèles, menu de six choix avec LogoMotion et Animation distincts. Les pastilles de types utilisent `--au-grad-types` sur la base sombre demandée. Filtres, libellés et ordre utilisent le registre ; textes d’interface FR/EN sont dans `i18n.json`.
- **Écart restant :** le menu est déclenché par l’action Créer (il n’est pas affiché en permanence comme dans la capture-source) ; le contenu et le style des vignettes projets restent plus génériques que les exemples du HTML.

## Création mobile — `21-Mobile-Creer.html`

- **Maquette :** menu/modal mobile et points de création réorganisés pour petit écran.
- **Implémenté dans cette correction :** menu adaptatif en panneau inférieur, voile de fond, fermeture par Échap et clic extérieur, boucle de focus mobile et retour du focus ; le champ agent est le premier contrôle, puis les six types et le lien modèles.
- **Écart restant :** aucune comparaison par capture à la largeur mobile de référence ; les dimensions exactes et les comportements tactiles demandent un passage navigateur.

## Choisir un modèle — `05-Choisir-un-modele-desktop.html`

- **Maquette :** vue de sélection de modèles et de catégories, distincte du catalogue de formats.
- **État actuel :** `/modeles` affiche encore le catalogue de formats du registre. Son breadcrumb numéroté a été retiré et son libellé workspace corrigé.
- **Écart restant :** la page n’est pas encore reproduite depuis la maquette `05`; ne pas la considérer comme validée visuellement.

## Marque — `01-Details-de-marque.html`

- **Maquette :** détails de la signature (dégradé et couleurs), du halo du logo, de la typographie et des effets verre.
- **État actuel :** `/marque` garde une présentation de kit de marque en cartes et états « bientôt ». La numérotation parasite a été retirée et le shell global a été rapproché de la source.
- **Écart restant :** la composition de la vue ne correspond pas encore aux quatre panneaux de la maquette `01`; à corriger/valider avant validation visuelle générale de J1.

## Système et registre — `00-Systeme-de-navigation.html`, `02-identite-et-degrade.html`

- **Implémenté :** `Icon.tsx` regroupe les SVG inline, traits outline en 1.8 et extrémités/jonctions arrondies ; gradients et dimensions répétées sont centralisés dans `tokens.css` ; menu et raccourcis synchronisés avec `creation-types.json` ; étiquette workspace « Workspace / Aurora » ; les exemples de projets seed portent `data-simulated="true"` et un libellé traduit « (simulé) ».
- **Écart restant :** l’asset Aurora depuis Drive est maintenant intégré au rail, à l’en-tête mobile, au favicon et aux icônes PWA. Les exports multi-tailles figurent sous `public/assets/brand/`; il reste à vérifier leur rendu dans un navigateur et dans les captures comparatives.

## Décision J1

Les corrections structurelles demandées au sujet du workspace, du thème, du gradient d’icônes, des icônes outline, de la langue par défaut, du menu Créer et des ajouts `01`/`View all` ont été appliquées. **J1 n’est pas déclaré visuellement validé** : les vues Modèles et Marque restent éloignées de leurs références et aucune capture côte à côte ni vérification visuelle réelle en navigateur n’a été exécutée. Aucun travail J2 ne doit commencer avant ce contrôle et la résolution des écarts listés.
