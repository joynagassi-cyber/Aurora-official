# Playbook — Revoir la préparation d'une release

- **Déclencheur :** promotion d'une version vers un environnement partagé ou de production.
- **Résultat attendu :** décision `go`, `go with conditions` ou `no-go`, fondée sur des preuves.
- **Responsable :** release owner ; décision avec responsable technique et représentant produit.
- **Participants :** QA, sécurité, opérations, données et support selon le changement.
- **Entrées :** commit/tag, rapports CI, migrations, résultats sécurité, changements et notes de version.
- **Sorties :** décision signée, liste des risques/conditions, plan de rollback et enregistrement release.

## Prérequis

Les preuves sont accessibles ; environnement et scope de la release sont identifiés ; un responsable peut arrêter la promotion.

## Procédure

1. Vérifier que version, commit et dépendances sont identifiables.
2. Examiner tests unitaires, intégration, contrat, parcours et migrations.
3. Vérifier que les résultats de sécurité et dépendances sont traités ou explicitement acceptés.
4. Vérifier SBOM et provenance de build lorsque prévus par le niveau de risque.
5. Contrôler la sauvegarde et la procédure de restauration appropriées au domaine.
6. Vérifier feature flags et rollback ; un flag ne remplace pas un contrôle d'accès.
7. Examiner observabilité et alertes des parcours touchés.
8. Évaluer coût et capacité des traitements lourds.
9. Lire notes de version et limites connues.
10. Faire approuver les migrations et effets externes irréversibles.

## Vérification finale

La décision est `go`, `go with conditions` ou `no-go`. Toute condition possède un responsable, une échéance et un moyen de preuve.

## Retour arrière / reprise

Le plan doit indiquer déclencheur, acteur, étapes, données impactées et validation de restauration. Si un rollback de données est impossible, définir une migration corrective et un garde-fou avant promotion.

## Escalade et arrêt sûr

Bloquer la release en cas de faille critique non acceptée, migration non récupérable, perte de données, autorisation non testée sur un parcours sensible ou absence de preuve pour une revendication de conformité.
