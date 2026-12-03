# MIRACraft — Product Foundation

**Version :** 0.4
**Document :** `00-product-foundation.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Fondation produit et exigences
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Comment lire ce document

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


## 2. Vision et positionnement produit

### 2.1. Vision

MIRACraft est une plateforme SaaS de conception et de création assistée par intelligence artificielle. Elle permet de concevoir des projets complexes dans différentes disciplines tout en conservant la maîtrise humaine, la structure éditable et la possibilité de reprendre le travail à tout moment.

### 2.2. Proposition de valeur

MIRACraft doit réunir dans un environnement cohérent :

- des studios spécialisés par discipline ;
- de véritables moteurs de création, et non de simples interfaces de génération ;
- une intelligence capable de comprendre le contexte d'un projet et d'assister des tâches précises ;
- des documents natifs structurés et modifiables ;
- des ressources réutilisables entre studios ;
- des opérations traçables, contrôlables et réversibles lorsque la nature de l'opération le permet.

### 2.3. Priorité de conception actuelle

Les quatre studios à spécifier en profondeur en premier sont :

1. **Graphic Studio** — création graphique, illustration, vectoriel, composition et édition visuelle.
2. **Brand Studio** — identité de marque, systèmes visuels, chartes et ressources de marque.
3. **Product Design Studio** — conception de produits numériques, architecture, parcours, interfaces et prototypes.
4. **Animation Studio** — scènes, personnages, rigging, animation 2D, timeline et rendu.

D'autres disciplines pourront rejoindre la plateforme. Elles ne doivent pas détourner la conception détaillée de ces quatre moteurs prioritaires.

### 2.4. Principes non négociables

- **Maîtrise humaine :** l'utilisateur garde le contrôle des décisions et du résultat.
- **Éditabilité :** une création ne se réduit pas à son export final.
- **Spécialisation :** chaque discipline conserve ses outils, son modèle documentaire et ses interactions propres.
- **Interopérabilité :** les studios peuvent réutiliser des ressources sans uniformiser artificiellement leurs formats natifs.
- **IA découplée :** les agents ne sont pas les moteurs de création.
- **Exécution contrôlée :** les opérations passent par des capacités explicites, validées et traçables.
- **Évolutivité :** un nouveau studio doit pouvoir être ajouté sans réécrire le socle commun.
- **Réversibilité :** l'historique et les mécanismes d'annulation doivent être conçus dès le départ.
- **Collaboration native :** MIRACraft prend en charge le travail individuel, en équipe et en organisation, avec commentaires/annotations, édition simultanée, revue/validation, handoff et historique des contributions.


## 3. Modèle conceptuel de la plateforme

### 3.1. Les quatre notions centrales

| Notion | Définition | Ce qu'elle ne doit pas devenir |
|---|---|---|
| Platform | Services transversaux, identité, projets, ressources, sécurité et navigation | Un éditeur universel qui impose les mêmes concepts à toutes les disciplines |
| Studio | Environnement spécialisé qui rassemble workflow, interface, outils et capacités d'une discipline | Une simple page de présentation ou une collection de prompts |
| Creative Engine | Système qui crée, lit, transforme, valide, affiche et exporte les documents natifs | Un wrapper autour d'un modèle IA |
| Agent Intelligence | Compréhension, planification, sélection des capacités, proposition et évaluation | Un système qui modifie directement les documents sans passer par les moteurs |

### 3.2. Espaces de l'expérience

**A. Home / Creative Workspace**

Point d'entrée global : projets récents, projets épinglés, espaces de travail, ressources, activité et accès à la création.

**B. Studio Hub**

Espace de découverte des studios. Il présente les disciplines, leurs capacités, les types de projets possibles et les projets existants associés.

**C. Studio Workspace**

Environnement de création spécialisé. Son organisation dépend du moteur : canvas et calques pour le graphique, système de marque pour Brand, artefacts et prototype pour Product Design, scène et timeline pour Animation.

**D. Assistant contextuel**

Assistance attachée au projet et au studio actifs. L'assistant doit connaître le document, la sélection, les ressources et les capacités disponibles dans le contexte courant. Il ne doit pas être un chatbot générique déconnecté du travail.

### 3.3. Conventions communes sans uniformisation des éditeurs

Les studios peuvent partager :

- navigation générale et changement de studio ;
- gestion du projet, sauvegarde et historique ;
- accès aux ressources ;
- raccourcis et conventions clavier communes ;
- centre de notifications et état des tâches ;
- assistance contextuelle ;
- système d'opérations et de validation ;
- collaboration, commentaires, revue et notifications selon les capacités du document ;
- règles d'accessibilité et principes visuels.

Ils ne sont pas obligés de partager :

- la disposition exacte des panneaux ;
- le modèle de document ;
- le viewport ou la surface de travail ;
- la timeline, la scène, la hiérarchie ou les inspecteurs ;
- les outils spécialisés et leurs interactions.

### 3.4. Principes visuels actuellement retenus

- Le fond principal sombre de MIRACraft est le noir OLED pur `#000000`.
- La palette chromatique de la plateforme doit provenir exclusivement des couleurs visibles dans le papillon fourni par l'utilisateur.
- Ne pas ajouter de palette d'accent arbitraire ni imposer l'indigo.
- Employer des boutons dark ou light selon leur rôle, leur surface et le contraste nécessaire.
- Utiliser le gradient conique issu du logo sur les boutons comme signature visuelle ; sa finesse et sa précision doivent être réglables.
- Éviter de transformer le gradient en halo décoratif omniprésent.
- Les variations de surface sur le fond OLED peuvent utiliser des transparences du reflet clair échantillonné dans le logo, plutôt qu'une gamme arbitraire de gris ou de bleus-noirs.
- Garder les conventions d'accessibilité : focus visible, contrastes mesurés, cibles tactiles, navigation clavier et réduction des animations.

