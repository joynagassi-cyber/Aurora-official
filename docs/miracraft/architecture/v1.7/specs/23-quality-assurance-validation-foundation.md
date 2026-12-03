# MIRACraft — Quality Assurance & Validation Foundation

**Version :** 0.1  
**Document :** `23-quality-assurance-validation-foundation.md`  
**Statut :** Proposition d'architecture à valider  
**Domaine :** Qualité des créations, documents natifs et résultats produits par les quatre studios prioritaires.

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objet et règle de lecture

Cette spécification définit comment MIRACraft aide à vérifier qu'une création répond à des exigences explicites avant de poursuivre un workflow, demander une revue, construire un export ou livrer un résultat.

Elle ne prétend pas qu'une machine peut mesurer universellement la beauté, la pertinence ou la qualité professionnelle d'une création. La qualité dépend du support, de l'audience, de l'intention, des contraintes et du niveau d'exigence. Le système doit donc évaluer une création **par rapport à un contexte et à un profil de qualité explicites**.

Les propositions de cette spécification ne sont pas encore des décisions techniques approuvées. Les statuts utilisés sont :

- **Orientation proposée** : direction d'architecture recommandée.
- **À valider** : décision produit ou technique qui reste ouverte.
- **Critère d'acceptation** : comportement vérifiable attendu si l'architecture est retenue.

## 2. Mission

Le `Quality Assurance & Validation System` coordonne des contrôles déterministes, structurels, sémantiques, visuels, interactifs et humains sur les documents natifs, leurs dépendances et, lorsque le profil le demande, leurs artifacts rendus.

Il doit permettre à l'utilisateur de :

- comprendre les exigences applicables à une création ;
- détecter les défauts, incohérences, risques et éléments non vérifiés ;
- distinguer les erreurs bloquantes des recommandations ;
- examiner les preuves et le contexte de chaque résultat ;
- corriger les problèmes ou demander une proposition d'assistance ;
- relancer les contrôles affectés par une modification ;
- décider si le travail est prêt pour une revue, un export, une livraison ou une publication.

La plateforme fournit l'orchestration et les contrats communs. Les Creative Engines restent propriétaires de la sémantique et des règles spécifiques de leurs documents.

## 3. Distinctions fondamentales

### 3.1. Qualité d'une création vs qualité du logiciel

Deux domaines ne doivent pas être confondus :

1. **Creative Quality Validation** évalue un projet ou un artifact créé par un utilisateur : document graphique, identité de marque, produit numérique, animation ou livrable.
2. **Engineering Quality & Engine Conformance** vérifie que le code, les moteurs, les validators et les adapters de MIRACraft respectent leurs contrats et ne régressent pas. Ce domaine relève du processus d'ingénierie, des tests automatisés et de la certification des moteurs ; il est décrit ici comme une responsabilité liée, pas comme le même pipeline que l'évaluation d'un projet utilisateur.

Un projet utilisateur ne doit jamais être déclaré de mauvaise qualité parce qu'un test interne de code a échoué ; inversement, un moteur dont les tests passent ne garantit pas que chaque création produite est de qualité.

### 3.2. QA vs Review & Approval

- **QA / Validation** : vérifie une création par rapport à des règles et exigences définies ; produit des résultats et des preuves.
- **Review & Approval** : permet à une personne autorisée de porter un jugement, demander des changements ou approuver une révision précise.

Un rapport QA peut éclairer une revue, mais ne remplace pas la décision humaine. Une approbation humaine ne transforme pas rétroactivement un contrôle technique échoué en réussite ; elle peut enregistrer une exception justifiée si la politique l'autorise.

### 3.3. QA vs Publishing Preflight

- **Creative Quality Validation** examine la cohérence et l'adéquation de la création : structure, règles de marque, comportement, accessibilité applicable, qualité de scène ou de composition.
- **Publishing Preflight** vérifie la préparation d'une sortie précise : format, dimensions attendues, dépendances d'export, droits connus, profils, codecs, intégrité et destination.

Les domaines peuvent réutiliser un même validator lorsqu'il est pertinent, mais gardent des rapports et responsabilités distincts. La réussite d'un QA ne signifie pas que l'export est techniquement prêt ; un preflight réussi ne prouve pas que le résultat est esthétiquement pertinent.

### 3.4. Contrôle déterministe vs avis assisté

Un contrôle déterministe vérifie une condition mesurable et explicite. Une analyse heuristique ou IA fournit une indication, un risque possible ou une recommandation. Les deux catégories doivent être identifiées séparément.

