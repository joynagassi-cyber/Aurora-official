# Playbook — Définir et livrer le MVP d'un studio

- **Déclencheur :** un studio est prioritaire et son premier cas d'usage doit être rendu utilisable.
- **Résultat attendu :** une personne termine une création simple, la sauvegarde, la rouvre, la modifie et l'exporte sans perdre le modèle natif.
- **Responsable :** Product Owner et responsable du moteur ; revue par architecte et utilisateur cible.
- **Participants :** développeur moteur, designer, QA ; sécurité si import, code ou partage.
- **Entrées :** fiche studio, contrat commun, cas d'usage, fichier(s) de test et décisions bloquantes.
- **Sorties :** périmètre MVP, modèle natif minimal, opérations exposées, tests et limites.

## Prérequis

- Lire la fiche du studio, le contrat commun, Operation System, ressources, QA et ADR liés.
- Nommer le type de document natif choisi pour la tranche.
- Définir un jeu de fichiers/documents de test représentatif et dont les droits sont connus.
- Lister fonctions incluses, différées et explicitement hors périmètre.

## Procédure

1. Décrire le cas utilisateur et le livrable final en une phrase.
2. Définir le document natif minimal : objets, relations, identifiants stables et version de schéma.
3. Décrire interactions indispensables et états d'erreur du studio.
4. Déclarer les opérations natives utiles et leurs préconditions.
5. Faire créer une création manuellement avant d'ajouter l'assistance IA.
6. Sauvegarder, fermer et rouvrir le document ; comparer sa structure et non seulement l'aperçu.
7. Tester les opérations d'annulation réellement supportées.
8. Ajouter l'import/export d'un petit nombre de formats seulement, puis tester les fichiers réels.
9. Ajouter permissions, audit et validation sur les points du parcours qui le nécessitent.
10. Mesurer performances et mémoire sur des documents représentatifs ; ne pas inventer de seuil sans besoin.
11. Faire essayer le parcours par un utilisateur cible et noter les blocages observés.
12. Mettre à jour la fiche moteur, critères et ADR si une décision technique change.

## Vérification finale — Definition of Done

- Parcours utilisable de bout en bout dans l'environnement indiqué.
- Structure native conservée après fermeture/réouverture.
- Opérations traçables et erreurs visibles.
- Exports déclarent fidélité et limites.
- Tests et preuves attachés aux critères.
- Fonctions différées non présentées comme disponibles.

## Retour arrière et arrêt sûr

Ne pas promouvoir une migration de schéma, conversion ou suppression qui ne peut pas être récupérée. Arrêter si le premier périmètre exige la parité complète d'un logiciel de référence sans prototype et fixtures qui le prouvent.
