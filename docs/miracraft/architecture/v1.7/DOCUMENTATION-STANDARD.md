# MIRACraft — Standard de documentation produit et architecture

**Version :** 1.3  
**Statut :** Règle documentaire proposée pour toute évolution de MIRACraft  
**Public :** Product owners, designers, architectes, développeurs et agents de codage  
**Dernière revue des références :** 2 décembre 2026

## 1. Objectif

Les documents doivent permettre à une personne qui n'a pas participé aux discussions de comprendre le problème, identifier les comportements attendus, voir les limites, construire la solution et prouver que le résultat respecte les exigences. Un document qui répète la vision sans aider à prendre une décision, écrire du code ou exécuter un contrôle doit être raccourci, fusionné ou supprimé.

## 2. Règles obligatoires pour chaque document

Chaque document doit indiquer :

1. **But et lecteur** — qui l'utilise et pour accomplir quoi.
2. **Portée** — inclus et explicitement hors périmètre.
3. **Statut** — `Retenu`, `Proposé`, `À décider`, `Implémenté avec preuve`, `Remplacé`.
4. **Termes** — définir les mots métier et techniques non évidents à la première occurrence ; éviter les acronymes non expliqués.
5. **Responsabilité** — ce que le domaine possède et ce qu'il ne possède pas.
6. **Comportements** — flux nominal, variantes et erreurs.
7. **Données et contrats** — identifiants, entrées/sorties, versions et propriétaire de la donnée.
8. **Sécurité et confidentialité** — acteur, permissions, données sensibles, effets externes.
9. **Critères vérifiables** — résultats observables et méthode de vérification.
10. **Dépendances** — documents, décisions et contrats liés.
11. **Questions ouvertes** — décisions nécessaires, responsable et moment où elles deviennent bloquantes.
12. **Références** — norme/version précise et raison de son application.

Un document court peut fusionner les sections si cela reste lisible. Une section sans contenu utile doit être omise plutôt que remplie de texte générique. Un document ne doit pas répéter une règle dont un autre fichier est la source de vérité : il la référence.

## 3. Types de documents et structure à appliquer

### 3.1 Product Foundation / exigences produit

- Problème et résultat utilisateur.
- Utilisateurs et contextes.
- Parcours et scénarios.
- Périmètre MVP / hors périmètre.
- Contraintes et principes retenus.
- Exigences fonctionnelles identifiées.
- Exigences de qualité et mesure.
- Hypothèses, risques et décisions ouvertes.

Référence principale : ISO/IEC/IEEE 29148:2018 pour organiser les exigences et leurs informations. Cette référence n'oblige pas à produire un dossier lourd pour chaque fonctionnalité.

### 3.2 Architecture / domaine (arc42 adapté)

- Introduction et objectifs.
- Contraintes et hypothèses.
- Contexte et frontières.
- Stratégie de solution.
- Blocs et responsabilités.
- Flux d'exécution représentatifs.
- Déploiement uniquement lorsqu'il est connu.
- Concepts transversaux (données, sécurité, erreurs, versioning).
- ADR liés.
- Exigences de qualité.
- Risques et dette.
- Glossaire.

Utiliser arc42 comme structure de rangement pratique ; ne pas remplir les douze sections artificiellement. Les vues C4 décrivent la structure statique du système : contexte, conteneurs, composants et éventuellement code. Un diagramme de séquence, d'état ou de données complète C4 pour raconter un comportement précis.

### 3.3 Spécification d'un studio/moteur

- But métier et utilisateurs.
- Cas d'usage prioritaires.
- Document natif et cycle de vie.
- Surface de travail et interactions propres au studio.
- Sous-systèmes et responsabilités.
- Opérations natives exposées.
- Ressources et dépendances.
- Import/export et limites de fidélité.
- Collaboration et workflow adaptés.
- Validation qualité.
- MVP, différé, hors périmètre.
- Critères et fixtures de test.

