# MIRACraft — Technical Architecture, Security & Validation

**Version :** 0.2  
**Document :** `11-technical-security-validation.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Architecture technique — principes sans choix de stack

### 1.1. Organisation initiale

**Proposition : monolithe modulaire**, avec frontières de domaines strictes et contrats explicites. Cette option limite le coût opérationnel initial tout en permettant de séparer ultérieurement les traitements ou modules qui présentent un besoin mesurable d'isolation ou de scalabilité.

### 1.2. Modules logiques initiaux

- `identity-workspace` ;
- `membership-access-control` ;
- `collaboration-platform` ;
- `realtime-presence-sync` ;
- `comments-review-handoff` ;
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
- `publishing-delivery` ;
- `destination-adapters` ;
- `notification-audit`.

Cette liste représente des frontières logiques, pas nécessairement des dépôts ou des services indépendants.

### 1.3. Critères pour extraire un service

L'extraction hors du monolithe doit être motivée par des éléments mesurables : charge de calcul, isolation de sécurité, cycle de déploiement, disponibilité, dépendances système, contraintes de GPU ou besoins de scalabilité indépendants.

### 1.4. Technologies à ne pas figer à ce stade

- framework frontend et stratégie de rendu ;
- base de données et moteur de recherche ;
- stockage objet ;
- moteur vectoriel et raster ;
- technologies de rendu et d'animation ;
- modèles IA et fournisseurs ;
- orchestration et système de jobs ;
- formats natifs et formats d'échange.

Le choix de chaque technologie doit être justifié par une matrice d'exigences, de performances, de licence, de coût, de portabilité et de maturité.


## 2. Sécurité, fiabilité et gouvernance

Exigences architecturales à prévoir :

- isolation des organisations et espaces de travail ;
- contrôle d'accès au niveau organisation, Workspace, projet, document et ressource ;
- séparation entre identité, appartenance, rôle, propriété et responsabilité opérationnelle ;
- réévaluation des permissions pendant les sessions collaboratives et révocation des accès actifs ;
- validation des fichiers importés et limites de traitement ;
- contrôle des opérations d'agents selon les permissions de leur initiateur ;
- attribution des opérations à leur auteur humain, agent ou processus ;
- protection des canaux de présence et de synchronisation ;
- journalisation des actions et changements ;
- protection des secrets et des connexions aux fournisseurs ;
- gestion des erreurs et reprise des tâches ;
- sauvegarde et restauration des documents ;
- règles de conservation et suppression des données ;
- traçabilité des ressources et droits d'utilisation connus.

Les exigences chiffrées de disponibilité, latence, taille des documents, temps de rendu, nombre de collaborateurs simultanés, temps de reconnexion et coût par opération restent **à définir** par des scénarios d'usage et des tests.

La politique de travail hors ligne, l'accès des collaborateurs externes et la propriété des créations sont des décisions produit ouvertes. L'architecture doit les laisser configurables sans contourner l'isolation des données ni les contrôles d'accès.

Les contrats et critères de validation de la collaboration sont détaillés dans `13-collaboration-platform.md`.


## 3. Stratégie de validation de l'architecture

L'architecture doit être éprouvée par des scénarios verticaux, pas seulement par des diagrammes.

### 3.1. Scénario Graphic

Créer un document, ajouter des objets, les éditer, sauvegarder, fermer, rouvrir, annuler une opération, importer une ressource et exporter un résultat fidèle.

### 3.2. Scénario Brand

Créer une identité structurée, définir logos, couleurs et typographies, appliquer des règles, produire une déclinaison et générer un kit de marque sans aplatir les données natives.

### 3.3. Scénario Product Design

Créer une exigence, la relier à un parcours, concevoir un écran, associer des composants, exécuter un prototype et identifier les artefacts impactés lorsqu'une exigence change.

### 3.4. Scénario Animation

Importer une ressource graphique, construire une scène, organiser les éléments, créer un rig, poser des images clés, lire la séquence, sauvegarder, rouvrir et exporter.

### 3.5. Scénario transversal

Créer une ressource dans un studio, la publier dans la bibliothèque, la réutiliser dans un autre studio, gérer une nouvelle version et vérifier qu'aucun projet consommateur n'est modifié sans autorisation.


## 4. Critères d'acceptation de la fondation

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

## 5. Sécurité et validation des workflows

Tout déclencheur, Run et Step doit être associé à un scope, un initiateur ou compte d'exécution autorisé, une politique et une trace d'audit. Les permissions sont revérifiées avant chaque action sensible et lors de la reprise d'un Run suspendu.

Les secrets sont gérés par références vers un service de secrets ; ils ne sont pas inclus en clair dans les définitions, templates, snapshots, exports ou logs. Les intégrations par webhook ou service externe doivent prévoir authentification, signatures, anti-rejeu, filtrage des destinations et protection contre SSRF/exfiltration.

Les boucles, branches parallèles, fan-out, durée, fréquence des triggers, volume de données et coûts doivent être limités par politique. Les nœuds de code arbitraire et l'exécution de binaires utilisateur sont hors périmètre initial. Les détails fonctionnels et les critères WF-001 à WF-032 figurent dans `18-creative-workflow-runtime-governance.md`.


## 6. Sécurité de publication et de livraison

Les permissions de créer un export, lancer un build, télécharger, publier, livrer, modifier une publication et retirer un contenu doivent être distinctes. Les permissions sont vérifiées sur le projet, le document, chaque ressource, la destination et les destinataires avant toute action sensible.

Les Destination Adapters utilisent des secrets référencés, des scopes minimaux, une allowlist de destinations, des limites de payload, une protection SSRF, des callbacks authentifiés et des logs expurgés. Les URLs temporaires ne doivent pas devenir des identifiants permanents ou des liens publics par défaut.

Les droits d'utilisation inconnus restent inconnus. Le système affiche les incertitudes et applique les règles de blocage ou de confirmation définies par le Workspace ou l'organisation ; il ne garantit pas juridiquement la titularité des droits.

La révocation d'un accès contrôlé par MIRACraft n'efface pas les copies déjà téléchargées. Le système ne doit pas prétendre supprimer un contenu distant sans confirmation du connecteur. Les contrôles fonctionnels sont définis dans les spécifications 20 à 22.


## 7. Quality Assurance & Validation

Le Quality Assurance & Validation System est responsable de l'orchestration des contrôles sur les créations. Il est distinct des tests d'ingénierie qui vérifient le code de MIRACraft, et distinct du Publishing Preflight qui vérifie la préparation technique d'une sortie donnée.

Les validators doivent déclarer versions, scopes, entrées, permissions, méthodes, preuves, limites et erreurs. Les validators tiers ou externes sont isolés, soumis à quotas et réseau minimal ; les documents et ressources utilisateur sont des entrées non fiables. Aucun script arbitraire contenu dans un document ne doit être exécuté par défaut.

Les contrôles IA sont identifiés comme assistés/non déterministes et soumis à la politique de données. Une sortie IA ne certifie ni droits juridiques ni conformité globale. Les rapports et preuves respectent les droits d'accès, la rétention, l'audit et l'expurgation des logs.

Les tests des moteurs et validators reposent sur des fixtures, tests de contrat, tests d'intégration, jeux de régression, golden renders lorsque pertinents, tests de sécurité et benchmarks. Les résultats de conformance d'un moteur ne remplacent pas le QA d'une création utilisateur. Voir les spécifications 23 à 25.

## 8. Sécurité et opérations — compléments v1.0

La v1.0 complète les principes de ce document par des spécifications spécialisées :

- `26` Agent Intelligence & Multi-Agent Orchestration ;
- `27` Model Gateway & AI Governance ;
- `28` Runtime, Compute & Media Processing ;
- `29` API, Event & Integration Architecture ;
- `30` Data Architecture & Information Lifecycle ;
- `31` Security, Privacy & Trust Architecture ;
- `32` Observability, Reliability & Operations ;
- `33` Usage Metering, Entitlements & Billing ;
- `34` Search, Discovery & Indexing ;
- `35` Notifications & Communication ;
- `36` Accessibility, Localization & Experience Standards ;
- `37` Extension, Connector & Developer Ecosystem ;
- `38` Deployment, Environments & Release Engineering ;
- `39` Product Analytics, Feedback & Learning ;
- `40` Architecture Closure & Implementation Readiness.

Les références externes contenues dans ces documents sont des bases de contrôle et non des attestations de conformité. Un audit de sécurité, une analyse juridique et des tests d'accessibilité restent requis avant toute revendication.

## Garde-fous de réalisation

- Appliquer le modèle C4 pour distinguer contexte système, conteneurs applicatifs, composants d'un conteneur et déploiement. Ne pas mélanger plusieurs niveaux dans un même schéma. Les diagrammes de séquence décrivent les échanges dynamiques ; ils ne remplacent pas les vues C4.
- Le monolithe modulaire reste la base proposée. Chaque extraction de service exige un ADR, un propriétaire, un besoin mesuré, un contrat, une stratégie de données et un coût opérationnel explicite.
- Les sept validation gates sont des jalons successifs ; toutes ne bloquent pas la première expérience de développement.

## Référentiels industriels applicables

C4 Model ; arc42 ; ISO/IEC/IEEE 29148:2018 ; ISO/IEC 25010:2023.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.
