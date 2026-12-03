# MIRACraft — Architecture Foundation & Creative Engines

**Version :** 0.1 — Document de fondation à valider et enrichir  
**Statut :** Architecture conceptuelle — non implémentable telle quelle sans spécifications détaillées  
**Périmètre prioritaire :** Graphic Studio, Brand Studio, Product Design Studio et Animation Studio

---

## 0. Comment lire ce document

Ce document établit le vocabulaire, les responsabilités et les frontières architecturales de MIRACraft. Il ne constitue pas encore une spécification technique finale ni un choix de technologies.

Les formulations sont classées ainsi :

- **Décision retenue** : principe explicitement accepté dans la vision actuelle.
- **Proposition d'architecture** : organisation recommandée pour rendre la vision réalisable ; elle reste révisable.
- **À décider** : question qui nécessite une décision produit ou technique ultérieure.

Le document distingue systématiquement :

1. le **Studio**, qui représente l'environnement de travail spécialisé ;
2. le **Creative Engine**, qui porte les capacités réelles de création et de manipulation ;
3. l'**Agent Intelligence**, qui comprend, planifie et propose des opérations ;
4. la **Platform Foundation**, qui fournit les services partagés.

Une interface ne constitue pas à elle seule un moteur. Une génération IA ne remplace pas un système de création éditable.

## 1. Vision et positionnement produit

### 1.1 Vision

MIRACraft est une plateforme SaaS de conception et de création assistée par intelligence artificielle. Elle permet de concevoir des projets complexes dans différentes disciplines tout en conservant la maîtrise humaine, la structure éditable et la possibilité de reprendre le travail à tout moment.

### 1.2 Proposition de valeur

MIRACraft doit réunir dans un environnement cohérent :

- des studios spécialisés par discipline ;
- de véritables moteurs de création, et non de simples interfaces de génération ;
- une intelligence capable de comprendre le contexte d'un projet et d'assister des tâches précises ;
- des documents natifs structurés et modifiables ;
- des ressources réutilisables entre studios ;
- des opérations traçables, contrôlables et réversibles lorsque la nature de l'opération le permet.

### 1.3 Priorité de conception actuelle

Les quatre studios à spécifier en profondeur en premier sont :

1. **Graphic Studio** — création graphique, illustration, vectoriel, composition et édition visuelle.
2. **Brand Studio** — identité de marque, systèmes visuels, chartes et ressources de marque.
3. **Product Design Studio** — conception de produits numériques, architecture, parcours, interfaces et prototypes.
4. **Animation Studio** — scènes, personnages, rigging, animation 2D, timeline et rendu.

D'autres disciplines pourront rejoindre la plateforme. Elles ne doivent pas détourner la conception détaillée de ces quatre moteurs prioritaires.

### 1.4 Principes non négociables

- **Maîtrise humaine :** l'utilisateur garde le contrôle des décisions et du résultat.
- **Éditabilité :** une création ne se réduit pas à son export final.
- **Spécialisation :** chaque discipline conserve ses outils, son modèle documentaire et ses interactions propres.
- **Interopérabilité :** les studios peuvent réutiliser des ressources sans uniformiser artificiellement leurs formats natifs.
- **IA découplée :** les agents ne sont pas les moteurs de création.
- **Exécution contrôlée :** les opérations passent par des capacités explicites, validées et traçables.
- **Évolutivité :** un nouveau studio doit pouvoir être ajouté sans réécrire le socle commun.
- **Réversibilité :** l'historique et les mécanismes d'annulation doivent être conçus dès le départ.

## 2. Modèle conceptuel de la plateforme

### 2.1 Les quatre notions centrales

| Notion | Définition | Ce qu'elle ne doit pas devenir |
|---|---|---|
| Platform | Services transversaux, identité, projets, ressources, sécurité et navigation | Un éditeur universel qui impose les mêmes concepts à toutes les disciplines |
| Studio | Environnement spécialisé qui rassemble workflow, interface, outils et capacités d'une discipline | Une simple page de présentation ou une collection de prompts |
| Creative Engine | Système qui crée, lit, transforme, valide, affiche et exporte les documents natifs | Un wrapper autour d'un modèle IA |
| Agent Intelligence | Compréhension, planification, sélection des capacités, proposition et évaluation | Un système qui modifie directement les documents sans passer par les moteurs |

### 2.2 Espaces de l'expérience

**A. Home / Creative Workspace**

Point d'entrée global : projets récents, projets épinglés, espaces de travail, ressources, activité et accès à la création.

**B. Studio Hub**

Espace de découverte des studios. Il présente les disciplines, leurs capacités, les types de projets possibles et les projets existants associés.

**C. Studio Workspace**

Environnement de création spécialisé. Son organisation dépend du moteur : canvas et calques pour le graphique, système de marque pour Brand, artefacts et prototype pour Product Design, scène et timeline pour Animation.