## 4. Objectifs et exclusions

### 4.1. Objectifs

- Proposer des profils de qualité configurables et versionnés.
- Exécuter des validators déclarés par MIRACraft et les Creative Engines.
- Conserver la révision exacte du document et les versions de dépendances contrôlées.
- Produire des résultats compréhensibles, attribués, traçables et accompagnés de preuves disponibles.
- Distinguer les états `pass`, `fail`, `warning`, `inconclusive`, `not_applicable`, `skipped` et `error`.
- Préserver les limites des validations et rendre les contrôles non exécutés visibles.
- Alimenter Workflow, Review & Approval et Publishing & Delivery sans confondre leurs responsabilités.

### 4.2. Exclusions

Le système ne doit pas :

- inventer une mesure universelle de qualité créative ;
- imposer un score global unique comme preuve de qualité ;
- promettre qu'une analyse IA garantit la qualité, l'accessibilité, la conformité légale ou l'originalité ;
- remplacer l'avis d'un directeur artistique, d'un client, d'un spécialiste métier ou d'un utilisateur ;
- modifier silencieusement le document pour le faire passer ;
- certifier la titularité des droits ou la conformité juridique d'une œuvre ;
- remplacer les tests logiciels, la revue de code et les tests de sécurité du produit MIRACraft.

## 5. Cibles de validation

Une `Validation Target` peut être :

- un document natif complet ;
- une page, un artboard, une scène ou une plage temporelle ;
- un objet, composant, calque, nœud ou élément de Design System ;
- un ensemble de documents reliés ;
- une ressource et ses représentations ;
- un prototype interactif dans un environnement de test ;
- un rendu ou artifact issu d'une révision précise.

Chaque cible doit être identifiée par des IDs stables et une révision ou version concrète. Les sélections temporaires d'interface ne sont pas des identités durables.

## 6. Quality Profile

Un `Quality Profile` décrit les objectifs et règles applicables à un contexte. Il est versionné et immuable après publication.

### 6.1. Champs conceptuels

- `profile_id`, `profile_version`, `name`, `description` ;
- `studio_id` et types de documents ciblés ;
- objectif et contexte d'usage : écran, impression, identité, prototype, animation, livraison, etc. ;
- audience, destination ou contraintes lorsque connues ;
- règles incluses, exclues et conditions d'applicabilité ;
- sévérité par défaut et possibilité de durcissement ;
- contrôles obligatoires et facultatifs ;
- exigences de preuve ;
- politique d'exception ;
- versions des validators et références de standards si applicables.

### 6.2. Origines possibles

Un profil peut provenir de :

- un profil de base fourni par MIRACraft ;
- un profil propre à un studio ;
- un profil créé par l'utilisateur ;
- une politique de Workspace ou d'organisation ;
- un profil de livraison ou une exigence client.

La priorité exacte entre profils superposés doit être explicite. Une politique supérieure peut rendre une règle plus stricte. Elle ne peut pas effacer silencieusement une obligation de sécurité ou un contrôle déclaré obligatoire par une politique de niveau supérieur.

### 6.3. Versions

Un `Validation Run` référence exactement la version de chaque profil et la composition effective de règles. Modifier un profil produit une nouvelle version ; un ancien rapport garde les règles d'origine.

## 7. Classification des contrôles

Un validator déclare sa méthode. Les catégories proposées sont :

| Catégorie | Ce qu'elle vérifie | Exemples |
|---|---|---|
| Structural | Intégrité du modèle natif | IDs dupliqués, relations invalides, nœud orphelin |
| Semantic | Cohérence des objets et règles métier | Variante de logo interdite, composant non conforme à sa définition |
| Technical | Contraintes mesurables de document | Résolution, dimensions, ressource manquante |
| Visual | Propriétés observables du rendu | Débordement, clipping, différence à une référence visuelle |
| Interaction | Comportement d'un prototype ou document interactif | Transition sans destination, contrôle inactif |
| Accessibility | Critères d'accessibilité applicables à la cible | Contraste mesuré, nom accessible manquant, ordre de focus vérifiable |
| Performance | Comportement dans un scénario instrumenté | Temps de chargement, mémoire, coût de rendu |
| Motion / Audio | Cohérence temporelle et audio-visuelle | Référence audio manquante, cadence, synchronisation mesurable |
| Provenance / Rights | Présence et état des métadonnées disponibles | Source inconnue, licence absente ou expirée selon registre |
| Heuristic / AI-assisted | Indices non déterministes ou recommandations | Hiérarchie visuelle à examiner, mouvement potentiellement saccadé |
| Human Review | Vérification ou jugement par une personne | Pertinence artistique, compréhension du message, adéquation à la marque |

