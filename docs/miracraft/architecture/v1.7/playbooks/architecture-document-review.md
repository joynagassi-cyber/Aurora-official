# Playbook — Revoir une spécification ou une architecture

- **Déclencheur :** création ou modification d'une spécification, d'un contrat, d'un modèle natif ou d'une frontière de module.
- **Résultat attendu :** décision `keep`, `simplify`, `split`, `merge`, `defer`, `rewrite` ou `remove`, avec justification et actions assignées.
- **Responsable :** architecte ou référent du domaine ; approbation par Product Owner pour les décisions de périmètre.
- **Participants :** développeur du domaine, designer/PM concerné, sécurité ou opérations si le changement les touche.
- **Entrées :** document source, parent, dépendances, ADR, cas d'usage, référentiels applicables.
- **Sorties :** document corrigé, décision, ADR si nécessaire, mise à jour du changelog et preuves.

## Prérequis

- Accès aux sources primaires et aux documents liés.
- Une copie/version contrôlée des fichiers à modifier.
- Identité du lecteur et résultat utilisateur attendus.

## Procédure

1. Lire le document source, son parent, ses dépendances et les ADR associés.
2. Nommer le problème utilisateur ou le besoin d'ingénierie résolu ; si aucun n'existe, proposer suppression ou différé.
3. Vérifier si la responsabilité, les données, le cycle de vie ou l'interface sont réellement distincts des autres domaines.
4. Comparer avec les mécanismes existants du produit et les pratiques industrielles utiles ; ne retenir un standard que pour sa partie applicable.
5. Vérifier le statut et la version sur la source primaire ; enregistrer la date et l'édition.
6. Rechercher une solution plus simple : fonction interne avant API, module avant service, registre statique avant plugin, table relationnelle avant base spécialisée, mono-agent avant multi-agent.
7. Identifier les cas d'échec, permissions, isolation, coût récurrent, effets irréversibles et limites de compatibilité.
8. Classer chaque énoncé : retenu, proposé, à décider, différé, implémenté avec preuve ou remplacé.
9. Écrire les critères observables et leur méthode de vérification ; ne pas présenter une exigence comme un test passé.
10. Créer ou actualiser un ADR uniquement si le choix est coûteux, risqué, externe, difficile à inverser ou modifie plusieurs frontières.
11. Mettre à jour parent/enfant, index, glossaire, changelog et références.
12. Exécuter `python tools/verify_docs.py` et résoudre les erreurs bloquantes.

## Vérification finale

- Le lecteur peut-il identifier quoi faire, avec quelles entrées et quel résultat ?
- Le document dit-il ce qui est hors périmètre et ce qui reste ouvert ?
- Existe-t-il une option plus simple offrant le même résultat ?
- Chaque critère renvoie-t-il à un test ou à une revue déterminable ?

## Retour arrière / reprise

Si une réécriture retire une exigence nécessaire ou crée une référence cassée, restaurer la dernière version contrôlée, corriger le changement et enregistrer la différence dans le changelog.

## Escalade et arrêt sûr

Arrêter la revue et ouvrir un ADR si les sources se contredisent, si le choix touche la propriété des données, les permissions, la sécurité, une migration irréversible ou un coût majeur non estimé.