**D. Assistant contextuel**

Assistance attachée au projet et au studio actifs. L'assistant doit connaître le document, la sélection, les ressources et les capacités disponibles dans le contexte courant. Il ne doit pas être un chatbot générique déconnecté du travail.

### 2.3 Conventions communes sans uniformisation des éditeurs

Les studios peuvent partager :

- navigation générale et changement de studio ;
- gestion du projet, sauvegarde et historique ;
- accès aux ressources ;
- raccourcis et conventions clavier communes ;
- centre de notifications et état des tâches ;
- assistance contextuelle ;
- système d'opérations et de validation ;
- règles d'accessibilité et principes visuels.

Ils ne sont pas obligés de partager :

- la disposition exacte des panneaux ;
- le modèle de document ;
- le viewport ou la surface de travail ;
- la timeline, la scène, la hiérarchie ou les inspecteurs ;
- les outils spécialisés et leurs interactions.

### 2.4 Principes visuels actuellement retenus

- Ne pas imposer l'indigo comme couleur d'action.
- Employer des boutons dark ou light selon leur rôle et le contexte de contraste.
- Utiliser le gradient conique de marque comme signature visuelle sur les boutons, avec une finesse et une intensité maîtrisées.
- Éviter de transformer le gradient en halo décoratif omniprésent.
- Garder les conventions d'accessibilité : focus visible, contrastes suffisants, cibles tactiles, navigation clavier et réduction des animations.

Ces principes constituent une direction de design, pas encore un design system complet.

## 3. Architecture fonctionnelle globale

### 3.1 Domaines de responsabilité

| Domaine | Responsabilité principale |
|---|---|
| Experience Platform | Shell applicatif, navigation, workspace, surfaces d'interface et design system |
| Studio Layer | Workflow, commandes, panneaux, règles d'interaction et composition de chaque studio |
| Creative Engine Layer | Modèles natifs, opérations métier, calculs, rendu et validation propres à chaque discipline |
| Agent Intelligence Layer | Compréhension, contexte, planification, sélection de capacités, politiques et évaluation |
| Creative Infrastructure | Exécution interactive, tâches de fond, rendu, conversion, import et export |
| Shared Platform Foundation | Identité, organisations, projets, ressources, stockage, permissions, historique et audit |

### 3.2 Relations entre domaines

```mermaid
flowchart TB
    EXP[Experience Platform]
    ST[Studio Layer]
    EN[Creative Engine Layer]
    AI[Agent Intelligence]
    RT[Creative Infrastructure]
    PF[Shared Platform Foundation]
    EXP --> ST
    ST --> EN
    AI -->|propose des opérations via capacités| EN
    EN --> RT
    ST --> PF
    EN --> PF
    AI --> PF
    RT --> PF
```

Le schéma représente des relations logiques, pas une topologie de déploiement.

### 3.3 Règle de dépendance

Les studios et moteurs peuvent appeler les services communs. Les services communs ne doivent pas dépendre des détails internes d'un studio particulier. L'intelligence utilise des contrats de capacités et ne doit pas accéder directement aux structures internes de stockage ou manipuler arbitrairement le document.

## 4. Platform Foundation

### 4.1 Identité, espaces et permissions

Responsabilités :

- comptes et profils utilisateurs ;
- organisations et espaces de travail ;
- membres, rôles et permissions ;
- propriété et partage des projets ;
- séparation stricte des données entre espaces et organisations ;
- journalisation des actions sensibles.

**À décider :** modèle exact des organisations, invitations, rôles, collaboration simultanée et offre multi-utilisateur.

### 4.2 Project Service

Le projet est l'enveloppe de cycle de vie. Il relie l'utilisateur, le studio, le document natif, les ressources, les versions et les exports.

Métadonnées conceptuelles minimales :

- `project_id` ;
- `workspace_id` ;
- `owner_id` ;
- `studio_id` ;
- `document_type` ;
- `document_schema_version` ;
- `title` et métadonnées descriptives ;
- `created_at`, `updated_at` ;
- `current_revision_id` ;
- statut du projet et politique de partage.

Le projet ne doit pas stocker dans son enveloppe un schéma universel qui prétend décrire tous les objets graphiques, musicaux, produits ou animés.

### 4.3 Document Model

Chaque Creative Engine possède son modèle natif. L'enveloppe commune référence ce document et gère son cycle de vie.

```text
MIRACraft Project
├── Project Metadata
├── Studio Reference
├── Native Document
│   ├── Engine ID
│   ├── Document Type
│   ├── Schema Version
│   └── Engine-owned Structure
├── Resource References
├── Revision History
├── Operation History
└── Export Records
```

