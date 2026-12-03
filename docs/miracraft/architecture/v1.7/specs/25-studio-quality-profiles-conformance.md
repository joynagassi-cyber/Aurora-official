# MIRACraft — Studio Quality Profiles & Engine Conformance

**Version :** 0.1  
**Document :** `25-studio-quality-profiles-conformance.md`  
**Statut :** Proposition d'architecture à valider  
**Dépendances :** spécifications 02, 06 à 09, 15 et 23 à 24.

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet

Cette spécification décline le système QA commun pour Graphic, Brand, Product Design et Animation. Elle distingue :

1. les contrôles appliqués aux créations des utilisateurs ;
2. les tests de conformité de l'implémentation des moteurs MIRACraft.

Les listes ci-dessous sont des familles de contrôles candidates. Un contrôle ne devient obligatoire que lorsqu'un Quality Profile explicite son contexte, sa règle, son seuil et sa sévérité.

## 2. Contrat Quality Validation Adapter

Chaque Engine Manifest devrait référencer un `Quality Validation Adapter` ou exposer le contrat équivalent.

Il déclare :

- documents, révisions et scopes acceptés ;
- catégories de contrôles prises en charge ;
- règles et versions disponibles ;
- préconditions et dépendances ;
- besoins de rendu, simulation ou runtime ;
- résultats, preuves et limites ;
- méthodes déterministes, heuristiques ou IA ;
- incompatibilités connues ;
- compatibilité des règles avec les versions du schéma natif.

Le Quality System orchestre le Run et agrège le rapport. L'Engine Adapter interprète la sémantique du document. Un moteur ne délègue pas à la plateforme la connaissance de ses objets natifs.

## 3. Graphic Studio — profil de qualité graphique

### 3.1. Contrôles structurels et techniques candidats

- intégrité du document, pages et artboards ;
- identifiants, relations, groupes, calques et masques cohérents ;
- objets, liens et ressources manquants ;
- polices absentes ou substitutions détectées ;
- débordement de texte lorsque le moteur peut le mesurer ;
- contenu hors zone de travail selon les règles du profil ;
- images insuffisantes en résolution par rapport à la taille et au support ciblés ;
- couleurs, profils et transparences selon le profil de sortie ;
- effets, filtres ou attributs qui seront aplatis ou perdus à l'export ;
- éléments masqués, verrouillés ou non imprimables qui peuvent affecter la sortie.

### 3.2. Contrôles visuels et heuristiques

- comparaison avec une composition de référence ;
- détection d'alignements ou espacements atypiques ;
- densité, hiérarchie et lisibilité potentielles ;
- cohérence typographique apparente ;
- repérage de clipping ou recouvrement inattendu.

Ces contrôles sont des alertes ou aides à la revue, sauf lorsqu'une règle explicite et mesurable est définie. Le système ne décide pas qu'une composition est belle ou pertinente.

### 3.3. Scénarios de vérification

- document structuré avec polices et ressources disponibles ;
- lien cassé ou police absente ;
- texte qui déborde ;
- image insuffisante pour un format cible donné ;
- export dont la fidélité déclare un aplatissement ;
- zone hors artboard volontairement exclue du profil.

## 4. Brand Studio — profil de cohérence de marque

### 4.1. Contrôles candidats

- éléments obligatoires définis dans le Brand Identity System présents ;
- logos autorisés et variantes sélectionnées ;
- version et statut des ressources de marque ;
- zone de protection, taille minimale et règles d'usage lorsque définies par la marque ;
- usage des couleurs selon les rôles et combinaisons déclarés ;
- contraste mesurable dans les applications auxquelles il s'applique ;
- familles typographiques et règles de hiérarchie ;
- composants, motifs ou iconographies marqués comme approuvés ;
- applications qui utilisent une ancienne release ;
- ressources de provenance ou de licence inconnue signalées sans conclusion juridique.

### 4.2. Contrôles nécessitant une décision humaine

- pertinence du positionnement ;
- originalité ou différenciation perçue ;
- adéquation culturelle et émotionnelle ;
- mémorisation et force du signe ;
- qualité de la direction artistique.

Une comparaison à un Brand Identity System peut détecter une violation d'une règle existante ; elle ne peut pas décider si la stratégie de marque est bonne.

### 4.3. Scénarios de vérification

- variante de logo non autorisée dans un support ;
- zone de protection inférieure à la valeur définie ;
- couleur non conforme à une règle de marque publiée ;
- application utilisant une release dépassée ;
- règle non définie : résultat `inconclusive`, pas invention de seuil.

## 5. Product Design Studio — profil de qualité produit numérique

