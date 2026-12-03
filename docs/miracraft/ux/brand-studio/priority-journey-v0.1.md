# Brand Studio — parcours prioritaire candidat v0.1

**Statut :** cadrage UX fondé sur le choix de la propriétaire produit ; parcours hypothétique, non testé.

**Périmètre choisi :** propriétaire d’une petite activité ; création d’une identité de marque à partir de zéro.

**Ne pas présenter comme :** persona validé, preuve utilisateur, ou contrat final d’interface.

## 1. Base de décision et niveau de preuve

| Élément | Statut | Source |
|---|---|---|
| Utilisateur prioritaire : propriétaire d’une petite activité | Choix explicite de la propriétaire produit ; à confronter à des utilisateurs représentatifs | Décision de cadrage du 2026-11-30 |
| Tâche : créer une identité de marque à partir de zéro | Choix explicite de la propriétaire produit ; portée précise à valider | Décision de cadrage du 2026-11-30 |
| Le Brand Studio porte un système d’identité, pas seulement un logo | Exigence documentaire | `specs/07-brand-engine.md`, mission et modèle natif |
| Brief → informations/hypothèses → propositions → système → applications → revue → release → export | Parcours métier proposé | `specs/07-brand-engine.md`, §3 |
| Sauvegarder, fermer, rouvrir, modifier et exporter une création simple | Résultat de tranche MVP proposé | `playbooks/studio-engine-mvp-slice.md` |
| Les propositions de l’IA ne valent ni recherche réelle ni validation de marque | Garde-fou produit | `specs/00-product-foundation.md`, `specs/07-brand-engine.md`, `specs/08-product-design-engine.md` |
| Difficultés, vocabulaire et livrable précis de la personne | **Inconnus** | Recherche à mener ; ne pas les inventer |

La date ci-dessus est la date de la décision de cadrage dans la conversation, pas la date d’une étude terrain.

## 2. Job statement — hypothèse à reformuler avec une personne

> Quand je dois créer l’identité de mon activité, je veux transformer ce que je sais de mon activité en une identité cohérente que je peux comprendre, ajuster et utiliser, sans devoir déjà maîtriser le vocabulaire du branding.

Cette formulation traduit le segment choisi et la mission documentaire du Brand Studio. Ce n’est ni une citation ni une conclusion de recherche. Il faudra demander à une personne de raconter un cas récent et corriger cette phrase avec ses propres mots.

## 3. Résultat attendu à découvrir

Le parcours doit aider la personne à arriver à un résultat de marque qu’elle peut examiner, continuer à éditer, réouvrir et remettre ou exporter. Le livrable initial concret — et le contexte où elle doit l’utiliser — reste à choisir avec la personne, pas par défaut par l’équipe.

Le système de marque peut relier brief, positionnement, attributs, territoire visuel, famille de logos, palette, typographie, règles, applications et ressources. Cela décrit les concepts du moteur ; cela ne signifie pas que tous doivent apparaître comme étapes, champs ou panneaux d’un premier parcours.

## 4. Parcours UX hypothétique à tester

Ces étapes sont des questions d’exploration, pas un wizard imposé.

### A. Commencer avec son contexte

**But candidat :** commencer un projet et partager les éléments que la personne connaît déjà, avec la possibilité d’indiquer ce qu’elle ne sait pas encore.

**À observer :** quels mots elle utilise pour parler de son activité, ce qu’elle apporte, ce qu’elle ignore, ce qu’elle juge trop privé ou difficile à formuler, et quelles contraintes sont réellement importantes.

**Garde-fou :** ne pas obliger à fournir une stratégie de marque déjà rédigée ; distinguer l’information fournie, l’inférence et l’inconnu.

### B. Vérifier la compréhension

**But candidat :** rendre visibles les informations reprises et les points encore incertains afin que la personne puisse corriger avant de construire dessus.

**À observer :** ce qu’elle corrige, ce qu’elle confirme, et si elle comprend quelle partie vient d’elle ou d’une proposition.

**Garde-fou :** ne pas transformer une supposition en fait ou en étude de marché.

### C. Explorer des propositions

**But candidat :** aider la personne à examiner des directions créatives identifiables comme propositions, puis à les comparer, les rejeter ou les faire évoluer.

**À observer :** quels critères elle emploie spontanément, comment elle explique ses préférences et ce qui lui permet de se sentir en contrôle.

**Garde-fou :** aucune direction n’est choisie ou appliquée silencieusement. Ne pas fixer le nombre de directions ou le format de comparaison sans preuve.

### D. Construire un système cohérent et modifiable

