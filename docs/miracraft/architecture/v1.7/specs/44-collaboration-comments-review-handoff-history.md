# MIRACraft — Collaboration : commentaires, validation et transmission

**Document :** `44-collaboration-comments-review-handoff-history.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Dérivée de la spécification `13-collaboration-platform.md` ; périmètre architectural proposé, décisions techniques à enregistrer séparément  
**Document parent :** [`13-collaboration-platform.md`](./13-collaboration-platform.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire les interactions qui encadrent le travail partagé : commentaires ancrés dans les documents, demandes de révision, décisions d’approbation, transfert de responsabilité et historique des contributions. Les autorisations et modèles d'organisation restent définis dans le document parent.

Cette spécification complète le document parent. Elle ne crée pas un service déployable distinct par défaut. Les responsabilités décrites peuvent être implémentées comme modules internes du monolithe modulaire initial. Les choix de technologie restent soumis aux ADR indiqués dans le registre des décisions.

## Contenu repris et règles de lecture

Le contenu ci-dessous est extrait de la spécification parent afin de réduire sa taille et de rendre les sujets autonomes. Les critères d'acceptation communs restent dans le document parent lorsqu'ils y sont déjà déclarés ; ils ne sont pas dupliqués ici.

## 3. Comments & Annotations

### 3.1. Capacités

Un fil de commentaires doit prendre en charge :

- auteur et horodatage ;
- contenu et réponses ;
- mentions de collaborateurs ;
- état ouvert ou résolu ;
- cible native ;
- version ou révision de référence ;
- pièces jointes ou références de ressources si autorisées ;
- droits de lecture et de réponse.

### 3.2. Ancrage sémantique et spatial/temporel

Chaque annotation doit distinguer :

1. **Ancrage sémantique** : identifiant stable de l'objet, du composant, du nœud ou de l'élément ciblé.
2. **Ancrage spatial ou temporel** : coordonnées, zone visuelle, intervalle temporel ou position lorsque cela est pertinent.

Exemples par studio :

| Studio | Cibles potentielles |
|---|---|
| Graphic | objet, calque, artboard, zone du canvas |
| Brand | logo, variante, couleur, typographie, composant de marque |
| Product Design | écran, composant, nœud de parcours, propriété |
| Animation | scène, calque, personnage, intervalle temporel, image clé |

### 3.3. Évolution des cibles

Un déplacement ne doit pas rompre un ancrage sémantique stable. Si une cible est supprimée ou fusionnée, le commentaire est conservé et marqué comme orphelin ou à remapper. Le système ne doit pas supprimer silencieusement la discussion.

## 4. Review & Approval

### 4.1. Principe

Une revue porte sur une révision précise et immuable du document, et non sur un projet dont le contenu pourrait évoluer pendant la revue.

### 4.2. Cycle proposé

`Draft → Submitted → InReview → Approved | ChangesRequested | Rejected`

Après des changements, une nouvelle révision peut être soumise. L'approbation d'une révision ne s'étend pas automatiquement aux versions ultérieures.

### 4.3. Entités conceptuelles

`ReviewRequest` : projet, document, révision soumise, demandeur, réviseurs assignés, échéance éventuelle, statut.

`ReviewDecision` : demande, réviseur, décision, commentaires, horodatage, révision examinée.

### 4.4. Modes d'approbation à supporter

- approbation par un réviseur ;
- approbations successives ;
- approbations multiples selon une règle configurable.

Le mécanisme exact de quorum, de délégation et de validation obligatoire est **à décider** avec les besoins organisationnels.

## 5. Handoff & Work Transfer

### 5.1. Objectif

Transmettre un travail, une responsabilité, un projet ou un document entre personnes, équipes, Workspaces ou studios, en préservant la provenance, les dépendances, les permissions et les limites de conversion.

### 5.2. Types de transfert

| Mode | Comportement |
|---|---|
| `SharedReference` | Le destinataire travaille avec une ressource source partagée et toujours référencée |
| `Copy` | Une copie indépendante est créée |
| `Fork` | Une nouvelle branche de travail garde une relation avec la source |
| `CrossStudioTransfer` | Le moteur destinataire adapte la ressource ou le document à son propre modèle natif |

Ces modes sont une proposition de contrat. Leur disponibilité dépendra des capacités de chaque moteur et des autorisations.

### 5.3. Cycle proposé

`Prepared → Sent → Accepted → InProgress → Completed`

États alternatifs : `Declined`, `Cancelled`, `NeedsInformation`, `Expired`.

### 5.4. Handoff Manifest

Chaque transmission doit documenter au minimum :

- identifiant du transfert ;
- projet, document et révision source ;
- émetteur et destinataire ;
- mode de transfert ;
- ressources et dépendances incluses ;
- instructions et critères d'achèvement ;
- permissions accordées ;
- statut et horodatages ;
- pertes ou conversions éventuelles.

### 5.5. Responsabilité et propriété

La transmission d'une responsabilité ne transfère pas automatiquement la propriété juridique ou commerciale du projet. Propriété, responsabilité opérationnelle et accès doivent rester distincts.

## 6. Operation, Undo & Revision History

### 6.1. Historique à trois niveaux

| Mécanisme | Rôle |
|---|---|
| `Operation History` | Détail des opérations persistantes et attribution à leur auteur |
| `Version History` | Révisions cohérentes et récupérables du document |
| `Activity Feed` | Événements significatifs destinés aux collaborateurs |

Les événements d'audit de sécurité sont complémentaires et ne remplacent aucun de ces niveaux.

### 6.2. Undo collaboratif

L'annulation d'un utilisateur ne doit pas supprimer les modifications d'un autre collaborateur. Le moteur doit pouvoir produire une opération compensatoire ou refuser l'annulation avec une explication si l'inversion n'est plus valide.

Distinguer :

- `Undo` : inversion d'une opération éligible ;
- `Redo` : réapplication d'une opération annulée ;
- `Restore Revision` : restauration d'un état complet antérieur ;
- `Fork` : création d'une branche de travail indépendante.

### 6.3. Snapshots

Les snapshots servent à accélérer la récupération et la restauration. Leur fréquence dépend de la taille du document, du volume d'opérations et des exigences de récupération. Les règles chiffrées restent à définir.

## 7. Notifications, activité et audit

### 7.1. Notifications

Événements possibles : invitation, mention, commentaire, réponse, demande de revue, décision, handoff, partage, changement de rôle ou révocation.

Les utilisateurs devront pouvoir configurer les catégories, canaux et fréquences. Les préférences de notification ne doivent pas neutraliser les alertes de sécurité obligatoires.

### 7.2. Activity Feed

Le flux d'activité expose les changements pertinents pour l'utilisateur selon ses permissions. Il ne doit pas divulguer le contenu de ressources qu'il n'est plus autorisé à consulter.

### 7.3. Audit

Tracer notamment : changements de permissions, transfert de propriété lorsqu'il sera défini, accès sensibles, révocations, décisions d'approbation et actions d'agents. Les politiques de conservation et d'export d'audit restent à spécifier.

## 8. Collaboration des Workflow Definitions

Une Workflow Definition est un document collaboratif versionné. Selon les permissions, elle peut recevoir des commentaires, des révisions, une revue et un historique de modifications via Collaboration Platform.

Les modifications concurrentes portent sur les identifiants de nœuds, les transitions, les bindings et les propriétés structurées, pas uniquement sur les positions visuelles du canvas. Un Run est distinct de sa définition et reste attaché à une Workflow Version immuable ; les décisions humaines pendant un Run sont enregistrées comme événements ou Human Tasks, sans réécrire rétroactivement le graphe exécuté.

Voir `17-creative-workflow-automation-engine.md` et `18-creative-workflow-runtime-governance.md`.

## Intégration Quality Assurance

Les findings QA peuvent être transformés en commentaires ou tâches de revue, mais un finding technique et un commentaire humain restent deux objets distincts. Review & Approval peut exiger un Quality Report lié à la révision soumise. Une décision d'approbation ne transforme pas les contrôles échoués en `pass` ; une exception autorisée reste explicitement enregistrée. Les rapports et preuves sont soumis aux permissions de la révision et du projet.
