# MIRACraft — Product Analytics, Feedback & Learning

**Document :** `39-product-analytics-feedback-learning.md`  
**Statut :** Cadre proposé ; événements, mesures et politiques de données à approuver

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Comprendre l'utilisation du produit et améliorer les workflows, studios, moteurs et assistance sans surveiller de manière disproportionnée les créations privées. Distinguer analytics produit, observabilité opérationnelle, audit de sécurité et données d'entraînement.

## 2. Questions produit

- Les utilisateurs parviennent-ils à créer, modifier, récupérer et livrer leurs projets ?
- Quelles étapes des workflows créent de la friction ?
- Quels moteurs sont utilisés et sur quels types de tâches ?
- Quelles suggestions IA sont acceptées, modifiées ou rejetées ?
- Où apparaissent pertes, erreurs, abandons ou reprises ?
- Quelles fonctionnalités améliorent réellement la qualité ou le temps d'accomplissement ?

## 3. Événements d'analytics

Définir un catalogue versionné avec nom, description, acteur, tenant scope pseudonymisé, timestamp, contexte minimal, consent/policy, propriétés autorisées et rétention. Éviter contenu des prompts, texte des créations, images, noms des clients, emails et champs libres par défaut.

## 4. Mesures produit

Mesurer activation, création projet, premier succès, rétention par cohorte, fréquence d'utilisation, complétion d'un parcours, taux de sauvegarde réussie, succès d'export/livraison et friction. Les définitions de métriques doivent préciser numérateur, dénominateur, fenêtre, exclusions et segments. Pas de vanity metrics seules.

## 5. IA et apprentissage

Les événements d'acceptation/rejet/correction peuvent aider à évaluer le produit. Ils ne constituent pas automatiquement des données d'entraînement. Toute utilisation pour améliorer/entraîner des modèles doit avoir policy, base appropriée, contrôles d'accès, minimisation et mécanismes de refus/suppression selon engagements.

## 6. Feedback

Retour contextualisé sur une tâche ou un moteur, bug report, demande de fonctionnalité et entretien utilisateur. Consentement explicite pour joindre une capture ou document. Le feedback est relié à une version produit et un contexte de parcours sans exposer le document complet par défaut.

## 7. Expérimentation

Hypothèse, métrique principale, guardrails, population, durée, taille minimale raisonnable, critères d'arrêt et résultats. Les expérimentations ne doivent pas modifier des projets créatifs ou permissions sans consentement. Prévoir cohortes d'organisation pour éviter contamination.

## 8. Critères d'acceptation

- `PA-001` Analytics est distinct de l'observabilité et de l'audit.
- `PA-002` Chaque événement possède une finalité et une version.
- `PA-003` Le contenu créatif privé est exclu par défaut.
- `PA-004` Les métriques ont définitions reproductibles.
- `PA-005` Les événements d'IA ne sont pas utilisés pour entraînement implicitement.
- `PA-006` L'envoi de captures et fichiers exige une action explicite.
- `PA-007` Une expérience a métriques de succès et guardrails.
- `PA-008` Les données sont rétention/purge selon politique.
- `PA-009` Les accès analytics sont contrôlés et audités.
- `PA-010` Les analyses ne présentent pas corrélation comme causalité.

## 9. Décisions ouvertes

Outil analytique, consentement/opt-out selon juridiction, définition north-star, rétention, segmentation, expérimentation, data warehouse et éventuel programme de recherche utilisateur.

## Garde-fous de réalisation

- Commencer avec un petit dictionnaire d'événements liés aux parcours critiques. Ne pas collecter prompts, images, textes ou documents privés pour mesurer l'usage.
- Une expérimentation doit annoncer hypothèse, mesure, groupe et garde-fous ; l'analytics ne doit pas transformer une corrélation en preuve causale.