Ne pas déclarer un format, outil ou rendu compatible tant qu'un prototype et des tests représentatifs ne le démontrent pas.

### 3.4 API, événement et schéma

- Cas d'usage et consommateurs.
- Contrat versionné et schéma machine-readable.
- Authentification/permissions.
- Erreurs, limites, pagination et idempotence.
- Compatibilité, dépréciation et migration.
- Exemples valides/invalides et tests de contrat.

Utiliser OpenAPI pour HTTP, AsyncAPI pour les messages, CloudEvents pour une enveloppe commune d'événement si utile et JSON Schema pour valider les données JSON. Ne pas transformer un appel interne de fonction en API réseau sans besoin.

### 3.5 ADR — décision d'architecture

Utiliser le modèle court de Michael Nygard : titre, statut, contexte, décision, conséquences. Ajouter options considérées, critères, risques, date, décideur et documents affectés. Un ADR en `Proposé` n'est pas une décision acceptée.

### 3.6 Playbook — procédure exécutable

- Déclencheur et résultat opérationnel attendu.
- Responsable, participants et droits requis.
- Préconditions, outils, données et sauvegardes nécessaires.
- Entrées et sortie attendue.
- Étapes numérotées avec action, résultat observable et preuve.
- Vérification finale et critères de réussite/échec.
- Retour arrière, reprise ou procédure de récupération.
- Conditions d'arrêt et chemin d'escalade.

Un playbook doit pouvoir être suivi sans deviner les étapes. Quand une commande dépend de la stack non choisie, l'indiquer au lieu d'inventer une commande. Les étapes doivent produire un artefact, un état ou une preuve vérifiable ; une liste de conseils généraux n'est pas un playbook.

### 3.7 Plan de test

- Exigence source.
- Préconditions et données de test.
- Étapes.
- Résultat attendu.
- Résultat réel, date et environnement.
- Pièce de preuve (log, capture, test report).
- Statut : pass/fail/blocked/not-tested/not-applicable.

## 4. Rédiger des exigences vérifiables

- Une exigence décrit un seul comportement observable.
- Préférer « quand X, le système fait Y et l'utilisateur peut observer Z » à « le système doit être robuste, intuitif et performant ».
- Un critère d'acceptation de spécification possède au minimum un identifiant stable et un résultat observable. Le plan de test associé doit relier cet identifiant à une méthode, des données/fixtures, un résultat attendu et une preuve.
- Lorsqu'une exigence entre dans le backlog de réalisation, sa fiche ajoute priorité, source, responsable, dépendances, méthode de vérification et preuve attendue. Ne pas surcharger les spécifications conceptuelles avec des champs sans décision de priorité encore possible.
- Les seuils chiffrés viennent d'un besoin, d'un standard applicable ou d'une mesure ; aucun seuil n'est inventé pour compléter la fiche.
- Les exigences qualité décrivent le contexte, le stimulus, la réponse attendue et la mesure. ISO/IEC 25010:2023 sert de grille de qualité produit, pas de score universel.
- Les critères d'acceptation sont distincts des tests exécutés. Une ligne écrite n'est pas une preuve de réussite.

## 5. Statuts et mots normatifs

- **Retenu** : décision explicitement approuvée par l'utilisateur.
- **Proposé** : recommandation à évaluer.
- **À décider** : donnée ou arbitrage manquant.
- **Implémenté avec preuve** : le code existe et une preuve exécutable est référencée.
- **Remplacé** : décision ou spécification remplacée par une version indiquée.

Les termes normatifs anglais `MUST`, `MUST NOT`, `SHOULD`, `SHOULD NOT`, `MAY` ne sont employés que si leur sens BCP 14 (RFC 2119/RFC 8174) est voulu. Dans ce cas, leur signification est expliquée au début du document. Sinon, employer des formulations françaises claires : obligatoire, recommandé, facultatif.

## 6. Langage et lisibilité

