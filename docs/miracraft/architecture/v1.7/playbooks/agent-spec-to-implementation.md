# Playbook — Transformer une spécification en tranche de développement

- **Déclencheur :** une spécification est approuvée pour implémentation et les décisions bloquantes sont prises.
- **Résultat attendu :** un lot de tâches limité qu'un agent ou développeur peut construire et vérifier sans inventer les règles métier.
- **Responsable :** développeur/agent d'implémentation ; validation par le responsable produit/technique.
- **Participants :** responsable du moteur, QA, sécurité ou design selon le périmètre.
- **Entrées :** spécification, critères, ADR, contrats, fixtures et accès nécessaires.
- **Sorties :** code, tests, rapport d'exécution, références de preuve et documentation mise à jour.

## Prérequis

- Spécification lue intégralement, statut identifié et documents dépendants ouverts.
- ADR bloquants identifiés ; aucune décision technique manquante n'est supposée.
- Critères d'acceptation, données d'exemple et scénarios d'erreur disponibles.

## Procédure

1. Identifier le parcours utilisateur et le résultat observable.
2. Extraire les exigences et conserver leurs identifiants ; ne pas inventer de critères.
3. Lister les dépendances : document natif, opérations, permissions, ressources, jobs, événements et interfaces.
4. Vérifier les décisions ; si un ADR bloquant est ouvert, préparer les options avant le code.
5. Dessiner une tranche verticale comprenant point d'entrée, logique, données, moteur et test.
6. Écrire le plan de test : nominal, erreur, permissions, reprise et migration si applicable.
7. Implémenter le minimum utile ; laisser les capacités différées de côté.
8. Exécuter les tests et conserver code retour, environnement, versions et rapports.
9. Mettre à jour spécification, changelog, liens vers code, tests et limites connues.
10. Vérifier que le moteur reste propriétaire du document natif et que l'IA ne contourne pas Operation System.

## Vérification finale

Chaque exigence de la tranche possède un statut `pass`, `fail`, `blocked`, `not-tested` ou `not-applicable` avec une preuve ou une raison.

## Retour arrière / reprise

Pour une migration ou une mutation de données, appliquer la procédure de rollback documentée. Si aucun rollback fiable n'existe, arrêter avant l'effet irréversible et demander validation explicite.

## Escalade et arrêt sûr

Arrêter si l'implémentation exige une permission implicite, une conversion avec perte non déclarée, une décision ouverte irréversible ou un comportement non spécifié touchant propriété/données.
