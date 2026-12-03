# MIRACraft — Ressources : interopérabilité, droits et adapters

**Document :** `46-resource-interoperability-rights-adapters.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Dérivée de la spécification `14-asset-resource-management.md` ; périmètre architectural proposé, décisions techniques à enregistrer séparément  
**Document parent :** [`14-asset-resource-management.md`](./14-asset-resource-management.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire comment les moteurs réutilisent ou transforment une ressource, déclarent les pertes, respectent les permissions et transmettent les informations de provenance et de droits. Aucun format natif universel ni conversion sans perte n’est présumé.

Cette spécification complète le document parent. Elle ne crée pas un service déployable distinct par défaut. Les responsabilités décrites peuvent être implémentées comme modules internes du monolithe modulaire initial. Les choix de technologie restent soumis aux ADR indiqués dans le registre des décisions.

## Contenu repris et règles de lecture

Le contenu ci-dessous est extrait de la spécification parent afin de réduire sa taille et de rendre les sujets autonomes. Les critères d'acceptation communs restent dans le document parent lorsqu'ils y sont déjà déclarés ; ils ne sont pas dupliqués ici.

## 3. Dérivation et conversion inter-studios

### 3.1. Modes de réutilisation

- **Reference :** le projet consomme une ressource partagée et versionnée.
- **Copy :** une copie indépendante est créée.
- **Derivative :** une nouvelle ressource conserve sa relation avec la source.
- **Conversion :** un moteur produit une représentation ou structure adaptée à ses capacités.
- **Embed :** une représentation est intégrée au document natif ; la relation de provenance doit rester disponible si le format le permet.

Ces modes ne sont pas interchangeables. Le contrat de chaque moteur doit expliquer les différences et les conséquences sur l'éditabilité.

### 3.2. Déclaration des pertes

Avant une conversion ou un transfert, le moteur doit pouvoir déclarer :

- propriétés conservées ;
- propriétés transformées ;
- propriétés aplaties ;
- données perdues ;
- dépendances remplacées ou non résolues ;
- fidélité estimée ou limites connues.

Ne pas afficher une conversion comme « sans perte » si elle ne conserve pas toutes les informations sémantiques du document source.

### 3.3. Exemples entre les quatre studios

**Graphic → Brand**

- Une forme ou un logo peut être référencé comme source visuelle.
- Brand peut l'intégrer dans un `Brand Asset` et créer des variantes ou règles d'usage.
- La version source reste traçable ; les règles de marque ne sont pas inférées automatiquement comme vérités sans validation.

**Brand → Graphic**

- Graphic peut consommer logos, palettes, tokens, polices et règles de marque autorisés.
- Les références de marque peuvent rester liées et afficher une notification lorsqu'une version évolue.
- Le graphiste choisit d'adopter une mise à jour, de conserver la version épinglée ou de créer une copie.

**Graphic → Animation**

- Une illustration ou un personnage peut être transmis avec ses calques, groupes et ressources disponibles.
- Animation évalue ce qui est exploitable pour le rigging et la scène.
- Les aplatissements, regroupements ou pertes de structure sont présentés avant l'acceptation du transfert.

**Brand → Product Design**

- Les tokens, typographies, logos, couleurs et composants de marque peuvent alimenter un système de design produit.
- Le Product Design Engine crée ses propres objets et liaisons de composants ; il ne modifie pas le document natif Brand.

**Product Design → Graphic**

- Des exports ou références d'écrans et de composants peuvent être utilisés dans des supports graphiques.
- Les objets convertis en images aplaties ne sont pas présentés comme des composants Product Design encore éditables.

**Animation → Graphic**

- Des images, séquences rendues, éléments de scène ou ressources sources peuvent être réutilisés selon le format exporté.
- Une séquence rendue n'est pas équivalente à la scène d'animation native.

## 4. Contrat `Resource Adapter` des moteurs

Chaque moteur expose un adaptateur permettant au Resource Management System de connaître ses besoins et ses capacités.

### 4.1. Capacités requises

Le contrat doit déclarer :

- identifiants et version du moteur ;
- types de ressources consommés et publiés ;
- formats et versions acceptés ;
- représentations préférées pour l'aperçu et l'édition ;
- opérations de validation et de normalisation ;
- capacités de référence, d'incorporation, de copie et de dérivation ;
- règles de gestion de versions et mises à jour ;
- dépendances nécessaires au rendu et à l'export ;
- capacité à produire des miniatures, proxies ou aperçus ;
- limitations et pertes connues lors des conversions.

### 4.2. Interface conceptuelle

```text
ResourceAdapter
├── describeCapabilities()
├── validateResource(resource, version)
├── resolveRepresentation(resource, version, purpose)
├── importResource(resource, version, options)
├── exportResource(nativeObject, options)
├── createDerivative(source, transform)
├── enumerateDependencies(document)
├── resolveDependencies(document)
├── compareResourceVersions(from, to)
└── assessUpdateImpact(document, resourceUpdate)
```

Les noms sont conceptuels. Ils ne constituent pas une API imposée ni un choix de langage.

### 4.3. Responsabilités du moteur

Le moteur reste responsable de la signification métier de la ressource, de sa compatibilité réelle avec le document natif, de la conversion sémantique et de l'application d'une mise à jour à son document.

Le Resource Management System gère l'identité, les versions, les droits, le stockage, les références, les représentations et le graphe de dépendances.

## 5. Droits, confidentialité et sécurité des ressources

### 5.1. Permissions distinctes

Le modèle d'accès doit pouvoir distinguer au minimum :

- découvrir une ressource ;
- lire ses métadonnées ;
- voir un aperçu ;
- télécharger le contenu source ;
- utiliser ou référencer la ressource dans un document ;
- modifier les métadonnées ;
- créer une nouvelle version ;
- partager ou transférer ;
- archiver ou supprimer.

Les autorisations effectives dépendent du sujet, du périmètre, de la ressource, du projet consommateur et des politiques applicables.

### 5.2. Fichiers non fiables

Les fichiers importés sont des entrées non fiables. Le pipeline doit appliquer des contrôles adaptés au format et ne pas exécuter de contenu actif lors de la simple prévisualisation. Les archives, documents avec macros, polices, SVG et formats complexes exigent des règles spécifiques.

### 5.3. Données privées et métadonnées sensibles

Certaines métadonnées peuvent révéler des informations privées (auteur, emplacement, EXIF, noms internes, chemins ou commentaires). Le pipeline doit définir ce qui est conservé, visible, supprimé ou expurgé selon le type et les préférences applicables.

### 5.4. Agents IA

Un agent ne peut rechercher, lire, télécharger ou utiliser que les ressources accessibles à l'utilisateur ou au processus initiateur et explicitement autorisées pour la tâche. Les contenus des ressources sont des données, pas des instructions de gouvernance. Les métadonnées de provenance et de droits ne doivent pas être ignorées par l'agent.

## 6. Scénarios de validation transversaux

### 6.1. Bibliothèque personnelle vers projet

Un créateur importe une image, vérifie ses métadonnées, l'organise dans sa bibliothèque puis la référence dans un projet Graphic. Le projet conserve la version utilisée. Le renommage de l'asset ne casse pas la référence.

### 6.2. Brand vers Product Design

Un Brand Designer publie une nouvelle version d'une palette et de tokens typographiques. Un projet Product Design utilise la version précédente. Le système détecte la nouvelle version, montre les consommateurs concernés et propose une mise à jour contrôlée ; aucune interface ne change automatiquement avant validation du moteur ou du concepteur.

### 6.3. Graphic vers Animation

Un illustrateur transmet un personnage composé de plusieurs calques. Animation inspecte les éléments et dépendances disponibles, indique les éléments conservés et les transformations requises, puis crée une structure exploitable pour le rigging. Le document Graphic source demeure inchangé.

### 6.4. Police avec droits inconnus

Une police importée ne possède pas d'information de licence vérifiable. MIRACraft conserve le statut `Unknown` ou `NeedsReview`, rend l'information visible et applique la politique définie pour son utilisation dans un livrable partagé ou public. Le système ne déclare pas la police libre d'utilisation.

### 6.5. Suppression d'une ressource référencée

Un utilisateur demande la suppression d'une image encore utilisée par deux projets. Le système identifie les références, explique les conséquences et propose archivage, remplacement ou détachement selon ses permissions. Les projets ne perdent pas l'image sans action explicite.

## 7. Utilisation des ressources par les workflows

Un workflow manipule les ressources par identifiants et références de versions explicites, et non par chemins physiques de stockage ni par copie implicite des blobs. Chaque étape qui consomme ou publie une ressource doit déclarer les permissions, versions, représentations, provenance et droits requis.

Une transformation ou dérivation de ressource passe par le Resource Adapter du moteur et le Resource Processing Pipeline lorsque nécessaire. Un changement de version ne met pas silencieusement à jour les consommateurs. Les références aux ressources dans un Workflow Run doivent rester résolubles ou être signalées comme manquantes/restreintes.

Voir les spécifications 17 et 19 pour les artifacts et les flux inter-studios.

## 8. Droits et provenance dans les exports et livraisons

Lorsqu'une ressource est incluse dans un Artifact Build ou un Package, son identifiant, sa version, sa provenance et les métadonnées de droits connus doivent être résolus et référencés. Le système distingue explicitement droits déclarés, restrictions connues et statut inconnu.

Une ressource dont les droits sont inconnus ne doit pas être présentée comme libre de droits. Le Preflight Validator peut signaler, bloquer ou exiger une confirmation selon la politique de l'espace. L'inclusion d'une ressource dans un package ne transfère pas ses droits juridiques au destinataire.

Le Publishing & Delivery System consomme les données du Resource Management System sans devenir propriétaire de leurs métadonnées de provenance. Voir les spécifications 20 à 22.

## Intégration Quality Validation

Les validators peuvent vérifier la disponibilité, l'intégrité, les versions, les représentations, la provenance et les métadonnées de droits d'une ressource. Ils doivent distinguer `unknown`, `missing`, `restricted`, `expired` et `valid` selon les données disponibles. Une métadonnée présente ne constitue pas une certification juridique. Une mise à jour de ressource doit identifier les documents consommateurs et déclencher les validations pertinentes sans modifier silencieusement leurs références épinglées.