La catégorie n'impose pas à elle seule une sévérité. La sévérité dépend du profil, de la cible, du contexte et de la conséquence.

## 8. Rule Definition

Chaque règle est déclarée par un `Validator Manifest` ou un `Quality Rule Manifest`.

Champs conceptuels minimaux :

- ID et version de la règle ;
- propriétaire (plateforme, studio, organisation ou fournisseur approuvé) ;
- catégorie et méthode d'évaluation ;
- documents et cibles compatibles ;
- schémas d'entrée et de sortie ;
- préconditions et dépendances ;
- applicabilité et cas `not_applicable` ;
- sévérité proposée et sévérité configurable ;
- coût ou classe de runtime ;
- données et permissions requises ;
- type de preuve produite ;
- limites connues et taux de faux positifs si mesuré ;
- recommandation de correction, lorsqu'elle existe ;
- caractère déterministe ou non déterministe ;
- version de moteur, librairie, modèle ou standard utilisé.

Une règle ne doit pas être proposée pour un document dont le type ou le contexte n'est pas compatible.

## 9. Sévérités et statuts des résultats

### 9.1. Sévérités

- `blocker` : empêche une transition définie par la politique (par exemple livraison ou publication) ;
- `critical` : risque important ou corruption qui nécessite une décision ;
- `major` : défaut significatif à corriger selon le profil ;
- `minor` : défaut limité ou incohérence ;
- `info` : information ou suggestion.

Une organisation peut durcir des règles selon sa politique. Elle ne doit pas transformer un statut non vérifié en réussite.

### 9.2. Statuts d'un contrôle

- `pass` : condition vérifiée et satisfaite ;
- `fail` : condition exécutée et non satisfaite ;
- `warning` : observation qui ne bloque pas par défaut ;
- `inconclusive` : données insuffisantes pour conclure ;
- `not_applicable` : règle non applicable, avec motif ;
- `skipped` : contrôle non exécuté volontairement ou par politique ;
- `error` : contrôle tenté mais son exécution a échoué.

`inconclusive`, `skipped` et `error` ne sont jamais assimilés à `pass`.

### 9.3. État agrégé d'un Run

États proposés : `queued`, `resolving_inputs`, `running`, `awaiting_human`, `completed`, `partial`, `blocked`, `failed`, `cancelled`, `expired`.

Le résumé de rapport peut présenter `passed`, `passed_with_warnings`, `blocked`, `inconclusive`, `partial` ou `error`. Le rapport conserve toujours les états par règle.

Il n'existe pas de score universel obligatoire. Une vue peut présenter les nombres de contrôles passés, échoués, avertissements et non conclusifs, mais ne doit pas les réduire à un chiffre qui masquerait les risques.

## 10. Cycle de validation proposé

1. **Resolve Target** : identifier document, révision, scope, versions et dépendances.
2. **Resolve Profile** : composer le profil effectif et sa politique.
3. **Build Plan** : sélectionner les règles compatibles, vérifier leurs préconditions et ordonner les dépendances.
4. **Run Deterministic Checks** : contrôles structurels, techniques et règles explicites.
5. **Run Rendered / Interactive Checks** : génération d'aperçus contrôlés, tests d'interactions ou mesures instrumentées selon le profil.
6. **Run Heuristic Checks** : contrôles non déterministes autorisés, étiquetés comme tels.
7. **Human Review** : créer une tâche de revue si le profil l'exige.
8. **Aggregate** : calculer l'état sans masquer les contrôles absents ou inconclusifs.
9. **Present Evidence** : afficher les constats, leur portée, leurs preuves et leurs limites.
10. **Remediate & Revalidate** : appliquer une correction via Operation System si autorisée, puis relancer les contrôles affectés.

Le Run doit être lié à une révision immuable. Si le document change durant la validation, le système signale que le rapport porte sur la révision initiale ; il ne prétend pas valider automatiquement la révision nouvelle.

## 11. Findings, correction et exceptions

Un `Quality Finding` représente un problème, risque ou point à examiner. Il peut être lié à une règle, une cible, une preuve et une recommandation.

États proposés : `open`, `acknowledged`, `in_progress`, `resolved`, `accepted_exception`, `reopened`, `obsolete`.

