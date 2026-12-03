# MIRACraft — Export Profiles & Artifact Build Runtime

**Version :** 0.1  
**Document :** `21-export-profiles-artifact-build.md`  
**Statut :** Proposition d'architecture détaillée à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet

Cette spécification détaille la production technique des sorties : profils, preflight, builds, artifacts, packaging et déclaration de fidélité. Elle complète `20-publishing-delivery-foundation.md`.

## 2. Objectifs et exclusions

Le système doit produire des résultats exacts et traçables depuis des sources et paramètres identifiés. Il ne doit pas :

- remplacer le document natif par un export aplati ;
- imposer un format universel aux quatre moteurs ;
- promettre un format que le moteur ne déclare pas ;
- modifier silencieusement la source ou ses dépendances ;
- considérer qu'un build réussi signifie automatiquement que le résultat est prêt à être publié.

## 3. Output Profile Registry

### 3.1. Responsabilités

- découvrir les profils publiés par les moteurs ou services autorisés ;
- distinguer profils standards, profils d'espace et profils personnalisés ;
- gérer les versions et leur compatibilité ;
- exposer les paramètres, contraintes, validateurs et types de sortie ;
- permettre une prévisualisation des paramètres avant build.

### 3.2. Profil conceptuel

```json
{
  "profile_id": "graphic.print-poster",
  "version_id": "profile-version-3",
  "studio_id": "graphic",
  "engine_id": "graphic-engine",
  "output_contract": "graphic.export.v1",
  "parameters_schema": {},
  "outputs": [],
  "preflight_rules": [],
  "fidelity_declaration": {},
  "compatibility": {}
}
```

Exemple illustratif, non engagement sur le nommage, les formats ou les capacités disponibles.

### 3.3. Profils et presets

Un preset est une instance de paramètres d'un profil. Il ne doit pas être confondu avec une nouvelle capacité d'export. Les presets peuvent être personnels, partagés dans un Workspace ou publiés dans une bibliothèque selon permissions.

Un preset qui référence une version de profil doit indiquer si son comportement reste épinglé à cette version ou s'il peut être migré explicitement.

## 4. Contrat d'export des moteurs

Chaque Engine Manifest déclare :

- identifiants et versions des exporteurs ;
- types de documents compatibles ;
- formats et types d'artifacts produits ;
- paramètres requis et facultatifs ;
- limites de taille, dimensions, durée ou complexité connues ;
- dépendances nécessaires ;
- règles de fidélité ;
- validateurs exécutables en preflight ou post-build ;
- modes de rendu (interactif, tâche de fond, service spécialisé) ;
- possibilités d'annulation et de reprise ;
- éventuelle non-détermination du rendu.

Le moteur reste propriétaire du rendu et de l'interprétation des objets natifs. Un adaptateur ne doit pas tenter de convertir un document en lisant directement les tables privées d'un autre moteur.

## 5. Preflight Pipeline

### 5.1. Catégories de contrôle

| Catégorie | Exemples de contrôles |
|---|---|
| Source | Révision présente, document sauvegardé, schéma compatible. |
| Dépendances | Ressources résolues, versions épinglées, polices et liens accessibles. |
| Droits | Statut de licence connu/inconnu/restrictif, autorisation d'export et d'usage. |
| Paramètres | Paramètres valides, profil compatible, taille et durée permises. |
| Fidélité | Éléments qui seront conservés, convertis, aplatis ou perdus. |
| Qualité | Contrôles propres au moteur : débordements, objets invalides, erreurs de scène, etc. |
| Confidentialité | Métadonnées privées, annotations internes, données personnelles ou contenus non destinés au destinataire. |
| Destination | Capacités, taille maximale, types de fichier et contraintes déclarées par la destination. |

### 5.2. Sévérité

- `blocker` : impossible de démarrer ou publier en sécurité selon la politique.
- `warning` : résultat possible, mais impact à examiner.
- `info` : information utile sans action requise.

La politique d'organisation peut relever certains avertissements au rang de blocage. Elle ne peut pas transformer un contrôle non exécuté en validation réussie.

### 5.3. Rapport