Un moteur reste propriétaire de la sémantique de son document. Les autres modules ne doivent pas modifier directement sa structure interne.

### 4.4 Shared Asset & Resource System

Le système de ressources permet de référencer, organiser, versionner et réutiliser les ressources entre studios.

Types de ressources possibles :

- images et photographies ;
- objets vectoriels et illustrations ;
- logos, palettes, polices et éléments de marque ;
- personnages, rigs et séquences ;
- composants d'interface et prototypes ;
- sons, vidéos, modèles 3D et fichiers de référence ;
- documents et fichiers d'import.

Métadonnées conceptuelles : identifiant, type, propriétaire, espace, version, origine, format, dimensions ou propriétés pertinentes, droits d'utilisation connus, dépendances, empreinte et emplacement de stockage.

**Règle :** une ressource partagée n'est pas nécessairement un objet natif universel. Elle peut être transmise sous forme de référence, de copie, de dérivé ou de conversion, selon les capacités du moteur destinataire.

### 4.5 Storage & Media Infrastructure

Séparer conceptuellement :

- stockage des métadonnées et relations ;
- stockage des fichiers sources ;
- stockage des aperçus et dérivés ;
- fichiers temporaires et caches ;
- résultats des tâches de rendu et d'export.

Le choix des fournisseurs et technologies est **à décider** après les besoins de volumétrie, de latence, de coût et de traitement.

### 4.6 History & Revision Service

Le système doit pouvoir retrouver les états antérieurs d'un projet et expliquer les changements.

Concepts à distinguer :

- **Revision :** état cohérent du document à un instant donné ;
- **Operation :** action ou transformation qui modifie un document ;
- **Snapshot :** copie d'état servant à accélérer la restauration ;
- **Undo / Redo :** mécanisme propre au moteur, exposé via un contrat commun ;
- **Audit event :** trace de qui a demandé, autorisé ou exécuté une action.

Toutes les opérations ne sont pas nécessairement annulables par une simple inversion. Le moteur doit déclarer sa stratégie : opération inverse, restauration de snapshot, compensation ou absence d'annulation garantie.

## 5. Contrat commun des Studios et des Engines

### 5.1 Séparer Studio Manifest et Engine Manifest

Un studio décrit l'expérience métier. Un moteur décrit les capacités de création qu'il exécute. Un studio peut utiliser un moteur principal et plusieurs moteurs ou services auxiliaires.

**Studio Manifest — champs conceptuels :**

- identifiant et nom ;
- version du studio ;
- description et discipline ;
- types de projets pris en charge ;
- moteur(s) requis ;
- workflow et surfaces d'interface ;
- capacités visibles à l'utilisateur ;
- statut et dépendances.

**Engine Manifest — champs conceptuels :**

- identifiant et version du moteur ;
- types de documents natifs ;
- versions de schéma prises en charge ;
- capacités et opérations exposées ;
- formats d'import et d'export ;
- exigences de runtime ;
- règles de validation ;
- compatibilité et migrations disponibles.

### 5.2 Contrats communs d'un moteur

Chaque moteur doit exposer, selon son domaine :

1. `Document Adapter` — création, ouverture, lecture et sauvegarde du document natif.
2. `Capability Registry` — déclaration des capacités disponibles.
3. `Operation Registry` — catalogue des opérations exécutables.
4. `Validation Interface` — validation des documents et des opérations.
5. `Runtime Adapter` — accès au runtime interactif et/ou au traitement de fond.
6. `History Adapter` — révisions, annulation et rétablissement.
7. `Import / Export Adapter` — formats et conversions pris en charge.
8. `Migration Adapter` — évolution des versions de schéma.
9. `Resource Adapter` — consommation et publication de ressources partagées.

### 5.3 Découverte des capacités

La plateforme et les agents ne doivent pas coder en dur la liste de toutes les actions possibles. Ils interrogent les capacités déclarées par le moteur.

Une capacité doit préciser :

- son identifiant et sa version ;
- sa description ;
- ses paramètres et leurs types ;
- ses préconditions ;
- ses effets attendus ;
- son niveau de risque ;
- ses besoins de validation ;
- sa politique d'annulation ;
- les types de documents concernés.

## 6. Operation System — le mécanisme commun de modification

### 6.1 Principe

Les actions manuelles et les actions proposées par les agents doivent utiliser les capacités et règles métier des moteurs. L'IA ne doit pas écrire arbitrairement dans le document natif.

### 6.2 Cycle de vie d'une opération

```mermaid
flowchart TD
    A[Intention utilisateur ou action manuelle] --> B[Plan d'opérations]
    B --> C[Validation des paramètres et préconditions]
    C --> D[Présentation de la proposition]
    D --> E{Autorisation requise obtenue ?}
    E -->|Non| X[Refus ou abandon]
    E -->|Oui| F[Exécution par le moteur]
    F --> G[Validation du résultat]
    G --> H[Révision et événement d'historique]
    H --> I[Résultat présenté à l'utilisateur]
```

