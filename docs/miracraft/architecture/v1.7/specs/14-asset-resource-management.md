# MIRACraft — Asset & Resource Management System

**Version :** 0.3  
**Document :** `14-asset-resource-management.md`  
**Statut :** Proposition d'architecture détaillée à valider  
**Dépendances conceptuelles :** Platform Foundation, Studio & Engine Contracts, Operation System, Creative Infrastructure, Studio Interoperability, Collaboration Platform.

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet et statut

Cette spécification définit le domaine transversal responsable du cycle de vie des ressources réutilisables dans MIRACraft : identification, ingestion, validation, stockage, catalogage, versions, dérivés, droits d'utilisation connus, dépendances, partage et consommation par les studios.

Elle approfondit le principe `Shared Asset & Resource System` déjà posé dans `01-platform-foundation.md`. Elle ne remplace pas les modèles natifs des Creative Engines.

### 1.1. Objectifs

- Fournir une bibliothèque de ressources commune aux espaces personnels, équipes et organisations.
- Permettre aux quatre studios prioritaires de publier, découvrir, référencer et consommer des ressources.
- Préserver les fichiers sources et, lorsque disponibles, les structures éditables.
- Gérer les versions, variantes, conversions et relations de provenance.
- Rendre visibles les dépendances entre les ressources et les projets.
- Contrôler les droits d'accès et conserver les informations d'origine et d'utilisation connues.
- Éviter les mises à jour ou suppressions silencieuses qui casseraient un projet.
- Maintenir une architecture indépendante des fournisseurs de stockage, des formats et des moteurs.

### 1.2. Hors périmètre

Cette spécification ne définit pas encore :

- une marketplace publique ou un système de vente d'assets ;
- un catalogue commercial de créateurs tiers ;
- un fournisseur de stockage, CDN, moteur de recherche ou service antivirus précis ;
- un format universel de ressources éditables ;
- une politique juridique garantissant qu'une ressource est libre de droits ;
- les quotas, tarifs, limites de stockage ou durées de rétention définitifs ;
- les formats d'import/export exhaustifs de chaque moteur ;
- un système de génération de contenu : la génération est exécutée par les moteurs ou services concernés, puis ses résultats peuvent être enregistrés comme ressources.

### 1.3. Terminologie

Les termes communs sont définis dans `../GLOSSARY.md`. Dans ce domaine, `Resource` désigne l'enveloppe gérée par MIRACraft ; `Asset` désigne une ressource de contenu consommée par un ou plusieurs moteurs.

## 2. Principes d'architecture

### 2.1. Séparer ressource, document et projet

- Un `Project` est un conteneur de travail et de cycle de vie.
- Un `Native Document` est la structure éditable détenue par un moteur.
- Une `Resource` est un élément géré qui peut être référencé par plusieurs projets et moteurs.
- Un `Export` est un résultat de livraison ; il ne remplace pas le document natif.

Un document natif peut contenir des objets intégrés ou des références vers des ressources externes. Le moteur déclare ce choix et ses conséquences.

### 2.2. La ressource partagée n'est pas un document universel

Une image raster, une illustration vectorielle, un token de marque, un composant d'interface et un personnage articulé ne partagent pas les mêmes comportements. La plateforme fournit une enveloppe de gestion, des métadonnées communes et des contrats d'accès. Le moteur propriétaire conserve la sémantique des structures spécialisées.

### 2.3. Versionner sans mutation silencieuse

Une version publiée d'une ressource est immuable. Une modification produit une nouvelle version ou un nouveau dérivé. Les projets qui utilisent une version déterminée ne changent pas automatiquement lorsque la ressource source évolue.

### 2.4. Préserver la provenance

Une ressource importée, créée dans MIRACraft, générée par un agent, dérivée ou convertie doit pouvoir conserver les informations d'origine disponibles. Les informations inconnues doivent rester explicitement inconnues ; le système ne doit pas inventer de droits ou d'attribution.

### 2.5. Séparer logique et stockage physique

Les identifiants de ressource et de version ne doivent pas exposer directement un fournisseur ou un chemin de stockage. Les moteurs passent par le Resource Service et ses adaptateurs.