Chaque résultat référence le contrôle, sa version, l'objet concerné, la sévérité, le message, la preuve ou donnée observée et les actions proposées. Les rapports sont conservés pour la traçabilité du build.

## 6. Artifact Build Runtime

### 6.1. Cycle de vie

`queued → resolving_inputs → preflighting → building → verifying_outputs → packaging → succeeded`

États alternatifs : `blocked`, `partial`, `failed`, `cancel_requested`, `cancelled`, `expired`.

### 6.2. Entrées épinglées

Un build doit résoudre et conserver :

- révision du document source ;
- version de chaque ressource nécessaire ;
- version du Design System ou des composants consommés ;
- version du profil et paramètres normalisés ;
- version du moteur, renderer et processeurs pertinents ;
- contexte de langue, couleur, typographie ou autres paramètres applicables ;
- politiques de confidentialité et droits consultés au moment du build.

Une référence `latest` doit être résolue vers une version concrète avant l'exécution. Le build ne doit pas changer si une ressource évolue pendant qu'il est en attente.

### 6.3. Reproductibilité

Le système vise la reproductibilité lorsque le moteur et les processeurs le permettent. Il enregistre les versions, entrées, profils, paramètres et hashes. Si un moteur ou une étape est non déterministe, il doit le déclarer et fournir les informations disponibles ; MIRACraft ne doit pas promettre une reproduction bit-à-bit sans preuve.

### 6.4. Idempotence

Une requête répétée avec la même clé d'idempotence et le même contexte ne doit pas créer accidentellement plusieurs builds facturés ou publier plusieurs fois le même résultat. Les tentatives techniques et les builds intentionnels doivent être distingués.

### 6.5. Sorties partielles

Un moteur peut produire plusieurs artifacts, dont certains réussissent et d'autres échouent. Le résultat `partial` doit indiquer clairement les outputs disponibles et ceux qui manquent. Un package ne peut être marqué complet s'il omet une sortie obligatoire.

## 7. Artifact Verification & Integrity

Après la génération, le système vérifie :

- présence des outputs attendus ;
- lecture ou parsing minimal selon le type ;
- type MIME déclaré et taille ;
- checksum ;
- présence des entrées obligatoires du manifeste ;
- absence de secret ou de fichier interdit détecté par les contrôles applicables ;
- cohérence des fichiers internes d'un package.

Un checksum atteste l'intégrité des octets vérifiés, pas la qualité visuelle, la validité juridique ou l'exactitude sémantique de l'export.

## 8. Package Assembler

Le Package Assembler reçoit des artifacts déjà produits et les assemble selon un manifeste versionné. Il ne modifie pas le contenu sémantique des artifacts.

Capacités proposées :

- organiser les fichiers et dossiers logiques ;
- ajouter un manifeste machine-readable ;
- inclure readme, rapport de preflight, notices et instructions si autorisés ;
- inclure les dépendances explicitement sélectionnées ;
- produire un checksum par item et package ;
- exclure les fichiers privés, temporaires, secrets et commentaires internes par défaut.

La présence d'un fichier natif dans le package doit être explicitement choisie et autorisée.

## 9. Types de sorties par studio — catégories, non formats engagés

| Studio | Catégories de sorties à prévoir | Points de validation propres au moteur |
|---|---|---|
| Graphic | Images raster, documents vectoriels, documents de mise en page, packages de ressources. | Dimensions, résolution, profils colorimétriques, polices, liens, aplatissement et fidélité des calques. |
| Brand | Variantes de logos, palettes/tokens, fichiers de marque, chartes et packages de brand assets. | Cohérence des variantes, règles d'usage, espace de protection, ressources manquantes et version de l'identité. |
| Product Design | Aperçus/exports d'écrans, prototypes partageables, documentation, bibliothèques et packages de handoff. | Liens de navigation, états, composants manquants, versions de Design System, responsive et accessibilité selon cible. |
| Animation | Aperçus, rendus temporels, séquences, médias et packages de scène selon capacités du moteur. | Durée, cadence, résolution, synchronisation, ressources, codecs et pertes de structure. |