Une correction générée par un agent est une proposition d'opération, pas une modification implicite. Elle doit passer par l'Operation System, ses permissions, ses contrôles et ses exigences de confirmation.

Une exception doit contenir : acteur autorisé, justification, règle concernée, cible, révision couverte, date, expiration éventuelle et approbation nécessaire. Une exception ne change pas `fail` en `pass` ; elle indique qu'un responsable accepte explicitement le risque pour un périmètre défini.

## 12. Assistance IA et limites

Agent Intelligence peut :

- expliquer un finding en langage naturel ;
- regrouper des problèmes similaires ;
- proposer des corrections concrètes ;
- préparer un plan d'opérations ;
- comparer des constats entre deux runs ;
- suggérer des contrôles complémentaires.

Elle ne peut pas :

- certifier seule la qualité professionnelle d'une œuvre ;
- déclarer une conformité juridique ou réglementaire sur la seule base d'une opinion de modèle ;
- transformer un droit inconnu en droit valide ;
- marquer une règle comme passée sans exécution ni preuve ;
- appliquer une correction contournant Operation System et les permissions.

Tout résultat IA doit être identifié comme `ai_assisted` et conserver, selon la politique de confidentialité, le modèle, sa version, le contexte utilisé, le prompt/template de contrôle, la révision d'entrée et les limites connues. Les sorties IA sont des recommandations, sauf décision explicite ultérieure sur un cas d'usage borné et mesurable.

## 13. Rapport, comparaison et traçabilité

Un `Quality Report` doit référencer :

- document et révision source ;
- projet, studio et scope ;
- Quality Profile et sa version effective ;
- règles et validators exécutés, leurs versions ;
- état et sévérité de chaque résultat ;
- horodatages, acteur, environnement d'exécution ;
- dépendances et ressources épinglées ;
- liens vers les preuves et findings ;
- contrôles non exécutés, non applicables ou en erreur ;
- exceptions acceptées et leur portée.

La comparaison de deux rapports doit identifier les nouveaux findings, les findings résolus, les changements de sévérité et les règles dont la version a changé. Une comparaison entre profils différents doit l'indiquer explicitement.

## 14. Intégration avec les domaines existants

- **Creative Engines** : possèdent les validators métier et la signification du document natif.
- **Studio & Engine Contracts** : exposent les manifests de validation et la compatibilité.
- **Operation System** : exécute les corrections comme des opérations autorisées et traçables.
- **Agent Intelligence** : explique et propose ; ne certifie ni ne modifie hors protocole.
- **Creative Infrastructure** : exécute les contrôles lourds en Background Execution Runtime.
- **Asset & Resource Management** : fournit provenance, versions, métadonnées et disponibilité des dépendances.
- **Design System Management** : fournit les règles et versions de composants/tokens à contrôler.
- **Collaboration Platform** : gère les tâches humaines, commentaires et reviewers.
- **Workflow Engine** : déclenche la validation et attend un état explicite ; un gate n'assimile pas une absence de résultat à une réussite.
- **Publishing & Delivery** : peut exiger un Quality Report conforme à une politique en plus du Preflight Report.

## 15. Déclencheurs et niveaux de validation

Niveaux proposés :

- `inline` : feedback rapide à l'édition, limité aux règles peu coûteuses ;
- `save` : vérifications essentielles lors de la sauvegarde ;
- `manual` : validation complète demandée par l'utilisateur ;
- `review` : contrôles requis avant revue ;
- `pre_delivery` : contrôles de qualité exigés avant livraison ;
- `scheduled` : revalidation planifiée ou déclenchée par changement de dépendance, si activée.

Le déclencheur ne change pas la définition d'une règle. Il choisit un sous-ensemble du profil, en respectant les règles obligatoires. Les contrôles coûteux ne doivent pas bloquer arbitrairement l'édition interactive.

## 16. Confidentialité, sécurité et gouvernance

- Un validator ne reçoit que les documents et champs nécessaires à son contrôle.
- Les contrôles IA ou externes sont soumis aux règles de traitement des données et au consentement/policy applicable.
- Les fichiers importés et rendus sont traités comme des entrées non fiables.
- Les validators tiers éventuels sont versionnés, autorisés, isolés et soumis à quotas ; aucun script arbitraire de projet n'est exécuté dans le runtime de validation.
- Les secrets sont référencés depuis le service de secrets, jamais inclus dans les rapports.
- Les rapports et preuves respectent les permissions du projet et la politique de rétention.
- Les logs sont expurgés et les accès aux preuves sensibles audités.
- Les règles de sécurité doivent être revalidées au moment d'une action sensible, pas uniquement à la création du rapport.

