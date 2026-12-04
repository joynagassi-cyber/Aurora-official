# Brand Studio — spécification UX exploratoire v0.1

**Statut :** prototype React exploratoire avec entrée conversationnelle implémentée ; agent non connecté dans l’environnement courant ; non validé par des tests utilisateurs.

**Utilisateur choisi pour la discovery :** propriétaire d’une petite activité.

**Tâche choisie :** créer une identité à partir de zéro.

**Référence métier :** `../../architecture/v1.7/specs/07-brand-engine.md` et `../../architecture/v1.7/playbooks/studio-engine-mvp-slice.md`.

## 1. Convention de preuve

- **Choix produit :** segment et tâche choisis explicitement par la propriétaire.
- **Exigence de source :** règle déjà présente dans le corpus v1.7.
- **Hypothèse UX :** manière possible d’exposer cette règle à la personne ; à vérifier.
- **Question ouverte :** information qui ne doit pas être supposée ni encodée en comportement définitif.

Ce document décrit une base pour prototyper et apprendre. Il ne constitue ni persona issu d’une étude, ni validation terrain, ni décision technique.

## Prototype exploratoire implémenté

- Entrée : choisir **Brand** dans le Hub des Studios (`#/studio/brand`).
- Composant : `src/brand-studio/BrandStudioPrototype.tsx` ; styles : `src/brand-studio/brand-studio-prototype.css`.
- Entrée principale : conversation de découverte libre, avec un panneau expliquant les thèmes que l’agent peut explorer sans les imposer comme champs obligatoires. L’ancien parcours par étapes est conservé comme comparaison de prototype, pas comme parcours cible.
- Le workspace expose un thème local OLED noir / clair, l’alignement gauche-centre-droite du champ de saisie et un onglet **Charte graphique · canvas**. Le canvas démarre à 1080 × 1350 px (valeur exploratoire), permet les orientations verticale/horizontale et des dimensions personnalisées de 1 à 1 000 000 px ; l’alignement du contenu est réglable séparément. Préférences d’affichage et dimensions sont enregistrées localement, sans conserver le contenu du chat.
- Ce canvas est à ce stade une structure d’aperçu vide : le brief conversationnel n’est pas encore relié à un modèle graphique ni à des éléments de charte générés. Il n’affirme pas qu’une identité a été créée.
- Le composant utilise l’agent CopilotKit `brand` quand le runtime est disponible. L’environnement courant répond 503 aux routes CopilotKit tant que l’authentification serveur, l’identité isolée des conversations et les quotas par utilisateur ne sont pas configurés ; l’interface signale l’indisponibilité et ne simule pas de réponse IA.
- Consigne système candidate de l’agent dans `server/aurora-agent.mjs` : échange adaptatif, une question concise à la fois, respect des inconnues, distinction faits/hypothèses/suggestions, reformulation à confirmer avant toute piste. Il ne crée ni logo ni fichier final.
- L’ancien parcours de comparaison couvre contexte, vérification, échantillons fictifs, éléments d’identité modifiables, cas d’usage et revue locale. Il conserve un brouillon dans le `localStorage` sous `miracraft-brand-prototype-v0.1` ; aucune donnée n’est envoyée par ce parcours.
- La conversation ne doit pas être activée côté serveur avant authentification, identité isolée et quotas ; ne pas transmettre de briefs de marque à un service externe dans la configuration actuelle.
- Le protocole préparatoire pour une première boucle exploratoire est dans [`prototype-test-plan-v0.1.md`](./prototype-test-plan-v0.1.md) ; aucune séance n’a encore été menée.

## 2. Résultat de la première tranche

**Hypothèse de résultat :** une personne peut partir de son activité réelle, comprendre et corriger les informations retenues, façonner une identité cohérente, examiner son usage dans un contexte utile, puis sauvegarder, rouvrir, modifier et remettre/exporter le résultat.

Le premier livrable applicatif concret reste à découvrir avec la personne. Le parcours ne doit pas imposer d’emblée un flyer, une carte, une campagne, une plateforme ou un format.

## 3. Priorité des capacités UX

Les rangs ci-dessous sont une proposition pour la discovery et la tranche de bout en bout. Ils ne rendent pas toutes les capacités immédiatement implémentables.

### P0 — vérifier la valeur du parcours complet

