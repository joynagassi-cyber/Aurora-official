# Complément responsive — Brand + Graphic Studio v0.2

**Statut :** complément de cadrage issu du retour sur une capture autour de 930 px; à valider. Il ne constitue ni une validation d’usage ni une approbation définitive du design system.

**Référence :** `workspace-interface-spec-v0.1.md`. Le document source Design System v1.0 mentionné dans le brief n’est pas présent dans ce checkout; ces règles sont donc consignées ici sans modifier ni prétendre remplacer cette source.

## Règles pour les largeurs contraintes

- **Rail global :** 80 px afin que les libellés restent accessibles. Les libellés longs peuvent être tronqués avec ellipsis, jamais superposés.
- **Rail des pages :** 80 px à partir de 900 px; toutes les pages restent atteignables au clavier et l’ordre peut aussi être modifié sans glisser-déposer.
- **Canvas :** colonne centrale extensible; à partir de 900 px, conserver une hauteur utile minimale de 240 px. Le viewport ne doit pas réduire le plan de travail à un bandeau; le niveau de zoom initial est « ajuster à la page » et se recalcule à l’ouverture d’une page ou au redimensionnement du viewport. Le zoom manuel reste ensuite respecté jusqu’au prochain redimensionnement ou changement de page.
- **Disposition intermédiaire (900–1279 px) :** rail de pages + outils + canvas extensible; propriétés dans un tiroir contextuel plutôt que dans une colonne réservée en permanence. L’agent est empilé sous le canvas et sa position effective est centrée à cette largeur; une position latérale mémorisée est restaurée lorsque la largeur permet une vraie colonne latérale.
- **Agent centré :** activité au-dessus, puis champ de saisie pleine largeur, contenu limité à 720 px et centré. Le flux d’activité est limité à environ trois lignes (4,5 rem). La conversation latérale reste réservée aux positions gauche/droite lorsque l’espace le permet.
- **En-tête :** les contrôles se contractent sans chevauchement, selon cet ordre de priorité : nom de projet tronqué; sélecteur Brand/Graphic; dimensions; annuler/rétablir; sauvegarde (icône seule avec nom accessible et info-bulle); Propriétés; Partager. Les contrôles secondaires perdent leur libellé avant ces éléments prioritaires.
- **Canvas et défilement :** conteneur du canvas sans débordement visuel; le viewport conserve le défilement nécessaire aux niveaux de zoom supérieurs à « ajuster ». Barres de défilement fines et discrètes, sans boutons/flèches natifs visibles. Le damier n’est réservé qu’aux zones réellement transparentes; aucune texture de damier derrière un plan opaque.
- **Actions :** bouton d’envoi sur le jeton d’action (`--mc-action-bg` / `--mc-action-fg`), carré de 40 px, flèche orientée à l’inverse de la version initiale. L’anneau `MiraRing` est invisible au repos et révèle un arc d’environ 38 % au focus ou pendant une action, sans halo diffus.
- **Repères et icônes :** titres de panneau sur une seule ligne avec ellipsis; chaque commande icon-only conserve `aria-label` et info-bulle. Annuler/rétablir et réglages/propriétés/position de l’agent ont des pictogrammes distincts; les menus de page utilisent une icône « plus » explicite plutôt qu’un chevron isolé.

## Vérification attendue

Vérifier les parcours et l’absence de chevauchement à 360 px, 600 px, 900 px, environ 930 px, 1279 px et 1280 px; parcourir au clavier les pages, l’en-tête, les propriétés et l’agent. Les mesures de contraste et toute revendication WCAG restent conditionnées à un audit distinct.
