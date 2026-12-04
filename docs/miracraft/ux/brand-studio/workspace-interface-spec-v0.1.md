# Brand + Graphic Studio — spécification d’interface de travail v0.1

**Statut :** brouillon de cadrage produit, établi à partir des choix exprimés par la propriétaire. À valider avant tout code d’interface. Ce document n’est ni une maquette validée, ni le résultat d’une étude utilisateur.

**Portée :** l’espace de création partagé par les entrées Brand Studio et Graphic Studio. Cette spécification porte sur la structure, les contrôles et les interactions du canvas, pas sur la réalisation technique.

## 1. Décisions confirmées

| Sujet | Décision |
|---|---|
| Entrées produit | Brand Studio et Graphic Studio restent deux entrées distinctes. |
| Éditeur | Les deux entrées ouvrent un éditeur commun. |
| Organisation | Les créations et formats sont des pages / plans de travail d’un même projet. |
| Parcours prioritaire | Créer une identité, puis produire des visuels Graphic qui la réutilisent. |
| Canvas | Plusieurs formats; choix du défilement horizontal ou vertical. |
| Disposition initiale | Canvas au centre, conversation en panneau flottant en bas. |
| Panneau de conversation | Flottant, déplaçable et repliable. |
| Outils | Barre d’outils persistante et panneau de propriétés adapté à l’objet ou au calque sélectionné. |
| Pages | Rail vertical de vignettes sur le côté gauche. |
| Taille du plan de travail | Commandes dans l’en-tête; dimensions saisissables dans plusieurs unités (au minimum px et cm; autres unités à préciser). Les dimensions choisies sont enregistrées au fur et à mesure. |
| Affichage | Thème clair ou noir/OLED. |
| Appareils | Interface responsive pour tous les écrans. |
| Aide de l’agent | Une modification proposée sur un calque est prévisualisée; la personne l’accepte ou la refuse avant application. |

