# MIRACraft — UX et conception centrée sur l’utilisateur

**Statut :** démarrage de la découverte ; aucune recherche utilisateur n’est encore documentée ici.

**Principe :** ne pas présenter une hypothèse, une suggestion d’IA ou une maquette comme une observation validée.

## Sources de cadrage

- [`../architecture/v1.7/specs/00-product-foundation.md`](../architecture/v1.7/specs/00-product-foundation.md) — conception à partir des tâches et contextes réels, maîtrise humaine, éditabilité.
- [`../architecture/v1.7/specs/07-brand-engine.md`](../architecture/v1.7/specs/07-brand-engine.md) — mission et parcours métier du Brand Studio.
- [`../architecture/v1.7/specs/36-accessibility-localization-experience-standards.md`](../architecture/v1.7/specs/36-accessibility-localization-experience-standards.md) — accessibilité, localisation et validation.
- [`../architecture/v1.7/specs/39-product-analytics-feedback-learning.md`](../architecture/v1.7/specs/39-product-analytics-feedback-learning.md) — feedback et mesures avec minimisation des données.
- [`../architecture/v1.7/playbooks/vertical-slice-delivery.md`](../architecture/v1.7/playbooks/vertical-slice-delivery.md) — construire et tester une tranche verticale complète.

## Règles de travail UX

1. Décrire d’abord la personne, le contexte, la tâche et le résultat recherché — sans prescrire d’écran ni de solution.
2. Séparer systématiquement **fait observé**, **source fournie**, **hypothèse** et **décision**.
3. Ne pas inventer d’entretiens, de métriques, de personas ou de validations. Une suggestion IA reste une suggestion tant qu’elle n’est pas confirmée.
4. Commencer par une tâche prioritaire étroite. Écarter ou différer les fonctions qui ne contribuent pas à cette tâche.
5. Tester un prototype utilisable avec des personnes représentatives ; observer ce qu’elles font sans leur expliquer la solution à l’avance.
6. Soigner les états, libellés, erreurs, reprise, accessibilité et détails d’usage autant que le chemin nominal.
7. Faire décider les personnes responsables de la marque. L’IA peut préparer des propositions ; elle ne certifie ni la stratégie ni la qualité subjective.
8. Après test, conserver les blocages et les décisions, puis retester les corrections importantes.

## Priorités documentaires, sans les confondre avec une décision UX

La Product Foundation nomme Graphic, Brand, Product Design et Animation comme studios prioritaires. La feuille de route technique construit le socle Graphic avant Brand, car Brand réutilise son moteur visuel. Cela n’oblige pas à retarder la découverte UX de Brand.

**Candidat de découverte initiale :** comprendre une tâche réelle de création ou d’évolution d’une identité de marque, puis la suivre de son contexte de départ jusqu’à un résultat que la personne peut examiner, modifier et réutiliser. Le choix de la tâche et de l’utilisateur reste à valider avant de figer un parcours ou de produire des écrans.

## Dossiers

- [`brand-studio/discovery-brief.md`](brand-studio/discovery-brief.md) — faits tirés de v1.7, décision de cadrage et inconnues de recherche.
- [`brand-studio/priority-journey-v0.1.md`](brand-studio/priority-journey-v0.1.md) — parcours candidat à tester, avec les éléments connus séparés des hypothèses.
- [`brand-studio/interaction-spec-v0.1.md`](brand-studio/interaction-spec-v0.1.md) — carte de vues, états, priorités et critères d’observation pour le prototype exploratoire.

## Sorties attendues avant l’implémentation UX

- utilisateur et contexte étayés ;
- tâche prioritaire et résultat attendu ;
- parcours actuel, difficultés observées et opportunités ;
- critères de réussite observables, définis avant le test ;
- prototype limité au parcours, testé et révisé ;
- décisions reliées aux preuves, avec hors-périmètre explicite.
