# MIRACraft — Glossaire commun

Les définitions ci-dessous servent de vocabulaire commun. Les noms anglais sont conservés lorsqu’ils correspondent à une pratique ou un standard courant ; leur sens est expliqué en français.

| Terme | Définition simple dans MIRACraft | À ne pas confondre avec |
|---|---|---|
| Studio | Espace métier dans lequel l’utilisateur réalise un type de création. | Moteur logiciel. |
| Engine / moteur | Logiciel qui crée, modifie, affiche ou rend le document natif d’un studio. | Agent IA ou interface seule. |
| Document natif | Structure éditable propre à un moteur (objets, calques, pistes, scènes, composants). | Fichier exporté aplati. |
| Project / projet | Conteneur de travail qui relie documents, ressources, membres, versions et livrables. | Document natif lui-même. |
| Resource / ressource | Élément réutilisable ou fichier géré par la plateforme, avec versions et droits connus. | Document natif complet. |
| Asset | Média ou élément créatif utilisé dans un projet (image, police, son, modèle, illustration…). | Toutes les données du produit. |
| Representation / dérivé | Aperçu, miniature, proxy ou conversion produite depuis une ressource source. | Source originale. |
| Token de design | Valeur nommée réutilisable (couleur, espace, typo, rayon, etc.). | Composant d’interface. |
| Component / composant | Élément d’interface réutilisable avec propriétés, variantes et états. | Token simple. |
| Design System | Ensemble structuré de tokens, composants et règles cohérentes pour concevoir un produit. | Identité de marque seule ou système visuel de MIRACraft. |
| Operation / opération | Modification métier validée et enregistrable sur un document natif. | Mouvement de curseur ou sélection temporaire. |
| Revision / révision | État identifié d’un document à un moment donné. | Chaque frappe ou événement UI. |
| Snapshot | Copie d’un état à un instant donné, utile pour ouvrir/restaurer sans rejouer tout l’historique. | Sauvegarde de toute la base. |
| Event / événement | Fait qui s’est déjà produit et est annoncé aux abonnés. | Commande qui demande une action. |
| Command / commande | Demande de réaliser une action. | Événement. |
| Job / tâche de fond | Travail exécuté en arrière-plan (rendu, conversion, export, validation lourde). | Workflow complet. |
| Workflow | Enchaînement d’étapes, conditions et validations qui contrôlent un processus. | Agent IA ou job unique. |
| Agent IA | Logiciel utilisant un modèle et des outils pour comprendre, planifier ou proposer des actions sous permissions. | Moteur créatif. |
| Orchestrateur | Composant qui organise les tâches et délégations d’agents. | Ensemble de modèles indépendants nécessairement. |
| Model Gateway | Adaptateur contrôlé vers un ou plusieurs fournisseurs de modèles IA. | Moteur de création. |
| Capability / capacité | Action déclarée qu’un moteur ou service sait réaliser avec un contrat d’entrée/sortie. | Autorisation d’exécuter l’action. |
| Adapter / adaptateur | Couche qui traduit un contrat commun vers les données ou fonctions d’un moteur/service. | Conversion universelle sans perte. |
| Manifest | Fichier décrivant identité, version, capacités et dépendances d’un composant. | Code exécutable ou contrôle d’accès. |
| Artifact / livrable | Fichier ou paquet généré à partir d’une révision et de dépendances précises. | Document de travail vivant. |
| Export | Production d’un fichier ou d’un paquet. | Publication ou transfert de propriété. |
| Publication | Mise à disposition d’un résultat sur une destination. | Export local. |
| Delivery / livraison | Remise contrôlée d’un livrable à un destinataire. | Handoff interne de responsabilité. |
| Handoff | Transmission de responsabilité ou du contexte de travail à une personne, équipe ou studio. | Livraison contractuelle au client. |
| RBAC | Attribution des permissions à travers des rôles. | Identité / appartenance. |
| Tenant | Périmètre de données isolé d’une organisation ou d’un compte selon le modèle retenu. | Un simple identifiant opaque. |
| Idempotence | Répéter une même demande sans créer deux fois le même effet métier. | Livraison exactly-once garantie par magie. |
| Transactional Outbox | Méthode pour enregistrer un changement et l’événement à publier dans une même transaction, puis publier de façon fiable. | Bus d’événements complet. |
| CRDT | Structures de données conçues pour fusionner certaines modifications concurrentes. | Solution universelle pour tout document. |
| OT | Transformation d’opérations pour gérer des éditions concurrentes, notamment textuelles. | Synchronisation universelle. |
| ADR | Registre concis d’une décision d’architecture et de ses conséquences. | Document de conception complet. |
| C4 | Modèle de vues pour représenter l’architecture à plusieurs niveaux de zoom. | Diagramme de workflow. |
| arc42 | Modèle pratique de documentation d’architecture en sections. | Norme de conformité ISO. |
| DTCG | Groupe communautaire qui publie un format d’échange de design tokens. | Standard W3C complet des composants. |
| C2PA | Spécification de Content Credentials pour associer à des médias des assertions de provenance signées. | Preuve absolue de vérité ou de droits. |
| PROV-O | Ontologie W3C pour représenter et échanger des informations de provenance. | Base de données imposée. |
| SBOM / BOM | Inventaire structuré des composants logiciels ou matériels d’un produit. | Inventaire complet des droits médias. |
| SLO | Objectif de niveau de service mesurable sur un parcours ou une capacité. | Engagement marketing non mesuré. |
| RPO / RTO | Perte de données maximale visée / délai visé pour restaurer un service après incident. | Valeurs à inventer avant analyse. |
| Preflight | Vérifications exécutées avant export, publication ou livraison. | Certification globale du contenu. |
| Sandbox | Environnement isolé et limité pour exécuter du code ou traiter un contenu non fiable. | Simple dossier temporaire. |
| Vertical slice / tranche verticale | Petite capacité de bout en bout incluant interface, logique, données, moteur et tests. | Développement d’une couche entière seule. |