### 2.6. Contrôle d'accès cohérent

La découverte, la prévisualisation, le téléchargement, la modification des métadonnées et l'utilisation d'une ressource sont des permissions distinctes possibles. Un accès à un projet ne doit pas automatiquement accorder un accès global à toutes les ressources du Workspace, et inversement.

## 3. Classification des ressources

La classification doit être extensible. Elle ne doit pas devenir une énumération rigide empêchant d'ajouter de nouveaux types.

### 3.1. Familles initiales

| Famille | Exemples | Studios consommateurs principaux |
|---|---|---|
| Raster & Photo | photographies, textures, images, captures | Graphic, Brand, Product Design, Animation |
| Vector & Illustration | SVG, tracés, icônes, illustrations structurées | Graphic, Brand, Product Design, Animation |
| Typography | polices, familles, styles, fichiers typographiques | Graphic, Brand, Product Design |
| Brand Resources | logos, variantes, palettes, tokens, motifs, règles | Brand, Graphic, Product Design |
| UI Resources | composants, icônes UI, patterns, bibliothèques, prototypes exportables | Product Design, Graphic |
| Character & Motion | personnages, poses, rigs, séquences, éléments animables | Animation, Graphic |
| Audio & Video | sons, voix, musique, vidéo de référence | Animation et futurs moteurs concernés |
| 3D & Spatial | modèles, matériaux, environnements, références spatiales | futurs moteurs 3D, Animation selon compatibilité |
| Documents & References | PDF, briefs, documents de référence, fichiers sources | tous les studios selon leurs capacités |
| Generated Outputs | rendus, variantes, images ou médias produits par un moteur ou agent | selon le type et la provenance |

Cette classification est initiale. Le catalogue final et les taxonomies métier seront enrichis selon les capacités réelles des moteurs.

### 3.2. Type déclaré et format détecté

Il faut distinguer :

- `resource_type` : catégorie sémantique MIRACraft ;
- `media_type` : type de média détecté ou déclaré ;
- `file_format` : format et version lorsque connus ;
- `native_type` : type propre à un moteur, si la ressource représente une structure native ;
- `representations` : rendus ou conversions disponibles.

L'extension d'un fichier ne suffit pas à déterminer son type. Le traitement d'ingestion doit vérifier le contenu lorsque c'est possible et signaler les incohérences.

## 4. Architecture fonctionnelle

### 4.1. Domaines du Resource Management System

1. **Resource Registry** — identité, type, statut et métadonnées canoniques.
2. **Ingestion Pipeline** — réception, quarantaine, validation, extraction et traitement.
3. **Blob & Representation Storage** — conservation des sources et dérivés.
4. **Metadata & Search** — indexation, recherche, filtres et collections.
5. **Version Management** — versions immuables et relations entre versions.
6. **Dependency & Provenance Graph** — dépendances, origines et dérivations.
7. **Access & Sharing** — permissions, partage et révocation.
8. **Resource Compatibility** — capacités d'usage déclarées par les moteurs.
9. **Lifecycle Management** — publication, archivage, restauration et suppression.
10. **Usage & Impact Tracking** — projets consommateurs, versions utilisées et impact d'une évolution.

### 4.2. Limites de responsabilité

Le Resource Management System ne doit pas :

- éditer lui-même un document natif ;
- remplacer le moteur de rendu spécialisé ;
- convertir automatiquement toute ressource en format supposé universel ;
- décider seul de la validité juridique d'une licence ;
- modifier les projets consommateurs lorsqu'une ressource change ;
- contourner les permissions du projet ou de l'organisation.

### 4.3. Relation avec les autres domaines

| Domaine | Relation avec Resource Management |
|---|---|
| Project Service | Associe des références de ressources aux projets et documents. |
| Creative Engines | Publient, consomment, valident et convertissent les ressources via un adapter. |
| Collaboration Platform | Applique les accès, partage, commentaires, handoff et traçabilité. |
| Operation System | Enregistre les actions qui modifient les références ou métadonnées selon les politiques. |
| Creative Infrastructure | Exécute ingestion, extraction, conversion, aperçu et autres tâches de fond. |
| Agent Intelligence | Recherche et propose l'utilisation de ressources dans le cadre des permissions accordées. |
| Import/Export | Déclare les formats, conversions, pertes et résultats de portabilité. |