Ces contraintes sont retenues. Les échantillons chromatiques du logo sont documentés dans `16-miracraft-visual-foundation.md`. L'ordre et la position exacts des stops, les opacités, la typographie et l'existence d'un thème clair global restent à préciser.

### 3.4 bis. Conception centrée sur l'utilisateur

Les parcours et interfaces de MIRACraft doivent être élaborés à partir des tâches, contextes et capacités des personnes qui les utilisent, puis évalués avec des utilisateurs représentatifs. ISO 9241-210:2019 est une référence de processus pour la conception centrée sur l'humain ; elle ne remplace pas les observations ni les tests utilisateurs. WCAG 2.2 est traité séparément dans `36-accessibility-localization-experience-standards.md`.

### 3.5. Design Systems : séparation des responsabilités

MIRACraft distingue trois domaines :

- **Platform Design System** : système interne de l'application MIRACraft, gouverné par l'équipe produit et soumis aux contraintes visuelles de `16-miracraft-visual-foundation.md`.
- **User-Created Design Systems** : tokens, composants, variantes, états, modes, bibliothèques et règles créés par les utilisateurs pour leurs propres produits. Ils restent libres de leur identité chromatique ; les contraintes du logo MIRACraft ne leur sont pas imposées.
- **Brand Identity Systems** : identités de marque produites dans Brand Studio, qui peuvent publier des valeurs et ressources sélectionnées vers un Design System utilisateur.

Ces domaines échangent des valeurs et ressources par des contrats explicites, sans se confondre. Voir `15-design-system-component-management.md`.


## 4. Architecture fonctionnelle globale

### 4.1. Domaines de responsabilité

| Domaine | Responsabilité principale |
|---|---|
| Experience Platform | Shell applicatif, navigation, workspace, surfaces d'interface et design system |
| Studio Layer | Parcours métier, commandes, panneaux, règles d'interaction et composition de chaque studio |
| Creative Engine Layer | Modèles natifs, opérations métier, calculs, rendu et validation propres à chaque discipline |
| Agent Intelligence Layer | Compréhension, contexte, planification, sélection de capacités, politiques et évaluation |
| Creative Infrastructure | Exécution interactive, tâches de fond, rendu, conversion, import et export |
| Shared Platform Foundation | Identité, organisations, projets, ressources, stockage, permissions, historique et audit |
| Collaboration Platform | Présence, synchronisation, commentaires, revue, handoff, activité et sessions |
| Creative Workflow & Automation | Définitions, versions, déclencheurs, contrôle de flux, exécution durable et coordination inter-studios |
| Publishing & Delivery | Preflight, builds, artifacts, packages, publications, destinations et livraisons contrôlées |

### 4.2. Relations entre domaines

```mermaid
flowchart TB
    EXP[Experience Platform]
    ST[Studio Layer]
    EN[Creative Engine Layer]
    AI[Agent Intelligence]
    RT[Creative Infrastructure]
    PF[Shared Platform Foundation]
    WF[Creative Workflow & Automation]
    PD[Publishing & Delivery]
    EXP --> ST
    ST --> EN
    AI -->|propose des opérations| OP
    EN --> RT
    EN -->|événements de domaine| WF
    ST --> PF
    EN --> PF
    AI --> PF
    WF -->|orchestre les capacités déclarées| OP
    OP[Operation System]
    WF --> OP
    OP --> EN
    WF --> RT
    WF --> PF
    PD --> RT
    PD --> PF
    PD --> EN
    RT --> PF
```

Le schéma représente des relations logiques, pas une topologie de déploiement.

### 4.3. Règle de dépendance