| Capacité | Pourquoi elle appartient au premier parcours | Preuve attendue au test |
|---|---|---|
| Créer et retrouver un projet de marque | Le projet contient brief, identité, actifs et versions (`07-brand-engine.md`) | La personne sait où reprendre son travail ; fermeture/réouverture conserve le document |
| Fournir et corriger son contexte | Le brief et les contraintes sont le point de départ du parcours Brand | La personne reconnaît ses propres informations et peut corriger les mauvaises compréhensions |
| Distinguer faits, inconnues et propositions | Les sources et hypothèses doivent rester explicites ; l’IA ne remplace pas une étude | La personne sait ce qui vient d’elle, ce qui est incertain et ce qui est suggéré |
| Explorer et comparer, sans acceptation automatique | Le parcours Brand prévoit propositions, développement, révision et approbation | La personne peut comparer, rejeter, choisir ou demander une révision ; rien n’est appliqué sans son accord |
| Garder un système lié et éditable | Brand contient des éléments reliés à leur rôle et à leurs règles, pas seulement une image | La personne peut identifier et modifier un élément sans perdre la cohérence des références |
| Essayer une application choisie pour son cas | Le Brand Engine demande de tester les applications et contextes | La personne explique si l’identité l’aide dans l’usage qu’elle a réellement apporté |
| Revoir et publier une version explicitement | Une Brand Release est immuable ; une approbation ne vaut pas pour les versions suivantes | La personne comprend ce qu’elle valide ; une modification ultérieure ne change pas silencieusement la release |
| Récupérer et poursuivre le livrable | Le playbook MVP demande sauvegarde, réouverture, modification et export | La personne retrouve un résultat encore éditable et comprend ce que contient la sortie |

### P1 — n’ajouter qu’après observation d’un besoin

- inviter une autre personne à commenter ou approuver ;
- commentaires ancrés à un actif/version et comparaison de changements ;
- réutiliser des éléments de marque dans le Design System créé par l’utilisateur via mapping explicite ;
- comparer les dépendances lorsqu’une nouvelle release est préparée ;
- davantage de profils d’export et de destinations ;
- bibliothèque élargie de ressources et d’applications.

La collaboration et les releases font partie de l’architecture Brand ; cette priorité UX signifie seulement qu’on ne doit pas alourdir le premier scénario avant de savoir qui collabore, à quel moment et pourquoi.

### Hors première tranche

- prétendre réaliser une étude de marché ou découvrir automatiquement un positionnement vrai ;
- générer une campagne ou des dizaines de déclinaisons sans tâche démontrée ;
- noter automatiquement la qualité, l’originalité ou l’adéquation culturelle d’une marque ;
- publier silencieusement une nouvelle version dans les documents qui utilisent déjà une release ;
- imposer une longue suite d’écrans avant que la personne puisse voir ou corriger le résultat.

## 4. Carte de vues candidate

Cette carte organise les besoins du parcours, pas la disposition visuelle. Une étape peut être un panneau, une vue, un état ou un échange ; le test doit indiquer ce qui est compréhensible.

### Vue A — démarrer un projet

**But :** entrer dans une création de marque et savoir ce qui va être conservé comme projet.

**Action attendue :** commencer une nouvelle identité et donner seulement le contexte de départ nécessaire.

**État de sortie :** projet enregistrable, avec informations manquantes visibles plutôt que bloquantes par défaut.

**Questions :** faut-il nommer le projet tout de suite ? Quels mots la personne comprend-elle pour distinguer projet, marque, piste et release ?

### Vue B — partager le contexte

**But :** recueillir ce que la personne sait déjà de son activité, de ses clients, de ses contraintes et de son objectif immédiat.

**Action attendue :** décrire librement ou répondre à des invitations courtes ; préciser, ignorer ou différer une information.

**Règles candidates :** distinguer fourni / à confirmer / suggestion ; permettre de revenir corriger ; conserver la provenance des ressources jointes.

**Questions :** quelles questions sont réellement utiles pour produire une première proposition ? Quel niveau de guidage aide sans ressembler à un formulaire intimidant ?

### Vue C — vérifier le résumé

**But :** valider la compréhension avant d’explorer des directions.

**Action attendue :** corriger ou confirmer les points clés et signaler les inconnues.

**État de sortie :** contexte de travail identifié et révisable.

**Règles candidates :** montrer les hypothèses séparément ; ne jamais transformer une déduction en déclaration de l’utilisateur.

### Vue D — explorer des propositions

**But :** rendre les pistes créatives examinables et comparables.

**Action attendue :** ouvrir une piste, comparer des éléments, annoter ce qui convient ou non, rejeter ou demander une évolution.

**Règles candidates :** expliquer la relation entre la piste et le contexte fourni sans prétendre à une recherche ; conserver la piste précédente quand une nouvelle proposition arrive ; obtenir l’accord avant toute application.

**Questions :** faut-il comparer côte à côte, par attributs, ou directement dans une application ? Combien d’options la personne peut-elle réellement examiner sans surcharge ?

### Vue E — façonner l’identité

**But :** développer le système de marque retenu.

**Concepts documentaires :** logo master et variantes, couleurs avec rôles, typographies, langage visuel, iconographie, règles d’usage et ressources.