## Termes techniques complémentaires

| Terme | Définition simple dans MIRACraft | À ne pas confondre avec |
|---|---|---|
| API (Application Programming Interface) | Interface documentée permettant à un logiciel ou module d'appeler une capacité d'un autre. | Une fonction interne qui n'a pas besoin d'être exposée sur le réseau. |
| BFF (Backend for Frontend) | Petit backend adapté aux besoins d'une interface cliente, notamment pour protéger les secrets et agréger les appels. | Une règle obligatoire pour toutes les architectures web. |
| BPMN | Notation standard pour représenter un processus métier avec activités, événements et décisions. | Le format d'exécution interne obligatoire des workflows MIRACraft. |
| Build | Étape qui assemble des entrées versionnées pour produire un livrable reproductible. | Le document natif en cours d'édition. |
| CDN (Content Delivery Network) | Réseau de serveurs qui distribue des fichiers depuis un emplacement proche de l'utilisateur. | Le stockage de référence ou la source de vérité. |
| CI/CD | Pratiques d'intégration continue et de livraison/déploiement automatisées du logiciel. | Une garantie que chaque release est sûre sans tests. |
| CSRF | Attaque qui tente de faire exécuter une action par le navigateur d'un utilisateur déjà authentifié. | XSS ou vol direct de mot de passe. |
| DAG (Directed Acyclic Graph) | Graphe de tâches dont les dépendances ne forment pas de boucle. | Un workflow qui autorise automatiquement des boucles. |
| DTCG | Design Tokens Community Group ; groupe qui publie un format d'échange de tokens de design. | Un standard complet pour tous les composants. |
| ETag | Identifiant de version d'une ressource HTTP pouvant aider à détecter une modification concurrente. | Une autorisation d'accès. |
| Feature flag | Interrupteur de configuration permettant d'activer progressivement une fonction. | Un contrôle de permission ou un mécanisme de sécurité. |
| GPU | Processeur spécialisé utile pour certains calculs graphiques ou parallèles. | Une exigence automatique pour chaque studio. |
| HTTP | Protocole de communication couramment utilisé entre navigateur, API et services. | Un modèle de données. |
| IdP (Identity Provider) | Service qui authentifie un utilisateur et fournit des informations d'identité. | Le système d'autorisation de chaque projet. |
| MFA | Authentification multifacteur : utilisation de plusieurs facteurs de vérification. | Une garantie absolue contre la compromission. |
| OAuth 2.0 | Cadre d'autorisation permettant à une application d'obtenir un accès délégué limité. | Un protocole d'authentification à utiliser seul ; OpenID Connect complète ce besoin. |
| OIDC (OpenID Connect) | Couche d'identité construite au-dessus d'OAuth 2.0 pour authentifier un utilisateur. | OAuth 2.0 seul. |
| PKCE | Mécanisme OAuth qui protège l'échange du code d'autorisation, particulièrement pour les clients publics. | Un secret client stocké dans le navigateur. |
| Rate limit / limite de débit | Règle qui limite la fréquence des requêtes ou actions. | Un quota de stockage ou de facturation. |
| Renderer / moteur de rendu | Composant qui affiche un document ou calcule son rendu visuel. | Le modèle natif qui conserve la structure éditable. |
| Retry / nouvelle tentative | Relance contrôlée d'une opération après une erreur réessayable. | Une garantie que toute opération peut être répétée sans risque ; l'idempotence doit être prévue. |
| SSRF | Vulnérabilité où un serveur est amené à faire des requêtes réseau vers des destinations non autorisées. | Une attaque uniquement côté navigateur. |
| Worker | Processus qui exécute des tâches en arrière-plan. | Un microservice obligatoirement indépendant. |
| Webhook | Requête HTTP envoyée à une URL déclarée pour signaler un événement. | Une livraison garantie une seule fois ou une preuve d'acceptation. |
| XSS | Injection de script dans un contexte affiché par une application Web. | CSRF. |

