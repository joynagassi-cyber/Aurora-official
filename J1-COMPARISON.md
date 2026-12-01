# J1 — comparaison des vues aux maquettes v4.1

Références locales : `design/maquettes-v4.1-sources/` (27 HTML + `INDEX.md`). La comparaison ci-dessous porte sur structures et styles sources; ce n’est pas une comparaison de captures rendues. Aucun navigateur de capture n’est installé dans l’environnement.

## Accueil — `03-Accueil-desktop.html` et `20-Mobile-Accueil.html`

- **Maquette :** shell Aurora sur mesh, rail 88 px, panneau intérieur noir avec bordure/liseré et ombre ; titre gradient ; prompt avec contour gradient ; points de départ regroupés ; section « Reprendre ».
- **Implémenté :** tokens mesh/inset/gradient, rail/panneau ajustés, titre gradient, prompt, retrait du breadcrumb redondant, numéros `01`/`02` et « Voir tout »; raccourcis six types via registre.
- **Écart restant :** points de départ sous forme de grille générique plutôt que quatre groupes interactifs ; le mobile n’a pas été comparé visuellement.

## Projets — `04-Hub-Projets.html`

- **Maquette :** sous-navigation 232 px, recherche, filtres et vignettes ; menu Créer avec champ agent d’abord, titre « OU CHOISISSEZ UN TYPE », six types distincts, puis lien modèles.
- **Implémenté :** sous-navigation/recherche, types ordonnés depuis `creation-types.json`, menu accessible selon la structure demandée, dégradé signature sur fond sombre. « Workspace / Aurora » remplace l’espace d’exemple.
- **Écart restant :** les vignettes et l’affichage de projets restent génériques; le menu s’ouvre par l’action Créer et non en permanence comme dans la capture-source.

## Menu mobile — `21-Mobile-Creer.html`

- **Implémenté :** panneau inférieur, voile, fermeture Échap/clic extérieur, focus trap mobile et retour du focus.
- **Écart restant :** aucune capture comparée à la largeur de référence; dimensions tactiles à valider dans un navigateur.

## Modèles — `05-Choisir-un-modele-desktop.html`

`/modeles` présente toujours le catalogue de formats du registre et non la composition de sélection de modèles de la source `05`. Le breadcrumb numéroté a été retiré. **Écart visuel majeur restant.**

## Marque — `01-Details-de-marque.html`

La source montre les panneaux signature/couleurs, halo du logo, typographie et effets verre. `/marque` conserve une grille de cartes du kit de marque. **Écart visuel majeur restant.** Le logo Aurora issu de Drive est maintenant intégré au shell, favicon et icônes PWA; exports sous `public/assets/brand/`.

## Après fusion de main

- Le choix de résolution est de garder le shell J1 à `/` ; `/studio` et `/creer` ouvrent le Studio Canvas préexistant sur `main`. `/butterfly` isole l’avatar et présente ses états/journal comme simulés.
- `/api/copilotkit` et `/api/agnes/background` sont bloqués à `503` dans Vite et le serveur de production tant que l’authentification et les quotas par utilisateur ne sont pas implémentés.
- L’éditeur J1 `/e/:typeId/:projectId` reste une vue provisoire.

## Décision

Le workspace, thème, gradient, icônes, locale initiale, menu Créer et retraits des ajouts non maquettés ont été traités structurellement. **J1 n’est pas visuellement validé** : Modèles/Marque s’écartent des sources; captures côte à côte, tests clavier et vérification interactive FR/EN restent à faire.
