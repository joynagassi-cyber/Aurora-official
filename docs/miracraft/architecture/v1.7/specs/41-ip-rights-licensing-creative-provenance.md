# MIRACraft — Intellectual Property, Rights, Licensing & Creative Provenance

**Document :** `41-ip-rights-licensing-creative-provenance.md`  
**Statut :** Architecture de gouvernance proposée ; politiques juridiques par marché à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Permettre à MIRACraft de conserver et transmettre les informations relatives à l'origine, aux droits et aux conditions d'utilisation des contenus utilisés dans les projets. Le système ne décide pas à la place d'un juriste si un contenu est légalement utilisable. Il conserve les déclarations, licences, preuves et restrictions connues, et empêche qu'une information inconnue soit présentée comme une autorisation acquise.

## 2. Distinguer les notions

| Notion | Sens dans MIRACraft |
|---|---|
| Creator | Personne qui a créé ou contribué à une création |
| Rights holder | Personne/entité déclarée comme titulaire de droits |
| Account owner | Personne ou organisation administrant le compte/espace |
| Project owner | Responsable déclaré du projet dans MIRACraft |
| License | Conditions d'utilisation accordées par une source |
| Permission | Autorisation technique ou contractuelle enregistrée |
| Attribution | Mention exigée ou demandée par une licence/source |
| Provenance | Historique de l'origine et des transformations d'un élément |
| Usage context | Usage visé : privé, client, commercial, public, redistribution, etc. |

Être propriétaire d'un projet ou d'un compte ne prouve pas automatiquement la propriété des droits sur chaque image, police, modèle, texte, musique ou ressource intégrée.

## 3. Sources possibles d'un contenu

- Création native par un utilisateur.
- Import depuis un fichier fourni par l'utilisateur.
- Ressource provenant d'une bibliothèque MIRACraft.
- Ressource tierce sous licence ou autorisation.
- Ressource achetée auprès d'un fournisseur.
- Contenu généré ou transformé par un modèle IA.
- Contenu partagé par un autre membre ou une organisation.
- Contenu dérivé d'un ou plusieurs éléments sources.

La source doit être enregistrée sans inférer un statut juridique à partir du seul nom de fichier, de la présence sur Internet ou d'une sortie de modèle.

## 4. Modèle `RightsRecord`

Champs conceptuels : `rights_record_id`, `resource_id`, `resource_version_id`, `origin_type`, `creator_refs`, `rights_holder_refs`, `source_ref`, `license_ref`, `license_version_or_snapshot`, `attribution_text`, `allowed_uses`, `restricted_uses`, `territories`, `valid_from`, `valid_until`, `redistribution_allowed`, `derivative_allowed`, `commercial_use_allowed`, `embedding_allowed`, `proof_refs`, `declared_by`, `verification_status`, `reviewed_at` et `dispute_ref`.

Les champs inconnus restent `unknown` ou null selon leur sémantique ; aucune valeur positive par défaut ne doit être inventée.

## 5. Statuts de confiance

Proposition de statuts :

- `unknown` : informations insuffisantes.
- `user_asserted` : déclaration fournie par l'utilisateur, non vérifiée indépendamment.
- `evidence_attached` : pièce ou référence attachée, sans conclusion juridique automatique.
- `reviewed` : revue documentée selon une procédure interne identifiée.
- `restricted` : certains usages sont interdits ou limités.
- `expired` : autorisation/contrat arrivé à échéance selon les données enregistrées.
- `revoked` : autorisation révoquée ou retirée selon une source connue.
- `disputed` : contestation en cours ; usage à bloquer ou mettre en attente selon policy.

`reviewed` n'est pas une garantie légale universelle. La procédure et son périmètre doivent être affichés.

## 6. Provenance et lineage

Chaque dérivé doit référencer les versions de ses sources et l'opération, le moteur, le modèle ou le processeur ayant contribué à sa création. Conserver les relations `derived_from`, `transformed_by`, `embedded_in`, `licensed_from`, `imported_from` et `published_as` lorsque pertinentes.

Une transformation ne supprime pas automatiquement les restrictions héritées d'une source. Si plusieurs sources sont combinées, le résultat porte les références de toutes les sources et la politique doit résoudre les usages les plus restrictifs ou signaler un conflit.

## 7. Contenu généré par IA

Pour une génération, conserver lorsque disponibles : provider, modèle/version, date, route, paramètres significatifs, politique applicable, ressources sources référencées et avertissements fournisseur. Ne pas présenter une génération comme libre de droits, exclusive, non similaire à une œuvre existante ou juridiquement validée sans base indépendante.

L'utilisateur peut revendiquer ses contributions et fournir des preuves ; MIRACraft distingue ces déclarations des conditions imposées par les fournisseurs et de la titularité légale qui peut dépendre de la juridiction.