Les studios et moteurs peuvent appeler les services communs. Les services communs ne doivent pas dépendre des détails internes d'un studio particulier. L'intelligence utilise des contrats de capacités et ne doit pas accéder directement aux structures internes de stockage ou manipuler arbitrairement le document.

### 4.4. Creative Workflow & Automation

**Proposition d'architecture :** ajouter un domaine transversal `Creative Workflow & Automation Engine`. Il permet de définir, versionner et orchestrer des processus qui enchaînent des capacités déclarées par les studios et services communs.

Ce domaine ne remplace ni Agent Intelligence, ni Operation System, ni les Creative Engines. Il orchestre le contrôle de flux ; les moteurs exécutent les opérations métier et restent propriétaires de leurs documents natifs. Les définitions, le runtime et les intégrations sont détaillés dans `17-creative-workflow-automation-engine.md`, `18-creative-workflow-runtime-governance.md` et `19-creative-workflow-studio-integration.md`.


## 5. Publishing & Delivery

**Proposition d'architecture :** un domaine transversal transforme les révisions natives en artifacts et packages traçables, puis permet de les exporter, publier ou livrer selon des permissions et politiques explicites.

Les trois actions sont distinctes :

- Export : produire un fichier ou package à partir d'une révision et d'un profil précis.
- Publication : rendre un artifact accessible sur une destination avec une visibilité et un cycle de vie définis.
- Delivery : remettre des livrables déterminés à des destinataires avec des droits d'accès précis.

Le Handoff de Collaboration Platform reste la transmission de responsabilité ou de travail. Il n'est pas un synonyme de Delivery. Les documents 20 à 22 définissent les modèles, profils, builds, destinations et gouvernance.


## 6. Quality Assurance & Validation

**Orientation de conception à valider :** MIRACraft ajoute un domaine transversal `Quality Assurance & Validation` pour évaluer les documents natifs, dépendances et artifacts selon des Quality Profiles contextuels. Il ne crée pas de score universel de qualité et ne remplace ni Review & Approval, ni Publishing Preflight, ni les tests d'ingénierie des moteurs.

Les contrôles déterministes, heuristiques, assistés par IA et humains doivent être identifiés séparément. Les Creative Engines possèdent la sémantique de leurs documents et déclarent leurs validators ; la plateforme planifie les Runs, applique les politiques, conserve les preuves et produit les rapports.

Voir `23-quality-assurance-validation-foundation.md`, `24-validation-engine-runtime-evidence.md` et `25-studio-quality-profiles-conformance.md`.

## 7. Architecture Foundation v1.0

La baseline v1.0 rassemble les domaines transversaux nécessaires à la plateforme : Agent Intelligence, Model Gateway, Runtime/Compute, API/Event, Data Lifecycle, Security/Privacy, Observability, Metering/Entitlements, Search, Notifications, Accessibility/Localization, Extensions, Release Engineering et Product Analytics.

Cette clôture signifie que les domaines, responsabilités et décisions ouvertes sont cartographiés. Elle ne signifie ni que tous les comportements sont validés par des utilisateurs, ni que la stack, les fournisseurs, les formats ou les seuils de production sont choisis. Voir `40-architecture-closure-implementation-readiness.md`.

## 8. Gouvernance des droits et opérations de plateforme

La plateforme conserve la provenance, les déclarations de droits, les licences, les restrictions et les preuves attachées aux ressources et livrables. Elle distingue les droits d'utilisation des droits de propriété, et le rôle de propriétaire d'un compte de celui de titulaire d'un droit. Les actions de support et d'administration du service sont séparées des droits d'accès aux créations privées.

Voir `41-ip-rights-licensing-creative-provenance.md` et `42-platform-admin-support-trust-operations.md`. Ces documents définissent les contrôles techniques possibles, pas une décision juridique universelle.

## Garde-fous d'utilité issus de la revue

- La vision produit n'est pas une liste d'engagements de livraison. Chaque capacité doit être reliée à un parcours utilisateur, à un problème observé et à une preuve d'usage attendue.
- Le périmètre des quatre studios doit être découpé en capacités MVP, capacités ultérieures et éléments explicitement exclus.
- Le modèle « plateforme commune + moteurs spécialisés » est une direction d'architecture ; il ne justifie pas de créer un service indépendant pour chaque domaine.
- Les exigences produit doivent suivre le modèle de traçabilité défini dans `DOCUMENTATION-STANDARD.md` et `templates/REQUIREMENT-TEMPLATE.md`.

## Référentiels industriels applicables

ISO/IEC/IEEE 29148:2018 (ingénierie des exigences) ; ISO/IEC 25010:2023 (modèle de qualité produit) ; arc42 (documentation d’architecture, pratique).

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.
