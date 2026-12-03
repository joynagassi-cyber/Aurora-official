# Playbook — Sélectionner et intégrer une brique open source

- **Statut :** procédure opérationnelle
- **Lecteur :** développeur, architecte ou responsable de domaine
- **Déclencheur :** ajout, remplacement, fork ou mise à jour majeure d'une dépendance
- **Sortie :** décision documentée, inventaire de licence et preuve de test

## 1. Décrire le besoin

1. Nommer la tâche utilisateur ou technique à améliorer.
2. Décrire le comportement attendu et son volume représentatif.
3. Lister les contraintes de latence, mémoire, formats, sécurité et exploitation.
4. Identifier ce qui peut être développé avec le socle déjà présent.
5. Définir un test d'acceptation avant de télécharger la dépendance.

## 2. Vérifier la source du code

- Utiliser le dépôt officiel ou le site du mainteneur.
- Vérifier l'activité et les releases, les avis de sécurité et les issues bloquantes.
- Lire le README, le fichier de licence, les dossiers `third_party`, les plugins et les modèles téléchargés.
- Ne pas se contenter du badge de licence affiché sur GitHub.
- Vérifier si le paquet open source dépend d'un service hébergé ou d'une fonction commerciale.

## 3. Vérifier le droit d'usage

1. Enregistrer l'expression SPDX de la version réelle.
2. Contrôler les dépendances transitives et les fichiers tiers.
3. Distinguer bibliothèque permissive, LGPL, GPL, AGPL, MPL et composants propriétaires.
4. Décrire le mode d'utilisation : lien/bibliothèque, exécutable séparé, modification, distribution binaire, SaaS réseau.
5. Pour toute obligation non évidente, demander une revue juridique avant adoption.
6. Les poids IA, datasets, polices, photos, sons, templates et plugins doivent avoir un registre de droits séparé.

## 4. Construire un prototype de comparaison

- Utiliser le même jeu de données et le même environnement pour tous les candidats.
- Mesurer les critères définis avant l'essai.
- Tester les erreurs, fichiers invalides, volumétrie et dégradation.
- Tester la sauvegarde/réouverture et les formats d'échange si le candidat touche aux documents.
- Ne pas confondre démo visuelle et test de non-régression.

## 5. Choisir ou refuser

Enregistrer dans un ADR : options, critères, mesures, limites, licence, coûts d'exploitation, verrouillage, solution de sortie et responsable. Une dépendance n'est acceptée que si son gain dépasse le coût de maintenance qu'elle introduit.

## 6. Intégrer derrière une frontière claire

- Définir un adapter MIRACraft si la bibliothèque ne doit pas devenir notre modèle natif.
- Ne pas exposer directement son format de sérialisation comme document canonique sans ADR.
- Épingler la version et verrouiller le fichier de dépendances.
- Ajouter tests de contrat, sécurité et performance.
- Générer/mettre à jour le SBOM et les notices.
- Documenter comment désinstaller ou remplacer le composant.

## 7. Mise à jour et retrait

À chaque mise à jour majeure, recontrôler licence, API, CVE, compatibilité et métriques. Si le projet est archivé, si le mainteneur arrête la maintenance ou si le coût d'exploitation devient trop élevé, activer une évaluation de remplacement. Ne pas continuer à utiliser un composant abandonné uniquement parce qu'il est déjà intégré.

## 8. Preuve minimale à conserver

- dépôt et version ;
- date de revue ;
- licence principale et exceptions ;
- liste des dépendances critiques ;
- résultat du prototype ;
- décision ADR ;
- SBOM et notices ;
- personne ayant approuvé l'intégration.