Pour préserver la maîtrise humaine, le comportement par défaut est de ne pas appliquer une proposition d'agent sans accord explicite de l'utilisateur.

### 6.3 Structure conceptuelle d'une opération

- `operation_id` ;
- `project_id` et `document_id` ;
- `engine_id` et `capability_id` ;
- version du schéma de paramètres ;
- références aux objets cibles ;
- paramètres ;
- révision attendue du document ;
- préconditions ;
- niveau de risque ;
- demandeur et autorisateur ;
- clé d'idempotence lorsque nécessaire ;
- état d'exécution ;
- résultats, erreurs et stratégie d'annulation.

### 6.4 États possibles

`draft` → `validated` → `awaiting_approval` → `approved` → `running` → `succeeded` / `failed` / `cancelled`.

Les états exacts et les transitions devront être spécifiés dans le contrat technique.

### 6.5 Concurrence et conflits

Une opération doit vérifier que le document n'a pas changé depuis la préparation de la proposition. En cas de divergence, le système doit invalider ou revalider la proposition, plutôt que d'écraser silencieusement un travail plus récent.

## 7. Agent Intelligence Architecture

### 7.1 Responsabilité

L'intelligence transforme une intention en plan d'actions explicites, adaptées au projet et aux capacités du studio. Elle n'est pas propriétaire du document natif.

### 7.2 Modules conceptuels

| Module | Responsabilité |
|---|---|
| Intent Understanding | Interpréter la demande et repérer les ambiguïtés |
| Context Manager | Rassembler le contexte autorisé du projet, du document et de la sélection |
| Task Planner | Décomposer la demande en étapes et opérations |
| Capability Registry Client | Découvrir les capacités disponibles du studio et du moteur |
| Policy & Approval | Appliquer permissions, limites et règles de confirmation |
| Model Gateway | Uniformiser l'accès aux modèles IA interchangeables |
| Execution Coordinator | Soumettre les opérations aux moteurs et suivre leur état |
| Result Evaluator | Contrôler le résultat et présenter les écarts ou erreurs |

### 7.3 Contexte contextualisé

Le contexte transmis à l'agent peut inclure, selon les permissions :

- studio et moteur actifs ;
- type de projet et version du document ;
- objets ou composants sélectionnés ;
- ressources liées ;
- historique pertinent ;
- contraintes déclarées par l'utilisateur ;
- capacités réellement disponibles.

Le contexte doit être limité au strict nécessaire et respecter les permissions du projet.

### 7.4 Agents spécialisés

Des agents spécialisés peuvent être définis par studio ou par tâche. Ils partagent le même cadre de permissions et d'opérations. Leur spécialisation ne leur donne pas un accès privilégié au document.

**À décider :** modèles, orchestration multi-agents, stratégies de mémoire, coûts, évaluations et politique de conservation des contextes.

## 8. Creative Infrastructure & Runtime

### 8.1 Deux classes d'exécution

**Interactive Runtime**

Pour les interactions qui doivent répondre directement : sélection, déplacement, dessin, édition de texte, manipulation de composants, lecture et aperçu.

**Background Execution Runtime**

Pour les tâches plus lourdes ou différées : génération, rendu haute qualité, conversion, export, traitement d'images, compilation de prototypes ou opérations complexes.

### 8.2 Job contract

Une tâche de fond doit posséder : identifiant, type, projet, moteur, paramètres versionnés, demandeur, état, progression si disponible, ressources consommées, résultat et erreurs.

Les tâches longues doivent pouvoir être suivies, annulées lorsque possible et reprises ou relancées selon leur nature.

### 8.3 Rendering, conversion et export

Les moteurs conservent la responsabilité sémantique de leur document. L'infrastructure peut fournir des services partagés de planification, d'exécution et de stockage des résultats, mais ne doit pas imposer un format de sortie unique.

## 9. Spécification de domaine — Graphic Studio & Graphic Engine

### 9.1 Mission

Permettre de concevoir et modifier des créations graphiques structurées : compositions, affiches, visuels éditoriaux, illustrations, documents visuels et créations vectorielles ou raster.

### 9.2 Périmètre fonctionnel à spécifier

- documents, pages et surfaces de travail ;
- viewport, zoom, déplacement et repères ;
- objets vectoriels et chemins ;
- images raster et traitements associés ;
- calques, groupes et ordre d'empilement ;
- sélection multiple et transformations ;
- texte, typographie et mise en page ;
- alignement, distribution et contraintes ;
- styles, couleurs, contours et remplissages ;
- effets et filtres, avec règles de non-destructivité à définir ;
- import, liaison de ressources et export ;
- historique et récupération.

