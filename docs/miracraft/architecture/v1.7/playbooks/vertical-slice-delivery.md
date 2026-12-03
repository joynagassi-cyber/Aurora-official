# Playbook — Livrer une tranche verticale vérifiable

- **Déclencheur :** un parcours prioritaire est choisi pour un studio ou un domaine transversal.
- **Résultat attendu :** un utilisateur réalise un parcours complet, de l'entrée au résultat sauvegardé, rouvert et contrôlé.
- **Responsable :** Product Owner et responsable du domaine ; validation par QA et utilisateur cible.
- **Entrées :** cas d'usage, document natif, fixtures, critères, décisions prises et environnement de test.
- **Sorties :** tranche utilisable, résultats de tests, mesures, limites et décision sur le prochain incrément.

## Prérequis

- Un seul cas d'usage et un seul résultat livrable ont été choisis.
- Les permissions, données de test et dépendances sont disponibles.
- La version du schéma et les formats testés sont identifiés.

## Procédure

1. Définir l'utilisateur, le contexte, le document d'entrée et le résultat attendu.
2. Lister précisément les fonctions incluses, différées et hors périmètre.
3. Épingler une révision source et les ressources de test.
4. Implémenter le point d'entrée utilisateur le plus simple.
5. Implémenter le modèle natif et les opérations ; ne pas conserver seulement un rendu aplati si le besoin exige l'édition.
6. Ajouter la sauvegarde, la fermeture et la réouverture ; comparer la structure attendue.
7. Ajouter Undo/Redo uniquement pour les opérations dont l'inversion est définie et testée.
8. Ajouter les permissions et l'isolation sur le parcours.
9. Ajouter import/export seulement si le cas d'usage en dépend ; préciser les pertes.
10. Exécuter les tests d'acceptation, d'erreur et de reprise.
11. Mesurer les caractéristiques qualité pertinentes avant de fixer un seuil.
12. Faire essayer la tranche à un utilisateur cible et consigner les blocages.

## Vérification finale

Le parcours est terminé sans intervention non prévue ; le document reste éditable après réouverture ; les permissions sont respectées ; les résultats et limites sont prouvés.

## Retour arrière / reprise

Si la sauvegarde, la migration ou l'export corrompt le document, ne pas promouvoir la tranche ; restaurer la fixture/snapshot contrôlé et corriger l'opération.

## Escalade

Si le parcours nécessite une capacité différée, réduire le cas ou faire approuver explicitement l'extension de périmètre.