## 5. Modèle conceptuel des données

Le modèle est logique et ne constitue pas encore un schéma SQL définitif.

### 5.1. Resource

Identité logique stable d'une ressource, indépendamment de ses versions et de ses emplacements physiques.

Champs conceptuels :

- `resource_id` ;
- `resource_type` et `resource_subtype` ;
- `display_name` et description ;
- `created_by` et `created_at` ;
- `workspace_id` ou périmètre de bibliothèque ;
- référence de propriétaire/titulaire (`owner_subject`, à aligner sur la politique de propriété encore ouverte) ;
- `visibility` et policy reference ;
- `lifecycle_status` ;
- `current_version_id` ;
- tags, catégorie et métadonnées extensibles typées.

Le nom et les métadonnées descriptives peuvent évoluer sans changer l'identité logique de la ressource. Les contenus des versions publiées restent immuables.

### 5.2. ResourceVersion

Représente une version immuable du contenu logique.

Champs conceptuels :

- `resource_version_id` ;
- `resource_id` ;
- numéro ou identifiant de version ;
- `created_by` et `created_at` ;
- `source_representation_id` ;
- `content_hash` ;
- `schema_or_format_version` si applicable ;
- `parent_version_id` ou relation de branche/dérivation si nécessaire ;
- commentaire de version et état de validation.

Une nouvelle version ne remplace pas l'ancienne. Une version peut être marquée courante, remplacée, archivée ou restreinte sans perdre son identité historique.

### 5.3. ResourceBlob

Référence la donnée binaire stockée. Plusieurs représentations peuvent pointer vers des blobs identiques lorsque les règles de sécurité et d'isolation le permettent.

Champs conceptuels : identifiant, empreinte, taille, media type détecté, emplacement abstrait, statut de sécurité, date d'ingestion et statut de disponibilité.

Les chemins physiques, clés d'objets ou URLs signées ne sont pas des identifiants métier publics.

### 5.4. ResourceRepresentation

Une version peut disposer de plusieurs représentations :

- source/master conservé ;
- miniature ;
- aperçu ;
- proxy optimisé pour l'édition ou la lecture ;
- conversion vers un format accepté par un moteur ;
- rendu aplati pour aperçu ;
- métadonnées techniques extraites.

Chaque représentation précise son rôle, son format, sa taille, sa fidélité, sa méthode de production, sa version d'outil et sa relation avec la version source.

Une représentation dérivée ne doit jamais être présentée comme le master éditable si elle a perdu des structures.

### 5.5. ResourceReference

Représente l'utilisation d'une ressource dans un projet ou un document.

Champs conceptuels :

- `reference_id` ;
- `resource_id` et `resource_version_id` ;
- projet et document consommateurs ;
- moteur et identifiant de cible natif ;
- mode de liaison (`Pinned`, `FollowLatest`, `Embedded`, `DerivedCopy` ou équivalent) ;
- statut de disponibilité et de compatibilité ;
- informations de transformation locale éventuelle.

**Proposition par défaut :** les documents utilisent une version épinglée (`Pinned`). Le mode `FollowLatest` ne doit être utilisé que si le projet le demande explicitement et si le moteur sait gérer l'impact d'une mise à jour.

### 5.6. ResourceDependency

Décrit une dépendance entre ressources, représentations, documents ou composants de bibliothèques.

Une relation doit préciser :

- la ressource dépendante et la ressource requise ;
- le type de relation (`uses`, `derived_from`, `contains`, `requires`, `font_dependency`, `component_dependency`, etc.) ;
- la version ciblée ;
- si la dépendance est obligatoire ou facultative ;
- l'effet attendu si elle devient indisponible ou incompatible.

Le graphe doit pouvoir signaler les dépendances transitives et les cycles interdits selon le type de relation.

### 5.7. ProvenanceRecord

Conserve les informations disponibles sur l'origine d'une ressource :