### 9.3 Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Document & Artboard Model | Documents, pages, plans de travail et paramètres |
| Canvas Runtime | Rendu interactif, viewport, zoom et navigation |
| Vector Core | Géométrie, chemins, formes et opérations vectorielles |
| Raster Core | Images, pixels, masques et traitements raster |
| Layer & Group System | Hiérarchie, visibilité, verrouillage et ordre |
| Selection & Transform | Sélection, déplacement, rotation, mise à l'échelle et déformation |
| Typography Core | Texte, styles, polices et blocs typographiques |
| Layout & Alignment | Guides, alignement, distribution et règles de composition |
| Effects System | Effets, filtres et traitements non destructifs lorsque possible |
| Import / Export | Lecture et production des formats retenus |

### 9.4 Modèle natif — principes

Le document graphique doit préserver les objets et leurs propriétés, pas seulement une image aplatie. Les objets peuvent référencer des ressources externes, des styles et des dépendances. Les opérations doivent cibler des identifiants d'objets stables.

**À décider :** format natif, stratégie vectoriel/raster, modèle de texte, gestion des polices, moteur de rendu, performances attendues et formats d'interchange prioritaires.

### 9.5 Capacités à exposer aux agents

Exemples conceptuels : créer une forme, modifier un tracé, ajouter un texte, aligner des objets, appliquer un style, organiser des calques, redimensionner une composition ou préparer un export. Chaque capacité devra avoir un schéma et des règles de validation propres.

## 10. Spécification de domaine — Brand Studio & Brand Engine

### 10.1 Mission

Concevoir et maintenir une identité de marque cohérente comme un système structuré. Le résultat ne doit pas se limiter à un logo ou à une planche d'inspiration.

### 10.2 Périmètre fonctionnel à spécifier

- brief et stratégie de marque ;
- territoire créatif et références ;
- logo principal et variantes ;
- construction et variantes vectorielles ;
- palette et rôles des couleurs ;
- typographies et hiérarchies ;
- iconographie, motifs, formes et langage visuel ;
- règles de composition ;
- déclinaisons et applications ;
- charte et guidelines ;
- bibliothèque de ressources de marque ;
- contrôle de cohérence et export du kit.

### 10.3 Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Brand Brief Model | Objectifs, audience, positionnement et contraintes documentées |
| Brand Identity Model | Structure globale et relations entre éléments de l'identité |
| Logo System | Versions, variantes, zones de protection et règles d'usage |
| Color System | Palette, rôles, valeurs et combinaisons |
| Typography System | Familles, styles, échelles et usages |
| Visual Language | Formes, motifs, icônes, images et direction artistique |
| Application Templates | Déclinaisons sur supports et contextes |
| Guidelines Engine | Assemblage et publication des règles de marque |
| Brand Library | Ressources, versions, provenance et droits |
| Consistency Validation | Vérification des usages contre les règles définies |

### 10.4 Différence entre Graphic et Brand

Graphic Studio est un environnement généraliste de création graphique. Brand Studio est un environnement gouverné par un système d'identité : les composants, couleurs, logos et règles y sont liés et leurs usages peuvent être contrôlés.

Brand Studio peut utiliser les capacités du Graphic Engine pour éditer certains éléments visuels, mais il conserve son propre modèle métier de marque.

### 10.5 Modèle natif — principes

Le document Brand doit relier les actifs visuels à leurs rôles et règles : un logo n'est pas seulement un fichier, une couleur n'est pas seulement une valeur hexadécimale, et une police n'est pas seulement un nom de famille typographique.

**À décider :** structure du brief, niveau de contrainte des guidelines, modèle de validation, formats de logo et de charte, gestion des polices et export multi-supports.

## 11. Spécification de domaine — Product Design Studio & Product Design Engine

### 11.1 Mission

Accompagner la conception d'un produit numérique, depuis la compréhension du problème jusqu'aux interfaces, prototypes et spécifications transmissibles à l'implémentation.

### 11.2 Périmètre fonctionnel à spécifier

- brief produit et objectifs ;
- utilisateurs, besoins et contraintes ;
- exigences et cas d'usage ;
- architecture de l'information ;
- navigation et user flows ;
- wireframes ;
- composition UI ;
- composants, variantes et design tokens ;
- états et interactions ;
- prototypes interactifs ;
- documentation et handoff ;
- liens de traçabilité entre exigences, parcours, écrans et composants.

### 11.3 Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Product Brief Model | Problème, objectifs, audience, contraintes et hypothèses |
| Requirements Model | Besoins, exigences, critères et cas d'usage |
| Information Architecture | Arborescence, contenus et structure de navigation |
| User Flow Engine | Nœuds, transitions, conditions et parcours |
| Wireframe Engine | Structure fonctionnelle des écrans |
| UI Composition Engine | Écrans, frames, composants et propriétés visuelles |
| Design System Engine | Tokens, composants, variantes et règles |
| Interaction Model | États, actions et transitions interactives |
| Prototype Runtime | Exécution des interactions de démonstration |
| Traceability & Handoff | Liens de dépendance, documentation et export |

