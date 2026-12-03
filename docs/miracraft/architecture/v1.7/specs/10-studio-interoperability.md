# MIRACraft — Studio Interoperability

**Version :** 0.3  
**Document :** `10-studio-interoperability.md`  
**Statut :** Fondations conceptuelles à valider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de fondation ou contrat de plateforme
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Interopérabilité entre studios

### 1.1. Principe

Les studios échangent des ressources via le Shared Asset & Resource System et des contrats d'import/export typés. Ils ne doivent pas importer directement les structures internes privées d'un autre moteur.

### 1.2. Modes d'échange

- **Reference :** le studio destinataire référence la ressource source sans la copier.
- **Copy :** une copie indépendante est créée.
- **Derivative :** une ressource dérivée conserve une relation de provenance avec sa source.
- **Conversion :** le moteur destinataire transforme la ressource vers un format ou modèle qu'il sait exploiter.

Chaque échange doit préciser les propriétés conservées et celles qui peuvent être perdues.

### 1.3. Handoff et transmission entre studios

La transmission de travail est une capacité de collaboration distincte de l'import/export générique. Elle référence un projet, un document et une révision source, ainsi que l'émetteur, le destinataire, les ressources, les dépendances, les instructions, les permissions et le statut du transfert.

Les modes proposés sont :

- `SharedReference` : le destinataire utilise une ressource source partagée ;
- `Copy` : une copie indépendante est créée ;
- `Fork` : une branche indépendante conserve une relation de provenance ;
- `CrossStudioTransfer` : le studio destinataire adapte les éléments au modèle natif de son propre moteur.

Un handoff ne transfère pas automatiquement la propriété juridique ou commerciale du projet. Les modes et règles détaillés figurent dans `13-collaboration-platform.md`.


### 1.4. Références et dépendances de ressources

Les échanges de ressources passent par le `Asset & Resource Management System` et le `Resource Adapter` des moteurs. Une référence doit identifier la ressource et la version utilisées, ainsi que le mode de liaison (référence épinglée, suivi contrôlé de la dernière version, copie, dérivé ou incorporation).

Les moteurs et le Resource Service doivent pouvoir détecter les dépendances manquantes, incompatibles, restreintes ou mises à jour. Une nouvelle version ne doit pas modifier silencieusement les documents consommateurs. Le moteur évalue la compatibilité et propose une migration ou une mise à jour contrôlée.

Les détails du modèle de ressources, de la provenance, des représentations, des droits et du graphe de dépendances figurent dans `14-asset-resource-management.md`.

### 1.5. Scénarios représentatifs

**Graphic → Brand :** création ou adaptation d'un logo ; Brand rattache le visuel à un rôle de marque et à ses règles.

**Brand → Graphic :** accès aux couleurs, logos, styles et ressources de marque pour les appliquer à une composition.

**Graphic → Animation :** transfert d'illustrations ou de personnages ; le moteur d'animation détermine les éléments exploitables pour la scène et le rigging.

**Brand → Product Design :** mise à disposition des tokens, composants et ressources de marque dans le système de design du produit.

**Product Design → Graphic :** réutilisation d'éléments visuels ou de références de composition, sans perdre la structure native du produit.

### 1.6. Dépendances et mises à jour

Une ressource liée peut évoluer. Le projet consommateur doit pouvoir détecter une nouvelle version et choisir de mettre à jour, conserver la version utilisée ou créer une copie. Aucune mise à jour ne doit modifier silencieusement un projet en cours.

Les transmissions entre personnes, équipes et studios doivent conserver la provenance, la révision source et les dépendances. Le moteur destinataire doit déclarer les conversions, aplatissements ou pertes éventuelles avant que le transfert soit considéré comme accepté.

### 1.7. Orchestration de processus inter-studios

Le Workflow Engine peut coordonner plusieurs studios dans un processus commun, mais il ne doit pas importer directement les structures privées des moteurs. Les échanges passent par les artifacts typés, les Resource Adapters, les contrats d'import/export et les handoffs documentés.

Chaque étape inter-studios doit déclarer les références et versions de ses entrées, les conversions éventuelles et les pertes de fidélité. Les décisions d'approbation sont associées à une révision précise. Un workflow multi-studios n'est pas une transaction atomique globale ; les effets déjà réalisés restent traçables et les compensations doivent être explicites.


### 1.8. Publication et livraison des résultats inter-studios

Les studios peuvent produire des artifacts ou packages qui rassemblent plusieurs types de ressources. Le manifeste doit préserver les références aux révisions natives, aux versions de ressources et de Design System, ainsi que les conversions et pertes déclarées.

Le Publishing & Delivery System ne lit pas les structures privées des moteurs. Il consomme les outputs déclarés par leurs Export Adapters et assemble les packages sans modifier leur sémantique. Les détails figurent dans les spécifications 20 à 22.

## Garde-fous de réalisation

- Ne pas concevoir un format natif universel. Utiliser une enveloppe partagée et des adaptateurs explicites entre modèles natifs.
- Une conversion peut perdre des informations : chaque adaptateur doit déclarer les éléments conservés, convertis, aplatis ou non pris en charge.
- Commencer par les deux ou trois transferts inter-studios utilisés par le premier parcours vertical, pas par une matrice exhaustive de conversions entre tous les formats.