- créée dans MIRACraft ;
- importée par un utilisateur ;
- dérivée d'une autre ressource ;
- convertie depuis un autre format ;
- générée par un moteur ou un agent ;
- fournie par un tiers ou une bibliothèque.

Pour une génération assistée par IA, les métadonnées peuvent inclure l'agent/service, l'horodatage, les paramètres non sensibles retenus et la référence à l'opération d'origine, selon les règles de confidentialité.

Les données de provenance sont factuelles. Elles ne constituent pas, à elles seules, une preuve juridique de propriété.

### 5.8. Rights & License Metadata

Le système doit pouvoir conserver des informations déclarées ou reçues concernant :

- auteur ou créateur déclaré ;
- source et URL d'origine si connues ;
- type de licence et texte/référence de licence ;
- attribution requise ;
- usages permis ou restreints tels que déclarés ;
- date d'expiration ou conditions connues ;
- statut de vérification et personne ayant fourni l'information.

Valeurs de statut proposées : `Unknown`, `Declared`, `NeedsReview`, `Restricted`, `Reviewed`.

`Reviewed` signifie que le contrôle interne prévu a été réalisé ; il ne doit pas être affiché comme une garantie juridique universelle.

Une ressource dont les droits sont inconnus peut être conservée dans un espace privé avec un avertissement, mais son utilisation dans un livrable public ou commercial peut être restreinte par une politique configurable. Cette politique reste à valider.

## 6. Bibliothèques et organisation

### 6.1. Scopes de bibliothèque

Proposition d'architecture : permettre plusieurs périmètres de bibliothèque :

- bibliothèque personnelle ;
- bibliothèque de Workspace ;
- bibliothèque d'organisation ;
- bibliothèque de projet ;
- bibliothèque système gérée par MIRACraft, si un tel catalogue est introduit.

Une ressource peut être partagée entre périmètres par un droit d'accès explicite. Le partage ne doit pas créer automatiquement une copie ni transférer la propriété.

### 6.2. Collections et organisation

Le système doit permettre :

- collections manuelles ;
- dossiers ou espaces de classement si retenus dans l'expérience ;
- tags ;
- filtres par type, studio, date, auteur, origine, format et statut des droits ;
- favoris et éléments récents ;
- regroupements automatiques par projet, provenance ou dépendance.

Les collections organisent les ressources ; elles ne changent pas leur identité ou leur version.

### 6.3. Recherche

La recherche doit combiner :

- nom et description ;
- type et sous-type ;
- tags et métadonnées ;
- auteur, origine et Workspace ;
- formats et propriétés techniques ;
- droits et statut de validation ;
- compatibilité avec le studio actif.

La recherche s'effectue uniquement sur les ressources auxquelles l'utilisateur a droit d'accéder. Les filtres et facettes ne doivent pas révéler l'existence de ressources privées d'autres organisations.

La recherche sémantique par embeddings pourra être étudiée ultérieurement ; elle n'est pas requise pour la première version du Resource Management System.