### 11.4 Modèle natif — principes

Les artefacts doivent être reliés. Une exigence peut être associée à un ou plusieurs cas d'usage, parcours, écrans et composants. Les changements doivent permettre d'identifier les artefacts potentiellement affectés.

Le moteur doit distinguer les données de conception (exigences, flux, composants) de leur représentation visuelle. Une interface ne doit pas être réduite à une image ou à du code généré non structuré.

### 11.5 Capacités à exposer aux agents

Exemples conceptuels : créer un parcours, ajouter un état, structurer une navigation, générer une première composition d'écran, instancier un composant, vérifier une cohérence ou produire une documentation. Les opérations doivent préserver les liens de traçabilité.

**À décider :** niveau de génération de code, formats d'export, compatibilité avec des outils de design externes, modèle de composants, breakpoints et moteur d'exécution des prototypes.

## 12. Spécification de domaine — Animation Studio & Animation Engine

### 12.1 Mission

Créer des animations éditables à partir de scènes structurées, d'éléments graphiques, de personnages, de mouvements et de temporalités maîtrisées.

### 12.2 Périmètre fonctionnel à spécifier

- projets, séquences et scènes ;
- import d'illustrations et d'éléments graphiques ;
- hiérarchie des objets et des calques ;
- personnages et éléments articulés ;
- rigging et contrôleurs ;
- timeline, pistes et images clés ;
- interpolation et courbes de mouvement ;
- animation d'objets, de formes et de personnages ;
- expressions et déformations selon les besoins ;
- effets et compositing ;
- audio et synchronisation ;
- aperçu, rendu et export.

### 12.3 Sous-systèmes proposés

| Sous-système | Responsabilité |
|---|---|
| Project & Sequence Model | Projets, séquences, scènes et durée |
| Scene Graph | Objets, relations hiérarchiques et transformations |
| Layer System | Organisation, visibilité et profondeur |
| Character Model | Structure des personnages et éléments articulés |
| Rigging Engine | Squelettes, contrôleurs et contraintes |
| Timeline Engine | Temps, pistes, clips et navigation temporelle |
| Keyframe System | Images clés et propriétés animables |
| Motion & Interpolation | Interpolation, courbes et comportement du mouvement |
| Effects & Compositing | Effets, couches et assemblage visuel |
| Audio Synchronization | Pistes audio, repères et synchronisation |
| Preview & Render | Lecture interactive, rendu et export |

### 12.4 Modèle natif — principes

L'animation doit conserver les objets, leur hiérarchie, les rigs, les contrôleurs, les pistes, les images clés et les paramètres de mouvement. Une vidéo rendue est un résultat d'export, pas le document source.

L'Animation Engine doit pouvoir consommer des ressources graphiques réutilisables sans supposer que chaque ressource importée possède déjà un rig ou une structure animable.

**À décider :** animation vectorielle ou raster ou hybride, approche de rigging, gestion des déformations, limites de temps réel, formats d'échange, audio et codecs de rendu.

## 13. Interopérabilité entre studios

### 13.1 Principe

Les studios échangent des ressources via le Shared Asset & Resource System et des contrats d'import/export typés. Ils ne doivent pas importer directement les structures internes privées d'un autre moteur.

### 13.2 Modes d'échange

- **Reference :** le studio destinataire référence la ressource source sans la copier.
- **Copy :** une copie indépendante est créée.
- **Derivative :** une ressource dérivée conserve une relation de provenance avec sa source.
- **Conversion :** le moteur destinataire transforme la ressource vers un format ou modèle qu'il sait exploiter.

Chaque échange doit préciser les propriétés conservées et celles qui peuvent être perdues.

### 13.3 Scénarios représentatifs

**Graphic → Brand :** création ou adaptation d'un logo ; Brand rattache le visuel à un rôle de marque et à ses règles.

**Brand → Graphic :** accès aux couleurs, logos, styles et ressources de marque pour les appliquer à une composition.

**Graphic → Animation :** transfert d'illustrations ou de personnages ; le moteur d'animation détermine les éléments exploitables pour la scène et le rigging.

**Brand → Product Design :** mise à disposition des tokens, composants et ressources de marque dans le système de design du produit.

**Product Design → Graphic :** réutilisation d'éléments visuels ou de références de composition, sans perdre la structure native du produit.

### 13.4 Dépendances et mises à jour