**But candidat :** relier les éléments retenus à leurs rôles et règles plutôt que fournir seulement une image finale.

**Concepts issus de la spécification :** logo et variantes, palette et rôles, typographies, langage visuel, règles d’usage et ressources liées.

**À observer :** ce que la personne veut vraiment modifier, ce qu’elle comprend comme étant lié, et les termes qui rendent ces relations évidentes ou opaques.

### E. Vérifier dans une situation d’usage réelle

**But candidat :** tester l’identité dans un support que la personne veut effectivement produire.

**À observer :** si l’identité reste reconnaissable et pratique dans ce contexte, ce qui ne fonctionne pas et si la personne sait revenir corriger le système source.

**Garde-fou :** le premier support ne sera pas choisi à l’avance. La roadmap cite flyer et écran Product Design comme exemple technique de réutilisation, pas comme preuve du besoin de chaque petite entreprise.

### F. Revoir, décider et conserver une version

**But candidat :** permettre de revoir ce qui a changé, ce qui est proposé et ce qui est retenu avant publication d’une version de marque.

**Garde-fou :** approbation explicite ; release publiée immuable ; aucune mise à jour silencieuse d’un support déjà lié.

### G. Remettre ou exporter le résultat

**But candidat :** récupérer la forme de livrable nécessaire au cas réel.

**À découvrir :** qui le reçoit, comment il sera utilisé, quels formats sont réellement requis et quelles informations d’usage doivent l’accompagner.

**Garde-fou :** ne pas présenter un export comme juridiquement validé ou complet si ces garanties ne sont pas établies.

## 5. Priorité fonctionnelle à éprouver — pas encore un engagement de build

### Indispensable pour tester la tâche de bout en bout

- commencer et retrouver un projet ;
- apporter ou corriger les informations de départ ;
- distinguer faits, inconnues et propositions ;
- comparer, choisir, rejeter ou réviser une proposition ;
- garder un système natif structuré et modifiable ;
- vérifier le résultat sur un usage choisi par la personne ;
- décider explicitement de la version retenue et récupérer le livrable utile ;
- sauvegarder, rouvrir et poursuivre le travail.

Cette liste est un filtre de découverte dérivé des sources. Elle ne prescrit pas un écran par fonction, ne définit pas l’IA nécessaire et ne remplace pas la sélection du plus petit scénario avec une personne.

### À différer tant qu’un besoin réel ne les justifie pas

- générer ou certifier une stratégie de marché ;
- imposer un vaste questionnaire ou une séquence fixe de neuf écrans ;
- proposer une campagne, un plan marketing ou des contenus sociaux au lieu de résoudre la tâche de marque ;
- ajouter des applications, exports, formats ou approbateurs par défaut ;
- mesurer la réussite par un score créatif automatique.

## 6. Scénario de test à préparer

Inviter une personne qui possède ou gère une petite activité et qui accepte de travailler sur une situation réelle. Lui demander de raconter comment elle s’y prendrait pour créer une identité pour cette activité. Si des informations sont sensibles, utiliser un cas fictif choisi ou approuvé par la personne ; ne pas inventer de témoignage.

L’animateur observe et note :

- où la personne hésite, cherche des mots, saute une étape ou demande de l’aide ;
- ce qu’elle comprend spontanément comme un fait, une hypothèse ou une proposition ;
- les décisions qu’elle veut garder, déléguer ou partager ;
- le moment où le résultat devient utile dans son travail réel ;
- les erreurs et pertes qu’elle craint ;
- ce qu’elle voudrait continuer à faire après la séance.

Avant le test, choisir une tâche observable et définir la preuve attendue. Ne pas fixer de seuil chiffré sans baseline. Après le test, séparer notes factuelles, interprétations, nouvelles hypothèses et décisions. Un participant ne représente pas toutes les petites entreprises.

## 7. Décisions encore ouvertes

- La personne prioritaire est-elle novice en branding, déjà autonome, ou variable selon le cas ?
- Quel déclencheur et quel livrable caractérisent un premier cas fréquent et important ?
- Quels supports et formats sont nécessaires au premier usage ?
- Quelle part du travail doit être guidée, libre, ou les deux ?
- Quelle information l’IA peut-elle proposer, à partir de quelles données, et comment la personne vérifie-t-elle sa base ?
- Quand faut-il inviter un client, partenaire ou collègue à commenter ou approuver ?
- Quelle langue d’interface et quels contextes d’accès sont prioritaires pour les participants ciblés ?

Ces points restent ouverts jusqu’à collecte de preuves et arbitrage produit.