## 7. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| RES-001 | Une ressource possède une identité stable distincte de ses fichiers et versions. |
| RES-002 | Une nouvelle version ne modifie pas le contenu d'une version publiée antérieure. |
| RES-003 | Un projet peut référencer une version précise d'une ressource. |
| RES-004 | Le système distingue source/master, aperçu, miniature et conversions. |
| RES-005 | Une représentation dérivée indique sa source et son profil de transformation. |
| RES-006 | Une ingestion passe par validation et quarantaine avant publication. |
| RES-007 | Le système détecte les incohérences entre extension, type déclaré et contenu détecté lorsque possible. |
| RES-008 | Les ressources peuvent être organisées et recherchées dans les bibliothèques accessibles. |
| RES-009 | La recherche ne révèle pas l'existence des ressources privées non accessibles. |
| RES-010 | Les permissions de découverte, aperçu, téléchargement, usage et modification peuvent être distinctes. |
| RES-011 | La provenance connue est conservée lors d'une copie, dérivation ou conversion. |
| RES-012 | Le statut des droits peut être inconnu et ne doit pas être inventé. |
| RES-013 | Une ressource peut être réutilisée par plusieurs projets sans duplication obligatoire. |
| RES-014 | Une ressource référencée peut être retrouvée dans le graphe de dépendances. |
| RES-015 | Une nouvelle version ne modifie pas silencieusement les projets consommateurs. |
| RES-016 | Le système peut identifier les projets affectés par une mise à jour incompatible. |
| RES-017 | Une conversion déclare les éléments conservés, transformés, aplatis ou perdus selon les capacités du moteur. |
| RES-018 | Chaque moteur déclare ses types de ressources acceptés via un Resource Adapter. |
| RES-019 | Les moteurs ne dépendent pas de chemins physiques ou d'URLs de stockage permanentes. |
| RES-020 | Une suppression vérifie les références et dépendances avant suppression définitive. |
| RES-021 | Une ressource restreinte ne peut pas être utilisée au-delà des politiques applicables. |
| RES-022 | Les agents respectent les permissions et les informations de droits disponibles. |
| RES-023 | Les traitements d'ingestion et de conversion sont traçables et peuvent échouer sans publier un résultat invalide. |
| RES-024 | Les événements de ressources sont versionnés et ne transportent pas de contenu binaire sensible. |
| RES-025 | Les tests couvrent un transfert Graphic → Animation et un transfert Brand → Product Design avec versions, provenance et dépendances. |

## 8. Décisions ouvertes

- Taxonomie finale des ressources et vocabulaire de l'interface (`Asset`, `Resource`, `Library`).
- Modèle de propriété et de droits d'utilisation selon créateur, organisation et client.
- Politique d'usage lorsque les droits sont inconnus ou contestés.
- Modes exacts de partage entre bibliothèques personnelles, Workspaces et organisations.
- Métadonnées et règles de confidentialité par type de fichier, notamment EXIF et données de localisation.
- Politique de rétention, archivage et suppression définitive.
- Quotas, tailles maximales, limites de formats et coûts de stockage/traitement.
- Déduplication et périmètre éventuel entre organisations.
- Recherche classique, recherche sémantique et indexation visuelle : périmètre initial.
- Ressources liées hors ligne et comportement de synchronisation différée.
- Liste de formats pris en charge par chaque moteur et fidélité des conversions.
- Politique de conservation et d'accès aux ressources utilisées par des agents IA.

## 9. Ordre de réalisation recommandé

1. Valider la terminologie et la distinction Resource / Asset / Native Document / Project.
2. Définir le modèle logique `Resource`, `ResourceVersion`, `ResourceRepresentation` et `ResourceReference`.
3. Définir les bibliothèques, scopes, permissions et règles de partage.
4. Définir l'ingestion, la quarantaine, les statuts et les traitements asynchrones.
5. Définir versions immuables, provenance et droits déclarés.
6. Définir le graphe de dépendances et l'analyse d'impact.
7. Définir le `Resource Adapter` et les profils de compatibilité.
8. Valider le flux Graphic → Animation.
9. Valider le flux Brand → Product Design.
10. Choisir les technologies de stockage, recherche, conversion et diffusion sur la base des exigences mesurées.

## Spécifications complémentaires

- [`45-resource-ingestion-versioning-storage.md`](./45-resource-ingestion-versioning-storage.md) — ingestion, représentations, versions, stockage et cycle de vie.
- [`46-resource-interoperability-rights-adapters.md`](./46-resource-interoperability-rights-adapters.md) — réutilisation entre studios, adapters, droits et sécurité des ressources.

## Garde-fous de réalisation

- Commencer avec une base relationnelle pour les métadonnées et relations de dépendance, et un stockage objet pour les fichiers volumineux. Un moteur graphe ou un moteur de recherche spécialisé n'est pas requis au départ.
- Le modèle commun `Resource` doit rester une enveloppe légère avec métadonnées typées selon la famille ; ne pas chercher à uniformiser images, polices, documents natifs et scènes animées dans un même schéma détaillé.
- Calculer une empreinte pour l'intégrité et la détection d'altération. Ne pas activer une déduplication visible entre tenants qui pourrait révéler l'existence d'un fichier privé.
- Le statut de droits `unknown` demeure inconnu ; aucune règle automatique ne le transforme en autorisation.