Une ressource liée peut évoluer. Le projet consommateur doit pouvoir détecter une nouvelle version et choisir de mettre à jour, conserver la version utilisée ou créer une copie. Aucune mise à jour ne doit modifier silencieusement un projet en cours.

## 14. Import, export et portabilité

Chaque moteur doit déclarer les formats pris en charge et le niveau de fidélité de chaque import/export.

Pour chaque format, documenter :

- prise en charge en lecture ou en écriture ;
- éléments conservés ;
- éléments convertis ou aplatis ;
- éléments non pris en charge ;
- gestion des ressources liées ;
- limites connues ;
- version du format si applicable.

La portabilité ne doit pas être confondue avec l'identité du format natif. Un projet MIRACraft doit rester éditable même lorsque son export externe est aplati.

## 15. Architecture technique — principes sans choix de stack

### 15.1 Organisation initiale

**Proposition : monolithe modulaire**, avec frontières de domaines strictes et contrats explicites. Cette option limite le coût opérationnel initial tout en permettant de séparer ultérieurement les traitements ou modules qui présentent un besoin mesurable d'isolation ou de scalabilité.

### 15.2 Modules logiques initiaux

- `identity-workspace` ;
- `project-management` ;
- `asset-resource-management` ;
- `revision-history` ;
- `operation-system` ;
- `agent-intelligence` ;
- `creative-runtime` ;
- `graphic-engine` ;
- `brand-engine` ;
- `product-design-engine` ;
- `animation-engine` ;
- `import-export` ;
- `notification-audit`.

Cette liste représente des frontières logiques, pas nécessairement des dépôts ou des services indépendants.

### 15.3 Critères pour extraire un service

L'extraction hors du monolithe doit être motivée par des éléments mesurables : charge de calcul, isolation de sécurité, cycle de déploiement, disponibilité, dépendances système, contraintes de GPU ou besoins de scalabilité indépendants.

### 15.4 Technologies à ne pas figer à ce stade

- framework frontend et stratégie de rendu ;
- base de données et moteur de recherche ;
- stockage objet ;
- moteur vectoriel et raster ;
- technologies de rendu et d'animation ;
- modèles IA et fournisseurs ;
- orchestration et système de jobs ;
- formats natifs et formats d'échange.

Le choix de chaque technologie doit être justifié par une matrice d'exigences, de performances, de licence, de coût, de portabilité et de maturité.

## 16. Sécurité, fiabilité et gouvernance

Exigences architecturales à prévoir :

- isolation des organisations et espaces de travail ;
- contrôle d'accès au niveau projet et ressource ;
- validation des fichiers importés et limites de traitement ;
- contrôle des opérations d'agents selon les permissions ;
- journalisation des actions et changements ;
- protection des secrets et des connexions aux fournisseurs ;
- gestion des erreurs et reprise des tâches ;
- sauvegarde et restauration des documents ;
- règles de conservation et suppression des données ;
- traçabilité des ressources et droits d'utilisation connus.

Les exigences chiffrées de disponibilité, latence, taille des documents, temps de rendu et coût par opération restent **à définir** par des scénarios d'usage et des tests.

## 17. Stratégie de validation de l'architecture

L'architecture doit être éprouvée par des scénarios verticaux, pas seulement par des diagrammes.

### 17.1 Scénario Graphic

Créer un document, ajouter des objets, les éditer, sauvegarder, fermer, rouvrir, annuler une opération, importer une ressource et exporter un résultat fidèle.

### 17.2 Scénario Brand

Créer une identité structurée, définir logos, couleurs et typographies, appliquer des règles, produire une déclinaison et générer un kit de marque sans aplatir les données natives.

### 17.3 Scénario Product Design

Créer une exigence, la relier à un parcours, concevoir un écran, associer des composants, exécuter un prototype et identifier les artefacts impactés lorsqu'une exigence change.

### 17.4 Scénario Animation

Importer une ressource graphique, construire une scène, organiser les éléments, créer un rig, poser des images clés, lire la séquence, sauvegarder, rouvrir et exporter.

### 17.5 Scénario transversal

Créer une ressource dans un studio, la publier dans la bibliothèque, la réutiliser dans un autre studio, gérer une nouvelle version et vérifier qu'aucun projet consommateur n'est modifié sans autorisation.

## 18. Critères d'acceptation de la fondation

La fondation ne sera considérée comme suffisamment définie que lorsque :

- un studio peut déclarer ses capacités sans modifier les autres studios ;
- un moteur possède et valide son modèle natif ;
- un projet peut être sauvegardé et rouvert avec sa structure intacte ;
- les opérations manuelles et agentiques utilisent des contrats cohérents ;
- une proposition d'agent peut être inspectée et autorisée avant application ;
- l'historique permet de retrouver les changements et d'annuler les opérations prises en charge ;
- les ressources peuvent être partagées sans imposer un format natif universel ;
- les imports et exports exposent leurs pertes éventuelles ;
- les quatre moteurs peuvent évoluer sans couplage direct de leurs modèles internes ;
- les scénarios verticaux des quatre studios sont réalisables avec les contrats communs.

