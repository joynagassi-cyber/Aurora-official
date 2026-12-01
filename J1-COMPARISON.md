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

`/modeles` reprend maintenant la structure de la source `05` : navigation de modèles, sous-catégories, sélecteur 3:4 / 1:1 / 9:16 / A5, vignettes stylisées et barre de sélection en pied. Les contrôles de groupe sont interactifs et la sélection du ratio/formulaire est transmise au Studio; le paramètre de modèle n’est pas encore appliqué comme un document dans le canvas. La comparaison reste structurelle : aucune capture du rendu dans un navigateur n’a été confrontée à la maquette.

## Marque — `01-Details-de-marque.html`

`/marque` reprend maintenant les principaux panneaux de la source : gradient signature et palette complète des huit couleurs, logo avec/sans halo, échelle typographique Inter et surfaces pleines. Les traitements verre ont été retirés à la demande de l’utilisateur. Les libellés sont bilingues et la composition se replie sur mobile. Le logo Aurora issu de Drive est intégré au shell, favicon et icônes PWA; exports sous `public/assets/brand/`. Il reste à comparer le rendu réel aux dimensions/captures de référence dans un navigateur.

## Après fusion de main

- Le choix de résolution est de garder le shell J1 à `/` ; `/studio` et `/creer` ouvrent le Studio Canvas préexistant sur `main`. `/butterfly` isole l’avatar et présente ses états/journal comme simulés.
- `/api/copilotkit` et `/api/agnes/background` sont bloqués à `503` dans Vite et le serveur de production tant que l’authentification et les quotas par utilisateur ne sont pas implémentés.
- L’éditeur J1 `/e/:typeId/:projectId` reste une vue provisoire.

## Phase suivante — rapprochement des écrans Modèles et Marque

- `/modeles` filtre maintenant les quatre modèles visuels selon la catégorie/sous-catégorie; les familles pas encore disponibles sont explicitement désactivées. Catégories et formats exposent leur état via `aria-pressed`.
- Le choix du modèle et du format est transmis au Studio comme intention de démarrage, consommé par le canvas puis retiré de l’URL. Le modèle instancie des calques texte/formes éditables et les dimensions choisies (A3, carré, story ou A5); le choix vierge conserve le format et ouvre un canvas vide.
- `/marque` présente le dégradé Aurora canonique, ses huit couleurs (cyan, azur, bleu, indigo, violet, magenta, rose, orange), deux traitements du logo, une hiérarchie Inter et des exemples de surfaces opaques, en français et anglais avec une disposition responsive. Les effets verre sont retirés.
- Vérifications après ces changements : registre, lint, tests et build PASS; chaque combinaison des 4 modèles × 4 formats a été validée contre le schéma du document canvas.

## Décision et validation restante

Le workspace, thème, gradient, icônes, locale initiale, menu Créer et retraits des ajouts non maquettés ont été traités structurellement. L’application du modèle, les filtres et leur état accessible sont maintenant raccordés au canvas et aux contrôles. Les écarts majeurs de composition Modèles/Marque ont été réduits, mais **J1 n’est toujours pas visuellement validé** : capture du navigateur, comparaison côte à côte, tests clavier et vérification interactive FR/EN/persistance restent à faire.