## 17. Décisions ouvertes

- Premier catalogue de Quality Profiles intégrés.
- Règles obligatoires par studio et règles personnalisables par Workspace.
- Standards d'accessibilité et versions de référence proposées dans les profils initiaux.
- Seuils mesurables de performance et tailles de projets cibles.
- Place et fournisseur éventuel des validators IA.
- Politique de confidentialité et traitement des documents par des modèles externes.
- Politique d'exception, acteurs autorisés et durée des dérogations.
- Conditions de signature/attestation des Quality Reports.
- Durée de conservation des rapports et preuves.
- Niveau de personnalisation du Quality Dashboard.

## 18. Critères d'acceptation

| ID | Critère vérifiable |
|---|---|
| QAV-001 | Un Quality Profile possède un identifiant, une version immuable, un scope et un contexte d'usage. |
| QAV-002 | Un Run référence une révision exacte du document et les versions de dépendances pertinentes. |
| QAV-003 | Un validator déclare les documents et cibles compatibles, ses entrées, sorties et limites. |
| QAV-004 | Les résultats `pass`, `fail`, `warning`, `inconclusive`, `not_applicable`, `skipped` et `error` sont distincts. |
| QAV-005 | Un contrôle `error`, `inconclusive` ou `skipped` n'est jamais présenté comme `pass`. |
| QAV-006 | Le rapport conserve les versions du profil, des règles et validators utilisés. |
| QAV-007 | Un profil peut définir des règles obligatoires, recommandées et facultatives. |
| QAV-008 | Une politique peut durcir une règle ; elle ne peut pas masquer un contrôle obligatoire supérieur. |
| QAV-009 | Le système n'impose pas un score universel unique de qualité créative. |
| QAV-010 | Une approbation humaine est distincte d'un résultat QA automatisé. |
| QAV-011 | Une exception conserve la règle échouée, la justification, l'acteur, le scope et l'expiration éventuelle. |
| QAV-012 | Une correction proposée par un agent passe par l'Operation System. |
| QAV-013 | Une modification du document après un Run est signalée comme une révision différente. |
| QAV-014 | Un rapport indique les contrôles non exécutés et les raisons connues. |
| QAV-015 | Une comparaison de rapports indique les changements de profils et versions de validators. |
| QAV-016 | Le QA créatif et le Publishing Preflight conservent des rapports et responsabilités distincts. |
| QAV-017 | Une règle IA est signalée comme non déterministe et ne certifie pas une conformité juridique. |
| QAV-018 | Les rapports et preuves respectent les permissions du projet et les politiques de rétention. |
| QAV-019 | Un workflow peut attendre un résultat QA explicite et traite les statuts inconclusifs ou d'erreur selon sa politique. |
| QAV-020 | Le système peut lancer une validation partielle ou complète sans bloquer l'édition pour les contrôles longs. |

## 19. Scénarios de validation

1. **Rapport sur une révision figée :** lancer un Run, modifier ensuite le document et vérifier que le rapport reste lié à la révision source.
2. **Contrôle non exécutable :** retirer une dépendance de validator et vérifier le statut `error` ou `inconclusive`, jamais `pass`.
3. **Exception :** autoriser une exception sur un finding, vérifier qu'elle ne réécrit pas le résultat du contrôle.
4. **Validation assistée :** demander à l'agent une correction, vérifier la proposition, l'approbation et l'opération réellement appliquée.
5. **QA vs preflight :** réussir un QA créatif mais échouer un preflight de format ; les deux rapports doivent rester distincts.
6. **Profil organisation :** durcir une règle sans supprimer les obligations du profil supérieur.
7. **Confidentialité IA :** interdire l'envoi d'un document confidentiel à un validator externe non autorisé.

---

## Garde-fous de réalisation

- Utiliser ISO/IEC 25010:2023 comme grille de qualité produit, puis écrire des scénarios mesurables spécifiques à MIRACraft. Ne pas créer un score composite universel de « qualité créative ».
- Séparer checks déterministes, heuristiques IA et revue humaine. Les résultats inconnus ou non applicables ne deviennent pas des succès.

## Référentiels industriels applicables

ISO/IEC 25010:2023 pour organiser la qualité produit ; tests basés sur les exigences selon ISO/IEC/IEEE 29148:2018.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.