**Action attendue :** inspecter et modifier les éléments nécessaires à la tâche, retrouver les règles qui les relient et revenir aux propositions antérieures.

**Règles candidates :** les éléments restent éditables et versionnés ; les règles mesurables sont séparées des conseils créatifs subjectifs ; licence ou provenance inconnue reste visible.

**Questions :** quels éléments doivent être créés simultanément pour paraître cohérents ? Lesquels peuvent rester à « décider » sans bloquer ?

### Vue F — essayer dans un usage réel

**But :** vérifier l’identité dans l’application que la personne veut réellement produire.

**Action attendue :** sélectionner ou décrire un cas d’usage ; examiner le résultat, corriger l’identité ou l’application et comprendre quelle version est utilisée.

**Règles candidates :** une application référence les versions exactes des éléments de marque ; une correction du master ne réécrit pas silencieusement un résultat déjà construit.

**Questions :** quel support rend la décision concrète pour la personne ? Quelle fidélité attend-elle du prototype ?

### Vue G — revoir et publier une release

**But :** comprendre précisément le contenu qui sera retenu et l’effet de sa publication.

**Action attendue :** comparer les changements, vérifier les avertissements utiles et approuver explicitement.

**Règles documentaires :** release immuable ; provenance, changements et éléments inclus consultables ; revue humaine pour les jugements subjectifs.

**Questions :** que signifie « approuver » pour le premier cas : décision personnelle, revue client ou validation par équipe ?

### Vue H — remettre le résultat

**But :** obtenir le livrable requis pour le cas réel.

**Action attendue :** choisir ou confirmer le package nécessaire, consulter les fichiers et les limites, puis le récupérer.

**Règles candidates :** le package identifie la release source, les éléments, leurs droits connus et les limites éventuelles ; les affirmations juridiques ne sont pas implicites.

**Questions :** qui reçoit le kit ? Quelles applications et formats sont réellement requis ?

## 5. États transversaux à inclure dans le prototype

| État | Comportement UX candidat |
|---|---|
| Brief incomplet | Montrer ce qui manque et pourquoi cela pourrait aider ; autoriser à poursuivre si ce n’est pas bloquant |
| Interprétation incertaine | Demander confirmation, proposer de corriger ou conserver comme inconnue ; ne pas inventer une réponse |
| Proposition rejetée | La retirer du chemin actif sans supprimer les informations source ; garder une trace si la personne veut comparer |
| Modification proposée par l’agent | Expliquer ce qui changerait ; attendre l’acceptation explicite ; rendre l’action annulable si elle est réversible |
| Erreur de génération ou d’enregistrement | Dire ce qui a échoué, préserver les saisies et proposer une reprise claire |
| Ressource sans licence/provenance connue | Afficher l’incertitude et éviter de présenter cette ressource comme livrable autorisé |
| Modification après release | Créer une nouvelle révision brouillon ; préserver la release et ses consommateurs existants |
| Export incomplet | Distinguer fichiers produits, éléments omis et raisons ; ne pas signaler une réussite totale par défaut |

Ces états reprennent les garanties de la baseline comme attentes UX. Le comportement exact et la terminologie doivent être testés.

## 6. Critères d’observation pour le prototype

Sans fixer de seuil chiffré avant baseline, observer si la personne peut :

- expliquer avec ses mots les étapes et les termes employés ;
- repérer et corriger une compréhension erronée du brief ;
- distinguer ses informations des hypothèses et propositions ;
- choisir de rejeter une piste sans perdre le travail déjà utile ;
- retrouver les éléments liés à une règle ou à une application ;
- comprendre quelle version est présentée, modifiée, publiée ou exportée ;
- quitter, revenir et reprendre après fermeture/réouverture ;
- identifier ce qui est incertain ou indisponible, sans le prendre pour une validation.

Consigner les hésitations, erreurs, contournements, demandes d’aide et verbatims autorisés. Un critère non observé reste « non vérifié », pas « réussi ».

## 7. Décisions requises avant un prototype de validation

1. Choisir avec une petite entreprise réelle le déclencheur et le livrable du premier scénario.
2. Déterminer si le test porte sur un brief guidé, une entrée libre ou une combinaison, à partir de sa manière actuelle de travailler.
3. Choisir un seul cas d’application à prototyper avec cette personne.
4. Préparer un exemple de propositions suffisamment crédible pour tester comparaison et contrôle, sans faire passer le contenu synthétique pour une vérité de marque.
5. Définir avant la séance les observations qui permettraient de conserver, simplifier ou abandonner chaque étape.

Aucun de ces choix n’est bloquant pour préparer des prototypes exploratoires, mais ils le sont pour déclarer le parcours validé ou figer le comportement produit.