## 8. Licences de ressources

Les ressources de stock, polices, templates, plugins, assets tiers et fichiers importés peuvent avoir des règles différentes : attribution, nombre d'utilisateurs, usage commercial, modification, redistribution, incorporation dans un produit, usage client, durée et territoire.

Le Resource System doit pouvoir associer une licence à une version de ressource et un contexte d'utilisation. La plateforme ne doit pas supposer qu'une licence autorisant l'utilisation dans un projet autorise la redistribution du fichier source.

## 9. Rights Preflight

Avant export, publication, livraison ou partage public, le système peut construire une liste des contenus utilisés et vérifier les champs de droits connus contre le profil d'utilisation demandé.

Résultats possibles : `clear_under_declared_policy`, `warning`, `blocked`, `unknown`, `review_required`. Le résultat indique les règles vérifiées, les sources, les éléments inconnus et la date. Il ne doit pas être présenté comme un avis juridique.

Les workflows Publishing & Delivery peuvent exiger un statut minimal. Un simple clic d'acceptation ne transforme pas une licence inconnue en licence connue.

## 10. Takedown, contestation et recours

Prévoir un processus de signalement, examen, restriction temporaire proportionnée, conservation des preuves, réponse, recours et restauration si la demande est rejetée. La portée d'une action (asset, artifact, publication, compte ou organisation) doit être explicite. Les obligations légales de retrait et les délais nécessitent une politique juridique par marché.

## 11. Gouvernance et audit

Les changements de rights records, licences, attribution, restrictions, décisions de modération et exceptions sont historisés. Les accès aux documents justificatifs sont restreints. Une exception doit avoir auteur, motif, scope, durée et décideur.

## 12. Critères d'acceptation

- `RIGHTS-001` Une ressource peut avoir un RightsRecord versionné.
- `RIGHTS-002` Source, créateur déclaré et rights holder sont des notions distinctes.
- `RIGHTS-003` Une donnée inconnue n'est jamais transformée en autorisation implicite.
- `RIGHTS-004` Les droits peuvent être attachés à une version précise de ressource.
- `RIGHTS-005` Les dérivés conservent les références de provenance.
- `RIGHTS-006` Une combinaison de sources conserve toutes les dépendances connues.
- `RIGHTS-007` Les droits déclarés par l'utilisateur sont étiquetés comme tels.
- `RIGHTS-008` Les paramètres de génération et le provider sont conservés lorsque disponibles et permis.
- `RIGHTS-009` Les restrictions de redistribution sont distinctes des restrictions d'utilisation.
- `RIGHTS-010` Les licences expirées ou révoquées sont détectables.
- `RIGHTS-011` Le Rights Preflight identifie ses règles, sources et inconnues.
- `RIGHTS-012` Une sortie `unknown` ne peut pas être affichée comme clearance.
- `RIGHTS-013` Les exceptions sont limitées dans le temps et auditées.
- `RIGHTS-014` Un signalement peut être relié à une ressource ou publication précise.
- `RIGHTS-015` Un recours et sa décision sont conservés.
- `RIGHTS-016` L'export peut produire un manifeste de provenance et d'attribution.
- `RIGHTS-017` Les documents justificatifs sont protégés par permissions.
- `RIGHTS-018` Le système peut bloquer une action externe selon une policy de droits.

## 13. Décisions ouvertes

Règles juridiques par pays, rôle contractuel de MIRACraft, responsabilité des utilisateurs et organisations, politique sur les outputs IA, types de licences supportés, fournisseurs de stock/polices, niveau de vérification, procédure de retrait, délai de recours, formulaires et équipe de review.

## 14. Références internes

`14-asset-resource-management.md`, `20-22` Publishing & Delivery, `27-model-gateway-ai-governance.md`, `31-security-privacy-trust-architecture.md` et `42-platform-admin-support-trust-operations.md`.

## Référentiels de provenance et limites

- W3C PROV-O peut servir de vocabulaire d'échange pour les relations d'origine, d'activité et d'agent ; MIRACraft peut garder un modèle métier plus simple.
- C2PA Content Credentials 2.5 est pertinent lorsqu'un livrable média doit transporter des assertions de provenance signées et vérifiables. Une signature établit l'intégrité d'une assertion selon un modèle de confiance ; elle ne prouve pas automatiquement que le contenu est vrai ou que les droits sont juridiquement acquis.
- SPDX/CycloneDX sont des formats de nomenclature logicielle et de composants ; ils ne remplacent pas le RightsRecord métier des images, polices, musiques et autres médias.

## Référentiels industriels applicables

W3C PROV-O ; C2PA Content Credentials 2.5 en option pour la provenance de médias ; SPDX/CycloneDX pour la composition logicielle, non pour remplacer les droits médias.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.
