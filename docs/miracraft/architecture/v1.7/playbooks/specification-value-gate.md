# Playbook — Décider si une spécification ou un système mérite d'exister

- **Déclencheur :** proposition d'un nouveau domaine, module, moteur, service, mécanisme ou document.
- **Résultat attendu :** décision `keep`, `merge`, `simplify`, `defer` ou `remove`, avec gain attendu, coût évité et preuve nécessaire.
- **Responsable :** Product Owner pour la valeur ; architecte pour les frontières ; responsable du domaine pour l'exécution.
- **Entrées :** besoin utilisateur, architecture existante, métriques ou retours disponibles, standards pertinents et coûts estimés.
- **Sorties :** fiche courte de décision, modification de la spécification et ADR si nécessaire.

## Procédure

1. Décrire le résultat utilisateur ou opérationnel en une phrase sans nommer la solution.
2. Identifier qui utilise la capacité, dans quel parcours et à quelle fréquence attendue (si connue).
3. Décrire le coût actuel ou le problème si la capacité n'existe pas ; distinguer fait, hypothèse et intuition.
4. Chercher si une capacité existante couvre déjà le besoin ; vérifier les doublons de données, responsabilité, API et cycle de vie.
5. Comparer au moins une solution plus simple : fonction, module, tâche de fond, règle manuelle ou intégration existante.
6. Déterminer le plus petit résultat qui peut être livré et mesuré.
7. Définir un critère d'acceptation et la preuve qui permettra de l'évaluer.
8. Identifier le coût de construction, d'exploitation, de support, de sécurité et de migration.
9. Décider : conserver, fusionner, simplifier, différer ou supprimer.
10. Si différé, noter le déclencheur concret qui permettra de réexaminer le sujet.

## Questions d'arrêt

- Aucun utilisateur ou rôle ne peut être nommé.
- Aucun problème ou gain n'est observable.
- Le besoin est déjà couvert sans défaut démontré.
- La sophistication coûte plus qu'une solution simple sans avantage mesuré.
- Les droits, données ou effets secondaires sont impossibles à contrôler.

## Preuves à conserver

Cas utilisateur, mesure de départ, retour utilisateur, benchmark, test de prototype, estimation de coût ou référence externe primaire. Un avis de modèle ne constitue pas une preuve indépendante.
