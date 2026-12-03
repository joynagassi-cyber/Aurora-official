# MIRACraft — Accessibility, Localization & Experience Standards

**Document :** `36-accessibility-localization-experience-standards.md`  
**Statut :** Exigences proposées ; validation par audits et tests utilisateurs requise

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Garantir que shell, studios, éditeurs, assistants, collaboration et publication restent utilisables par des personnes aux capacités, langues, appareils et contextes différents. L'accessibilité ne se limite pas à l'application shell : chaque moteur doit fournir des adaptations propres à sa surface.

## 2. Processus de conception et cible d’accessibilité

La conception des parcours s’appuie sur les tâches et contextes réels des utilisateurs, conformément à l’approche de conception centrée sur l’humain décrite par ISO 9241-210:2019. Proposition : viser WCAG 2.2 niveau AA pour les parcours Web applicables, avec exceptions documentées et plan de correction. La conformité ne peut être revendiquée qu’après audit représentatif. Références : https://www.iso.org/standard/77520.html et https://www.w3.org/TR/WCAG22/.

## 3. Exigences transversales

- Navigation clavier et focus visible.
- Structure sémantique, titres, régions et noms accessibles.
- Contraste mesuré ; ne pas coder un état par la couleur seule.
- Zoom et reflow sans perte des fonctions fondamentales.
- Cibles tactiles adaptées.
- Labels et erreurs de formulaires explicites.
- Réduction des animations et contrôle du mouvement.
- Sous-titres/transcriptions pour média lorsque requis.
- Annonces accessibles pour tâches longues, changements de statut et collaboration.
- Alternatives aux interactions glisser-déposer.

## 4. Accessibilité des éditeurs spécialisés

**Graphic** : arbre des objets/calques navigable, noms d'objets, propriétés clavier, alternative à la manipulation souris et description du canvas si possible.

**Brand** : palettes décrites par nom/valeur, contrastes, hiérarchie des variantes et structure des chartes accessible.

**Product Design** : prototype navigable clavier, parcours lisible, sémantique des composants, inspection des états et simulation de réduction de mouvement.

**Animation** : commandes clavier pour timeline, alternatives aux gestes précis, pauses, scrubbing accessible et descriptions des pistes.

Chaque moteur publie ses propres limitations connues et tests.

## 5. Localisation

- Internationaliser les chaînes ; ne pas disperser les textes dans les composants.
- Supporter formats locaux date, heure, nombre, devise et unités.
- Séparer langue de l'UI, langue du document et locale du contenu.
- Prévoir RTL, direction de texte et polices adaptées.
- Ne pas supposer que le texte traduit conserve la même longueur.
- Gérer pluriels, accords, fuseaux et formats d'adresse sans concaténation fragile.
- Les documents créatifs peuvent contenir plusieurs langues indépendamment de la langue de l'interface.

## 6. Préférences et profil

Préférences utilisateur : langue UI, texte, contraste, mouvement, densité, raccourcis, formats régionaux. Les préférences d'organisation peuvent définir des valeurs par défaut, sans retirer les adaptations d'accessibilité personnelles.

## 7. Critères d'acceptation

- `A11Y-001` Les parcours critiques sont réalisables au clavier.
- `A11Y-002` Le focus est visible et géré après navigation/menus/dialogues.
- `A11Y-003` Les contrôles ont des noms accessibles.
- `A11Y-004` Les erreurs sont expliquées et associées aux champs.
- `A11Y-005` Les états ne reposent pas uniquement sur la couleur.
- `A11Y-006` Le zoom texte et reflow sont testés.
- `A11Y-007` Une préférence de réduction de mouvement est respectée.
- `A11Y-008` Les interactions canvas/timeline disposent d'alternatives quand réalisable.
- `A11Y-009` Les médias publiés supportent les métadonnées d'accessibilité pertinentes.
- `A11Y-010` Les chaînes UI sont externalisées.
- `A11Y-011` Les dates/nombres/devises sont formatés selon locale.
- `A11Y-012` RTL est traité explicitement pour les parcours déclarés compatibles.
- `A11Y-013` Les limitations connues sont documentées.
- `A11Y-014` Les parcours sont testés avec outils automatisés et revue manuelle.

## 8. Décisions ouvertes

Locale initiale et roadmap linguistique, profondeur RTL, niveau WCAG final, tests lecteurs d'écran, polices, densité UI, raccourcis et adaptations mobiles des éditeurs.

## Référentiel et limites

- WCAG 2.2 niveau AA est la cible de conception proposée pour les parcours Web concernés ; la conformité ne peut être annoncée qu'après tests automatisés, tests clavier/lecteur d'écran et audit manuel représentatif.
- Un canvas ou une timeline ne peut pas être rendu accessible par la seule présence d'un `aria-label` : prévoir arbre d'objets, propriétés lisibles, commandes clavier et alternative textuelle là où le modèle natif le permet.

## Référentiels industriels applicables

ISO 9241-210:2019 pour le processus de conception centrée sur l’humain ; WCAG 2.2 niveau AA comme cible de conception et de vérification.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.