### 5.1. Contrôles structurels et de traçabilité

- exigences reliées aux cas d'usage, parcours et écrans selon la couverture demandée ;
- nœuds de parcours orphelins ou transitions sans destination ;
- écrans requis absents ;
- états de composants non définis lorsque requis ;
- références à des composants inexistants ou à des releases de Design System incompatibles ;
- overrides de composants qui rompent des règles explicites ;
- liens, actions ou destinations de prototype manquants.

### 5.2. Contrôles d'interface et d'interaction

- contraste calculable pour les éléments mesurables ;
- noms accessibles et descriptions disponibles ;
- ordre de focus, navigation clavier et états de focus testables dans le runtime ;
- taille des zones interactives selon le profil et la plateforme ciblée ;
- comportement aux breakpoints déclarés ;
- absence de débordements ou superpositions non voulues dans les viewports testés ;
- liens morts, transitions sans retour ou impasses selon le modèle de flow ;
- états de chargement, erreur, vide et succès lorsqu'exigés par le brief ou le profil.

Les tests automatiques ne prouvent pas l'utilisabilité réelle. Les tests utilisateurs, études de compréhension et évaluations de contenu nécessitent une méthode et des participants adaptés.

### 5.3. Accessibilité

Les profils peuvent référencer un standard et une version explicitement sélectionnés. Le rapport doit distinguer les critères automatisables, partiellement automatisables et ceux qui exigent une revue humaine. Une passe automatisée n'autorise pas une déclaration globale de conformité sans vérifications restantes.

### 5.4. Scénarios de vérification

- flow avec une transition manquante ;
- écran sans état d'erreur requis ;
- composant non conforme à une release épinglée ;
- élément non navigable au clavier dans un test exécuté ;
- viewport non testé : affiché comme non vérifié, pas comme responsive par défaut.

## 6. Animation Studio — profil de qualité d'animation

### 6.1. Contrôles structurels et de scène candidats

- scène et hiérarchie cohérentes ;
- ressources et références de personnages résolues ;
- contrôleurs et liaisons de rig valides ;
- images clés et interpolations compatibles avec le modèle ;
- pistes, plages temporelles et durée cohérentes ;
- références audio résolues ;
- éléments hors cadre selon les limites de scène ;
- paramètres de cadence et de rendu compatibles avec le profil de sortie ;
- effets ou nodes non pris en charge clairement signalés.

### 6.2. Contrôles du rendu et du mouvement

- frames manquantes ou rendu incomplet ;
- erreurs de rendu reproductibles ;
- synchronisation audio/vidéo mesurable ;
- variations de cadence ou de durée ;
- détection heuristique de flicker, sauts ou mouvements potentiellement saccadés sur une séquence rendue ;
- tests de lecture sur les environnements déclarés.

La fluidité, l'expressivité, le timing narratif et la qualité artistique demeurent des appréciations contextuelles. Un indicateur heuristique ne vaut pas une certification du mouvement.

### 6.3. Scénarios de vérification

- rig avec une référence manquante ;
- clé hors de la plage temporelle ;
- piste audio non résolue ;
- build de rendu incomplet ;
- séquence à cadence différente de celle demandée ;
- séquence non jouée dans un environnement cible : état non vérifié.

## 7. Contrôles transversaux inter-studios

Des profils multi-studios peuvent combiner plusieurs adapters :

- disponibilité et version des ressources ;
- dépendances résolues et droits documentés ;
- cohérence entre Brand System et User Design System ;
- correspondance entre ressources graphiques et références d'animation ;
- traçabilité entre exigences Product Design et composants consommés ;
- compatibilité des artifacts et déclarations de fidélité ;
- approbations attachées aux bonnes révisions.

Le contrôle de dépendance ne doit pas modifier les sources. Un changement de ressource crée un impact à examiner et des validations à relancer, selon les règles du projet.

## 8. Engine Conformance & Test Harness

Cette responsabilité vérifie le moteur MIRACraft lui-même, pas la qualité d'une création utilisateur.

Chaque moteur devrait fournir un `Engine Conformance Pack` versionné comportant :

- fixtures de documents natifs valides, invalides et limites ;
- fixtures de ressources et dépendances ;
- tests du Document Adapter et des versions de schéma ;
- tests de contrat des opérations et capacités ;
- tests du Quality Validation Adapter ;
- tests d'import/export et déclarations de pertes ;
- tests de sauvegarde, réouverture, migration et récupération ;
- golden renders ou snapshots de référence lorsque déterministes ;
- tests de non-régression des résultats de validators ;
- tests de performance sur des documents représentatifs et jeux de données documentés ;
- rapport de compatibilité et anomalies connues.