Les préfixes tels que `COL`, `RES`, `GFX`, `ANI`, `QAV` ou `ADR` sont des identifiants documentaires internes. Leur sens est défini par le document qui les introduit ; ils ne sont ni des standards ni des composants logiciels.


## Termes techniques des quatre moteurs

| Terme | Définition simple dans MIRACraft | À ne pas confondre avec |
|---|---|---|
| Renderer / moteur de rendu | Composant qui dessine le document à l'écran ou produit des images/frames. | Document natif ou moteur métier complet. |
| Canvas | Surface sur laquelle l'utilisateur voit et manipule des objets. | Modèle de données du document. |
| Scene graph | Arbre d'objets avec relations parent/enfant, transforms et ordre d'affichage. | Timeline ou liste de fichiers. |
| Path / tracé | Forme vectorielle définie par points et courbes. | Image bitmap. |
| Raster | Image composée de pixels. | Document vectoriel. |
| Vectoriel | Formes décrites par géométrie, tracés, textes et styles. | Simple export SVG. |
| Shaping typographique | Calcul de glyphes et positions à partir de texte, police et règles d'écriture. | Choix de police ou dessin des pixels uniquement. |
| Keyframe / image clé | Valeur d'une propriété à un instant précis de l'animation. | Image de film exportée. |
| Timebase | Unité et cadence utilisées pour représenter le temps d'une timeline. | Fréquence de rafraîchissement de l'écran. |
| Animatic | Prévisualisation chronométrée du storyboard avec durée et audio provisoire. | Film d'animation final. |
| Rigging | Mise en place des articulations et contrôleurs d'un personnage. | Dessin du personnage. |
| POC | Prototype court conçu pour vérifier une hypothèse technique ou produit. | Fonctionnalité de production. |
| SBOM | Inventaire des composants logiciels et de leurs licences/dépendances. | Inventaire des images et médias d'un projet. |
| Idempotent worker | Traitement qui peut être relancé sans créer plusieurs fois le même effet métier. | Job qui n'échoue jamais. |
| S3-compatible | Interface de stockage objet qui suit tout ou partie de l'API S3. | Garantie que toutes les fonctions de deux fournisseurs sont identiques. |
| OIDC | Protocole d'identité construit sur OAuth 2.0 pour authentifier un utilisateur. | Système d'autorisation interne complet. |

## Termes techniques ajoutés v1.5

- **Supabase :** plateforme backend managée utilisée pour Auth, PostgreSQL, Storage, Realtime, Edge Functions et Queues.
- **Edge Function :** petite fonction serveur appelée à la demande ; adaptée aux validations courtes, webhooks et intégrations, pas aux gros rendus.
- **RLS (Row Level Security) :** règles PostgreSQL qui décident quelles lignes un utilisateur peut lire ou modifier.
- **pgmq / Supabase Queues :** file de messages stockée dans PostgreSQL ; un worker consomme les messages.
- **Worker / processus de traitement :** programme séparé qui exécute un travail long (image, vidéo, export) hors de l'interface et des fonctions Edge.
- **CanvasKit :** interface WebAssembly de Skia pour dessiner sur un canvas, avec backend WebGL décrit par sa documentation ; ce n'est pas un éditeur complet.
- **Scene Graph / graphe de scène :** organisation hiérarchique d'objets visuels ; ne pas le confondre avec la timeline ou le rig d'animation.
- **WASM / WebAssembly :** format permettant d'exécuter du code compilé dans le navigateur.
- **Muxing :** assemblage des pistes audio/vidéo encodées dans un fichier conteneur comme MP4 ou WebM.