## 2. Architecture de l’écran proposée

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ En-tête : projet · mode Brand/Graphic · dimensions/unités · sauvegarde   │
├────────────┬────────────────────────────────────────────┬────────────────┤
│ Pages      │ Barre d’outils                             │ Propriétés     │
│ / plans    ├────────────────────────────────────────────┤ contextuelles  │
│ de travail │                                            │ si activées    │
│            │            Canvas / plan actif             │                │
│            │                                            │                │
│            ├────────────────────────────────────────────┤                │
│            │ Chat flottant, déplaçable / repliable      │                │
└────────────┴────────────────────────────────────────────┴────────────────┘
```

Le schéma exprime les zones fonctionnelles, pas une mesure définitive. La conversation ne remplace pas le canvas et ne constitue pas un simple réglage de position : elle sert à demander, discuter et examiner des changements apportés au travail.

### En-tête

- Identifier le projet et l’entrée active (Brand ou Graphic).
- Donner accès aux dimensions du plan actif et à l’unité de mesure.
- Permettre de passer entre formats proposés et dimensions personnalisées; détails de l’interaction à confirmer.
- Montrer clairement l’état de sauvegarde des changements.
- Donner accès au thème clair / noir-OLED et au choix du défilement horizontal / vertical, possiblement via les préférences d’affichage.

### Rail de pages

- Vignettes verticales des pages/plans du projet, sélectionnables.
- Les pages doivent rester associées à leur nom et format.
- Ajout, copie, renommage, réorganisation et suppression sont des actions candidates à valider; suppression avec confirmation/restauration à définir.
- L’espace Brand et les pages Graphic se trouvent dans ce même projet, sans exiger une exportation ou une recréation manuelle de chaque élément de marque.

### Canvas et barre d’outils

- Une page/plans de travail actif au centre; contrôle de zoom et accès au format à définir dans le wireframe détaillé.
- Barre stable pour les outils d’édition; propriétés contextuelles quand un objet ou un calque est sélectionné.
- Le changement de défilement (horizontal ou vertical) ne doit pas modifier silencieusement la taille du document.
- Les tailles et l’unité sélectionnées sont persistées au fur et à mesure. La règle de sauvegarde du contenu et la conservation hors connexion ne sont pas encore spécifiées.

### Conversation

- Panneau flottant en bas par défaut, déplaçable et repliable.
- Le panneau ne doit pas masquer durablement la zone d’édition; son ouverture, sa fermeture et son déplacement doivent être explicites et réversibles.
- Une demande de modification doit être reliée à la page et au(x) calque(s) concerné(s), et non traitée comme un brief détaché du canvas.

### Propriétés contextuelles

- Montrer les réglages utiles à la sélection courante, plutôt qu’un formulaire permanent générique.
- La liste des propriétés dépendra des objets retenus (texte, forme, image, éléments d’identité, etc.) et reste à détailler.

## 3. Parcours prioritaire

1. La personne entre par **Brand Studio** ou **Graphic Studio**; l’éditeur partagé s’ouvre dans le contexte correspondant.
2. Elle ouvre ou crée un projet qui contient des pages/plans de travail.
3. Elle ajoute ou sélectionne une page dans le rail.
4. Elle définit le format et les unités depuis l’en-tête; le choix est enregistré au fur et à mesure.
5. Elle travaille directement sur le canvas avec la barre d’outils et les propriétés contextuelles.
6. Si elle ouvre le chat flottant, elle peut demander une proposition ou une modification liée au travail sélectionné.
7. Toute modification d’un calque est présentée en prévisualisation avec des actions explicites **Accepter** et **Refuser**. L’état antérieur ne doit pas être remplacé avant acceptation.
8. Elle poursuit sur des pages Graphic du même projet, en réutilisant l’identité créée.

La terminologie des actions et les étapes exactes restent à tester; le parcours ci-dessus est une structure de travail, pas une promesse de capacité déjà implémentée.

## 4. États importants à spécifier

- Projet sans page : proposer de créer ou choisir un format, sans canvas trompeusement déjà rempli.
- Projet en cours de sauvegarde / sauvegardé / sauvegarde échouée : état visible et action de reprise; préserver les changements en cas d’erreur.
- Chat replié / ouvert / déplacé : accès prévisible pour le rouvrir.
- Aucun objet sélectionné / objet sélectionné : propriétés contextuelles cohérentes.
- Proposition de l’agent en attente : montrer les différences sans les appliquer; accepter ou refuser explicitement.
- Réponse ou service agent indisponible : expliquer l’indisponibilité sans inventer une réponse ni simuler une génération.
- Changement de format ou d’unité : préciser l’effet sur le plan de travail et sur son contenu avant de l’appliquer.
- Vue mobile ou étroite : préserver l’accès au canvas, aux dimensions, aux pages et au chat, sans supposer que la disposition bureau peut simplement être réduite.

## 5. Garanties IA et données

L’interface pourra être spécifiée autour d’un agent de création, mais le service IA ne doit pas être activé avant :

1. une authentification côté serveur;
2. une identité et un historique de conversation isolés par utilisateur;
3. des quotas appliqués côté serveur.

Pas de transmission de brief ou de contenu à un service IA externe avant que ces prérequis soient satisfaits. Les modifications d’agent doivent rester proposées et soumises à l’acceptation explicite de la personne.

## 6. Principes visuels provisoires

- Concevoir une surface de travail lisible avant d’ajouter du chrome ou des panneaux décoratifs.
- Donner un rôle fonctionnel à chaque barre, séparation et contrôle.
- Préserver le contenu du projet comme élément visuel principal; le chat et les propriétés doivent rester secondaires mais faciles à atteindre.
- Définir les choix typographiques, couleurs, densité et caractère de marque dans une passe visuelle distincte; ne pas les déduire de composants génériques.
- Prévoir dès la conception l’usage au clavier, les états de focus visibles, le contraste, le mouvement réduit et les largeurs d’écran étroites.

Ces principes sont une direction de travail, pas une direction artistique finale.

## 7. Questions ouvertes avant wireframe final

1. **Unités :** quelles unités supplémentaires à px et cm (mm, pouces, autres) sont nécessaires ? Une dimension physique doit-elle aussi enregistrer une résolution/DPI pour l’export ?
2. **Redimensionnement :** quand une page change de dimensions, le contenu reste-t-il à l’échelle, est-il recadré, ou la personne choisit-elle entre ces résultats ?
3. **Persistance :** « enregistré au fur et à mesure » s’applique-t-il aux dimensions seulement ou à tout le projet ? Un état hors ligne est-il attendu ?
4. **Responsive :** sur téléphone, attend-on l’édition complète, une édition simplifiée ou seulement la consultation ? Comment le rail de pages, les propriétés et le chat s’y organisent-ils ?
5. **Modes Brand / Graphic :** comment rendre visible le mode actif et laisser passer de l’un à l’autre dans un projet sans perdre la page sélectionnée ?
6. **Pages :** quelles actions de page doivent être dans la première tranche, et faut-il des groupes ou uniquement une liste simple ?
7. **Export et partage :** quels formats, tailles et actions de sortie appartiennent à cette spécification initiale ?
8. **Identité visuelle :** quelles références de marque, couleurs ou interfaces existantes doivent guider le style final, au-delà du choix clair / noir-OLED ?

## 8. Hors périmètre de cette version

- Implémentation React, styles ou nouveaux composants.
- Activation de l’agent côté serveur.
- Choix final d’une direction artistique sans validation.
- Déclaration de tests utilisateurs ou de validation qui n’ont pas eu lieu.
- Définition des formats d’export, des permissions de partage ou de la stratégie de stockage sans décision explicite.