## 19. Décisions ouvertes et registre des questions

Les questions suivantes doivent être traitées avant de figer les spécifications techniques.

### Produit et expérience

- Quels profils d'utilisateurs et niveaux d'expertise sont prioritaires ?
- Quels types de créations et cas d'usage doivent être servis en premier dans chaque studio ?
- Quelle part de l'expérience est commune, et quelles libertés d'organisation sont propres à chaque studio ?
- Quelles fonctions doivent être disponibles sur mobile, et lesquelles nécessitent le desktop ?

### Graphic Engine

- Quel équilibre entre vectoriel, raster, photo et édition éditoriale ?
- Quelle profondeur de non-destructivité est attendue ?
- Quels formats d'import/export sont prioritaires ?
- Quel degré de précision et de performance est requis pour le canvas ?

### Brand Engine

- Le brief stratégique est-il intégré au studio ou lié à un espace de projet distinct ?
- Quel niveau de contrôle automatique des règles de marque est attendu ?
- Quels supports et livrables de charte sont prioritaires ?

### Product Design Engine

- Quelle profondeur de traçabilité entre besoins, exigences, flows, écrans et composants ?
- Quelle place pour le code généré et le handoff développeur ?
- Quels formats d'import/export et écosystèmes externes doivent être compatibles ?

### Animation Engine

- Priorité au vectoriel, au raster, au rigging de personnages ou à une approche hybride ?
- Quels types de personnages, mouvements et styles sont visés ?
- Quelles attentes de lecture temps réel et de rendu final ?

### Plateforme et technologie

- Quel modèle d'organisation, de collaboration et de permissions ?
- Quelles exigences de sauvegarde, synchronisation et collaboration simultanée ?
- Quels volumes de documents, ressources et rendus sont anticipés ?
- Quels fournisseurs, moteurs open source ou bibliothèques sont admissibles selon les licences ?
- Quelles exigences de déploiement, résidence des données et conformité ?

## 20. Ordre de travail recommandé

Les spécifications détaillées ne doivent pas être écrites toutes en parallèle sans contrats communs.

1. Valider ce document de fondation et son vocabulaire.
2. Définir le Project Model, le Resource System et le Operation System.
3. Définir le contrat Studio Manifest / Engine Manifest et Capability Registry.
4. Spécifier le Graphic Engine en profondeur.
5. Vérifier les contrats communs sur un scénario Graphic complet.
6. Spécifier Brand Engine et son intégration au système de ressources graphiques.
7. Spécifier Product Design Engine et son modèle de traçabilité.
8. Spécifier Animation Engine et ses échanges avec les ressources graphiques.
9. Valider l'architecture agentique à partir des capacités réelles des moteurs.
10. Sélectionner les technologies sur la base des exigences obtenues.

---

## Annexe A — Glossaire

| Terme | Définition |
|---|---|
| Platform | Socle de services transversaux de MIRACraft |
| Workspace | Espace de travail qui regroupe membres, projets et ressources |
| Studio | Environnement métier spécialisé |
| Creative Engine | Moteur qui manipule et exécute le modèle natif d'une discipline |
| Native Document | Structure éditable propre à un moteur |
| Asset / Resource | Élément réutilisable ou fichier référencé par des projets |
| Capability | Action typée et déclarée qu'un moteur sait réaliser |
| Operation | Instance d'une action préparée pour être exécutée sur un document |
| Revision | État cohérent et identifiable d'un document ou projet |
| Snapshot | Copie d'état destinée notamment à la restauration |
| Runtime | Environnement qui exécute l'édition interactive ou un traitement |
| Agent | Composant intelligent qui comprend et prépare des tâches dans un cadre contrôlé |
| Manifest | Déclaration versionnée de l'identité, des capacités et des dépendances d'un studio ou moteur |

## Annexe B — Règles de rédaction des spécifications futures

Chaque module ou moteur devra documenter au minimum :

1. objectif et périmètre ;
2. responsabilités et exclusions ;
3. utilisateurs et scénarios ;
4. concepts et modèle de données ;
5. sous-systèmes ;
6. capacités et opérations ;
7. interfaces et contrats entrants/sortants ;
8. validations et erreurs ;
9. permissions et sécurité ;
10. sauvegarde, historique et migrations ;
11. import/export et interopérabilité ;
12. exigences de performance et critères d'acceptation ;
13. dépendances et décisions ouvertes.

Une fonctionnalité ne doit pas être considérée comme spécifiée tant que son comportement, ses données, ses erreurs et ses critères de vérification ne sont pas définis.
