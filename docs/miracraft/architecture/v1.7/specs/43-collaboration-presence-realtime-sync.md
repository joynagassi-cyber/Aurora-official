# MIRACraft — Collaboration : présence et édition en temps réel

**Document :** `43-collaboration-presence-realtime-sync.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Dérivée de la spécification `13-collaboration-platform.md` ; périmètre architectural proposé, décisions techniques à enregistrer séparément  
**Document parent :** [`13-collaboration-platform.md`](./13-collaboration-platform.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire comment plusieurs personnes voient la présence des autres, éditent un même document, synchronisent les modifications et récupèrent une session après une coupure. Le document traite les interactions de présence comme des données temporaires et les modifications acceptées comme des opérations durables.

Cette spécification complète le document parent. Elle ne crée pas un service déployable distinct par défaut. Les responsabilités décrites peuvent être implémentées comme modules internes du monolithe modulaire initial. Les choix de technologie restent soumis aux ADR indiqués dans le registre des décisions.

## Contenu repris et règles de lecture

Le contenu ci-dessous est extrait de la spécification parent afin de réduire sa taille et de rendre les sujets autonomes. Les critères d'acceptation communs restent dans le document parent lorsqu'ils y sont déjà déclarés ; ils ne sont pas dupliqués ici.

## 3. Presence & Session Management

### 3.1. Presence

Le système de présence fournit des informations temporaires aux collaborateurs autorisés :

- utilisateurs présents dans un document ;
- état de connexion ;
- curseur et sélection lorsque le moteur sait les exposer ;
- zone de travail ou contexte actif ;
- indicateur de saisie ou d'activité.

Les données de présence ne constituent pas l'historique permanent du document. Elles sont éphémères et leur durée de vie doit être bornée.

### 3.2. Sessions

Le Session Management doit gérer :

- ouverture et fermeture de session collaborative ;
- reconnexion ;
- expiration ;
- changement ou révocation des permissions ;
- invalidation des sessions devenues non autorisées ;
- état des participants et des connexions.

Un utilisateur révoqué ne doit plus recevoir de mises à jour du document après prise en compte de la révocation par le système.

## 4. Realtime Collaborative Editing

### 4.1. Deux canaux logiques

**Presence Channel :** transporte les informations temporaires de présence, de curseur, de sélection et d'activité.

**Document Synchronization Channel :** transporte les opérations persistantes acceptées par le moteur et enregistrées durablement.

La séparation logique doit être conservée même si une même infrastructure de transport est utilisée.

### 4.2. Contrat de synchronisation

Chaque moteur doit déclarer via son `Studio Collaboration Adapter` :

- les types d'opérations synchronisables ;
- les règles de validation ;
- les dépendances et préconditions ;
- les opérations fusionnables ;
- les conflits possibles ;
- sa stratégie de résolution ;
- les opérations qui requièrent confirmation ou verrouillage temporaire ;
- les mécanismes de reprise et de récupération.

### 4.3. Stratégie de concurrence

**Proposition :** stratégie hybride par moteur et type d'opération. Ne pas imposer CRDT ou OT universellement.

Pour la première conception, étudier un journal d'opérations durable, un ordonnancement cohérent des changements acceptés et une résolution sémantique fournie par le moteur.

Cas à couvrir :

- modifications indépendantes pouvant être fusionnées ;
- modification concurrente de la même propriété ;
- texte édité simultanément ;
- changement d'un composant dont dépendent d'autres éléments ;
- changements concurrents dans un parcours de produit ;
- modifications de la même scène ou des mêmes images clés.

### 4.4. Soft locks

Un moteur peut demander un verrouillage temporaire souple sur un objet, un composant ou une zone sensible. Le verrou avertit les autres collaborateurs ; il ne bloque pas systématiquement toute édition.

Le moteur doit préciser quand le verrou est nécessaire, sa durée, son expiration et le comportement en cas de déconnexion.

### 4.5. Reconnexion et modifications en attente

Le système doit détecter les opérations non confirmées, reprendre une session et présenter clairement les modifications en attente ou en conflit. Aucune opération ne doit être indiquée comme durablement enregistrée avant confirmation de sa persistance.

Le mode hors ligne complet reste **à décider**. Les contrats doivent néanmoins éviter de l'exclure par construction.