- Rédiger en français clair ; conserver le nom anglais d'un standard, d'une API ou d'un concept courant lorsqu'il facilite la recherche.
- Développer l'acronyme à sa première apparition.
- Utiliser un même terme pour un même concept dans tous les fichiers.
- Distinguer un objet métier, un service logiciel, un moteur de rendu, un agent et un processus d'exploitation.
- Préférer un exemple réel et borné à une taxonomie exhaustive fictive.
- Viser 150 à 350 lignes par document ; au-delà de 400 lignes, examiner une séparation par responsabilité. Ne pas scinder uniquement pour respecter un nombre.
- Mettre les détails de domaine dans leur fichier source ; les registres et README ne font que référencer, pas recopier.

## 7. Test d'utilité avant de créer ou conserver un document

Un nouveau fichier ou sous-domaine n'est justifié que si les réponses ci-dessous permettent de le distinguer de ses voisins :

1. Quel utilisateur, développeur ou opérateur s'en sert, et pour accomplir quelle action ?
2. Quelle décision, quel comportement ou quel test devient plus clair grâce à ce document ?
3. Possède-t-il une responsabilité, des données, un cycle de vie ou un contrat qui ne sont pas déjà décrits ailleurs ?
4. Le besoin peut-il être documenté dans le parent sans le rendre difficile à lire ? Si oui, ne pas créer de fichier distinct.
5. Quelle est la version minimale à construire et qu'est-ce qui est explicitement différé ?
6. Comment vérifier le résultat avec un test, une source ou une preuve ?
7. Quel est le coût de mise en œuvre et d'exploitation du mécanisme proposé ? Quelle option plus simple a été examinée ?

**Règle de décision :** conserver, raccourcir, fusionner, déplacer ou supprimer. Le fait qu'un document existe ne signifie pas que le module, service, écran ou mécanisme décrit doit être construit. Un sous-document créé pour la lisibilité n'est pas un nouveau bounded context ni un service déployable.

## 8. Diagrammes

- C4 pour la structure statique du logiciel et le zoom entre niveaux.
- Diagramme de séquence pour un échange dans le temps.
- Diagramme d'état pour un cycle de vie.
- Modèle entité-relation pour les données.
- BPMN ou graphe de workflow lorsque le processus métier doit être compris par les métiers.
- Chaque diagramme précise le niveau, le périmètre, les acteurs et les relations. Les flèches doivent être nommées.
- Ne pas créer de diagramme de déploiement avant que le déploiement réel ou la proposition retenue soit connue.

## 9. Contrôle avant publication

Utiliser `playbooks/architecture-document-review.md` et `tools/verify_docs.py`. Toute nouvelle exigence doit apparaître dans la traçabilité. Tout changement de frontière, donnée, protocole, contrat public, sécurité ou coût récurrent exige un ADR ou la mise à jour d'un ADR existant.

### 9.1. Maintenir les documents parents et enfants

- Le document parent reste la source de vérité pour l'objectif, les frontières, les responsabilités et les décisions de son domaine.
- Un document enfant est conservé seulement s'il apporte des comportements, contrats, états ou tests détaillés qu'il serait difficile de maintenir dans le parent.
- Le parent pointe vers ses enfants ; l'enfant pointe vers son parent. Une information ne doit pas être maintenue en double : si elle change, le document propriétaire est mis à jour et l'autre ne fait que référencer.
- Un document enfant ne crée pas à lui seul un module, un package, un processus ou un service déployable.
- Après une séparation, retirer ou résumer dans le parent le détail déplacé ; ne pas conserver deux descriptions concurrentes.

## 10. Limites

Cette règle documentaire s'inspire de standards et pratiques identifiés ; elle ne certifie pas MIRACraft conforme à ISO, C4, WCAG, OWASP ou à un autre référentiel. La conformité doit être mesurée sur l'implémentation et le périmètre réellement livré.