Cette matrice déclare les catégories à prendre en charge. Elle ne valide aucun format ou codec spécifique. Chaque Engine Manifest devra préciser les formats réellement supportés, la fidélité, les limites et les licences des outils utilisés.

## 10. Contrats et API conceptuels

Commandes possibles :

- `profile.list` / `profile.get` ;
- `preflight.create` / `preflight.get` ;
- `artifact_build.create` / `artifact_build.cancel` / `artifact_build.get` ;
- `artifact.list` / `artifact.get` / `artifact.download_authorize` ;
- `package.create` / `package.verify` ;
- `export_profile.publish` / `export_profile.deprecate`.

Événements possibles :

- `preflight.completed` ;
- `artifact_build.started` ;
- `artifact_build.progressed` ;
- `artifact_build.completed` ;
- `artifact_build.failed` ;
- `artifact.verified` ;
- `package.assembled`.

Les noms sont conceptuels et devront être harmonisés avec le catalogue d'événements global.

## 11. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| PDL-001 | Un utilisateur autorisé peut sélectionner un profil compatible avec son document. |
| PDL-002 | Chaque profil publié possède une version immuable identifiable. |
| PDL-003 | Le profil expose son schéma de paramètres et ses types de sorties. |
| PDL-004 | Le preflight détecte une dépendance obligatoire manquante et bloque selon la règle déclarée. |
| PDL-005 | Les warnings sont distingués des blockers et restent visibles après le build. |
| PDL-006 | Un Artifact Build référence une révision source et des versions de dépendances exactes. |
| PDL-007 | Une modification ultérieure du document ne change pas un build déjà terminé. |
| PDL-008 | Une demande rejouée avec la même clé d'idempotence ne duplique pas involontairement le build. |
| PDL-009 | Les artifacts possèdent un identifiant logique, un checksum et des métadonnées vérifiables. |
| PDL-010 | Un build partiel ne peut pas être confondu avec un package complet. |
| PDL-011 | Le manifeste de package référence tous ses items, versions et checksums. |
| PDL-012 | Un secret ou credential n'est jamais inclus par défaut dans les artifacts, packages ou logs. |
| PDL-013 | Les moteurs déclarent la fidélité et les pertes possibles de leurs exports. |
| PDL-014 | Les sorties d'un studio ne sont pas présentées comme prises en charge si le moteur ne les déclare pas. |
| PDL-015 | Les permissions sont revérifiées avant de générer ou télécharger un artifact sensible. |
| PDL-016 | Un build long est suivi via Background Execution Runtime et corrélé à son projet. |
| PDL-017 | Un artifact est immuable ; une nouvelle source ou profil produit un nouveau build. |
| PDL-018 | Le système distingue révision, profil, renderer et versions des dépendances utilisés. |
| PDL-019 | Un export ne modifie pas le document natif source. |
| PDL-020 | L'utilisateur peut inspecter les avertissements et les limites avant de confirmer une action externe. |

## 12. Décisions ouvertes

- Formats concrets par studio et ordre de priorité.
- Profils standards fournis au lancement et niveau de personnalisation.
- Reproductibilité attendue par type de renderer.
- Seuils de taille, durée et complexité.
- Durée de rétention des artifacts et règles de cache.
- Politique de gestion des polices, ressources liées et contenus embarqués.
- Traitement des métadonnées personnelles dans les exports.
- Quotas et tarification des builds lourds.
- Stratégie de signature ou d'attestation des packages.


## Relation avec Creative Quality Validation

Un profil d'export peut déclarer les Quality Profiles requis avant le build, et le build peut lancer des post-build validators sur l'artifact. Les résultats de validation de la source et ceux de vérification de l'artifact sont des ensembles distincts. Un checksum valide prouve l'intégrité des octets contrôlés, pas la qualité visuelle ou sémantique de la création. Voir les spécifications 23 et 24.

## Garde-fous de réalisation

- Chaque studio ne déclare que les formats réellement implémentés et couverts par des fixtures d'export. La présence d'un nom de format dans une liste ne vaut pas promesse de fidélité.
- Les builds doivent épingler la révision et les versions de ressources/moteurs utilisées ; un export ne doit pas muter le document source.