Types de tests candidats : unit, contract, integration, property-based, fuzzing ciblé sur les parseurs, golden files, visual regression et benchmarks. Leur adoption dépendra des moteurs et technologies retenus.

### 8.1. Certification d'une version de moteur

Avant qu'une version de moteur soit marquée stable, son Conformance Pack doit préciser :

- les capacités qui ont passé les tests ;
- les capacités non testées ou non prises en charge ;
- les versions de document testées ;
- les résultats des fixtures et golden tests ;
- les changements de comportement et migrations ;
- les régressions connues et risques acceptés ;
- les limites de performance mesurées.

Un moteur ne doit pas déclarer une capacité stable si ses tests de contrat essentiels sont absents ou échoués. Le détail des seuils de certification est à décider.

## 9. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| QAV-041 | Chaque studio prioritaire expose un Quality Validation Adapter ou un contrat équivalent documenté. |
| QAV-042 | Les règles Graphic dépendent du support et du profil avant de bloquer la résolution d'une image. |
| QAV-043 | Une police manquante est signalée avec la cible et la portée affectées. |
| QAV-044 | Les alertes de hiérarchie ou d'esthétique sont séparées des erreurs déterministes. |
| QAV-045 | Brand applique uniquement les règles explicites du Brand Identity System sélectionné. |
| QAV-046 | Une règle de zone de protection n'est exécutée que si sa mesure est définie. |
| QAV-047 | Une règle de marque inconnue produit un état non concluant, pas un seuil inventé. |
| QAV-048 | Product Design vérifie les transitions de parcours selon le graphe réellement modélisé. |
| QAV-049 | Les états obligatoires d'un écran sont dérivés d'exigences ou d'un profil explicite. |
| QAV-050 | Les tests d'accessibilité distinguent les critères automatiques et les revues nécessaires. |
| QAV-051 | La réussite de tests automatiques ne produit pas une certification globale d'utilisabilité. |
| QAV-052 | Animation vérifie les références de rig et de ressources résolubles. |
| QAV-053 | Les erreurs de rendu sont associées à la scène, à la version du moteur et au contexte de rendu. |
| QAV-054 | Les heuristiques de mouvement sont étiquetées comme telles et ne remplacent pas une revue artistique. |
| QAV-055 | Un profil inter-studios référence les versions exactes des dépendances et adapters. |
| QAV-056 | Une mise à jour de ressource identifie les validations potentiellement affectées. |
| QAV-057 | Chaque moteur fournit des fixtures pour tester ses documents et opérations. |
| QAV-058 | Les changements du renderer sont vérifiés par des tests visuels de référence lorsqu'applicables. |
| QAV-059 | Une version moteur publie son rapport de conformance et ses limites connues. |
| QAV-060 | Les capacités non testées ou échouées ne sont pas présentées comme certifiées stables. |

## 10. Décisions ouvertes

- Catalogue initial des règles obligatoires pour chaque studio.
- Profils de référence initiaux et possibilités de personnalisation.
- Standards d'accessibilité et versions à prendre en charge.
- Méthodes de visual regression et tolérances de comparaison.
- Fixtures de référence et données représentatives à constituer.
- Seuils de performance par type de document et environnement.
- Critères de stabilité/certification d'une version moteur.
- Possibilité de validators communautaires ou tiers et niveau d'isolation requis.
- Règles de validation de contenu généré par IA.

## 11. Scénarios de validation inter-studios

1. **Brand vers Product Design :** une palette ou un token est mis à jour ; le système identifie les composants consommateurs, relance les règles pertinentes et préserve les rapports précédents.
2. **Graphic vers Animation :** une ressource de personnage change ; l'adapter Animation identifie les rigs, scènes et validations qui doivent être réexaminés.
3. **Product Design vers Delivery :** le profil exige une vérification clavier et responsive ; un viewport absent reste non vérifié et le Preflight vérifie séparément le package exporté.
4. **Animation vers Publishing :** le rapport QA valide la scène sur une révision ; le build de rendu échoue ensuite ; les deux états restent distincts.
5. **Engine Release :** une version du moteur modifie son renderer ; les golden tests détectent un changement, le rapport de conformance identifie les capacités affectées et la version n'est pas certifiée stable automatiquement.

---

## Garde-fous de réalisation

- Les profils indiquent ce qui est contrôlé et avec quelle preuve ; ils ne certifient pas la qualité artistique, la marque ou l'ergonomie globale.
- Les seuils de résolution, contraste, mouvement ou export doivent venir d'un profil de sortie, d'une exigence utilisateur ou d'un standard applicable. Ne pas inventer de seuil par défaut.
