# MIRACraft — Architecture technique du Product Design Engine

**Document :** `55-product-design-engine-technical-design.md`  
**Statut :** Architecture cible proposée ; choix Penpot/natif ouvert après POC  
**Revue documentaire :** 2026-12-03 — révision technique v1.7  
**Type :** Spécification technique de moteur métier  
**Parent canonique :** `08-product-design-engine.md`  
**Décisions liées :** ADR-026, ADR-028, ADR-030

## 1. But

Permettre de passer d'une idée à un produit numérique défini, conçu et prototypé, en maintenant les liens entre besoins, preuves, exigences, parcours, écrans, composants et validations.

Le studio n'est pas seulement un éditeur d'écran : il associe un espace de définition produit à un environnement UX/UI et de prototypage.

## 2. Deux espaces liés

### 2.1 Product Definition Workspace

- brief et problème à résoudre ;
- objectifs, public, contraintes et contexte ;
- sources de recherche et observations ;
- hypothèses et questions ouvertes ;
- exigences fonctionnelles et non fonctionnelles ;
- use cases, scénarios et critères d'acceptation ;
- architecture de l'information ;
- décisions produit et risques.

Les informations doivent être qualifiées : observation provenant d'une source, hypothèse, décision humaine ou suggestion IA. L'agent ne doit jamais affirmer avoir interrogé des utilisateurs ou validé une hypothèse sans preuve réelle.

### 2.2 UX/UI Design Workspace

- diagrammes et user flows ;
- wireframes ;
- écrans UI ;
- composants, variantes et Design System ;
- contraintes de layout et responsive ;
- interactions, états et navigation ;
- prototypes cliquables ;
- validation et handoff.

## 2.3 Progression de la définition au prototype

La progression doit rester traçable, mais ne doit pas être un tunnel rigide :

`Brief → Sources & Research → Observations/Hypotheses → Requirements → Use Cases → Information Architecture → User Flows/Diagrams → Wireframes → UI Screens → Components → Prototype → Validation → Handoff`.

Les équipes peuvent revenir sur une étape ; le système identifie les artefacts qui dépendent de l'élément changé et signale ceux qui doivent être révisés. Il ne les réécrit pas silencieusement.

Chaque contenu porte une provenance : fourni par l'utilisateur, extrait d'une source, observé auprès d'un utilisateur réel, hypothèse, décision humaine ou suggestion IA. Une sortie de modèle n'est jamais étiquetée comme résultat de recherche utilisateur sans données collectées.

## 3. Modèle de données natif

Entités principales à détailler par schémas versionnés :

`ProductProject`, `ProductBrief`, `ResearchSource`, `ResearchObservation`, `Hypothesis`, `Requirement`, `UseCase`, `AcceptanceCriterion`, `InformationArchitecture`, `UserFlow`, `Diagram`, `Wireframe`, `UIScreen`, `UIComponentRef`, `DesignSystemRef`, `Interaction`, `Prototype`, `ValidationRun`, `DecisionRecord` et `HandoffPackage`.

La relation source → observation → exigence → cas d'usage → flow → écran → interaction → test doit être traçable. Un changement d'exigence signale les éléments potentiellement touchés sans les réécrire automatiquement.

## 4. Architecture des surfaces et choix de briques

| Surface | Modèle propriétaire | Brique candidate | Limite |
|---|---|---|---|
| Brief, exigences et décisions | Documents structurés MIRACraft | UI Web standard | Pas un simple chatbot ou document libre |
| Diagrammes et user flows | Graphes natifs nodes/edges | React Flow / xyflow | Pas un éditeur de maquettes UI |
| Wireframes et UI | `UIScreen` avec arbre de composants et contraintes | POC Penpot ou éditeur natif | Le choix est ouvert |
| Prototype | Graphe d'états et interactions déclaratives | Runtime DOM/CSS MIRACraft | Pas de JavaScript utilisateur arbitraire dans le shell principal |
| Assets | Références vers ressources et versions | Asset Management | Les composants restent versionnés |
| Handoff | Package de spécifications, tokens, assets et états | Publishing & Delivery | Ne pas réduire l'écran à un screenshot |

React Flow (`@xyflow/react`) est adapté aux graphes interactifs et diagrammes. Il ne fournit pas les frames, auto-layout, composants UI, propriétés CSS ou responsive d'un outil de maquette.

## 5. Modèle d'écran UI

Si la voie native est retenue, `UIScreen` doit rester distinct de `GraphicDocument` :

- arbre de composants UI ;
- frames et contraintes de layout ;
- auto-layout/stack/grid ;
- tokens et références de Design System ;
- variantes et propriétés ;
- breakpoints et règles responsive ;
- états, interactions et navigation prototype ;
- référence de version des composants utilisés.

Le rendu des écrans et le prototype utilisent DOM/CSS lorsque les comportements Web, le responsive et l'accessibilité réels sont requis. Le Graphic Engine fournit des assets et primitives visuelles, mais une UI responsive n'est pas un dessin canvas.

## 6. Penpot : application à intégrer, pas package React

Penpot est une application complète et auto-hébergeable, avec son propre frontend, backend et architecture de stockage ; la documentation décrit un frontend ClojureScript/React, backend Clojure/JVM et PostgreSQL. Son dépôt est sous MPL-2.0.

Il peut accélérer le travail UI, mais ne remplace pas le Product Definition Workspace. Le POC doit couvrir SSO, mapping utilisateurs/équipes, projets, permissions, assets, versioning, API/webhooks, navigation, export, sauvegarde et continuité du parcours. Il ne faut pas le traiter comme un composant que l'on importe directement dans React.

La voie native doit être comparée avec le même scénario complet. La décision ADR-026 reste ouverte : Penpot derrière un adapter ou un éditeur UI natif MIRACraft.

## 7. Prototype Runtime

Les prototypes doivent exécuter des interactions déclaratives : navigation, clic, formulaire, validation, overlay, focus, scroll, état et responsive. Aucun code arbitraire fourni par un utilisateur ne doit s'exécuter dans le shell principal. Si une extension de comportement est plus tard nécessaire, elle doit être isolée et validée par le modèle de sécurité des extensions.

## 8. Intégration Supabase

Les briefs, exigences, flows, écrans, prototypes et révisions sont stockés dans Supabase PostgreSQL ; les captures, fontes, icônes et médias sont référencés depuis Storage. Les droits d'accès sont appliqués par RLS et les opérations passent par les commandes validées du Operation System. Realtime diffuse présence, commentaires et états de révision, pas le document UI complet à chaque frappe.

## 9. Commandes sémantiques proposées

- `product.brief.create`
- `product.requirement.add`
- `product.use_case.create`
- `product.user_flow.create`
- `product.diagram.node.add`
- `product.wireframe.create`
- `product.screen.compose`
- `product.component.bind`
- `product.prototype.interaction.add`
- `product.prototype.validate`
- `product.handoff.prepare`

Chaque action précise sa source et son niveau de confiance. Les recommandations IA restent distinguées des résultats de recherche utilisateur réels.

## 10. Critères techniques

- `PDT-001` Un brief peut référencer des sources et différencier observation/hypothèse/suggestion.
- `PDT-002` Une exigence peut être reliée à un ou plusieurs use cases et flows.
- `PDT-003` Un diagramme est éditable en tant que graphe natif.
- `PDT-004` Une UI screen est un arbre éditable, non une image seule.
- `PDT-005` Les composants conservent la référence à la release de bibliothèque source.
- `PDT-006` Les prototypes déclaratifs s'exécutent sans code arbitraire dans le shell principal.
- `PDT-007` Le prototype peut être lié à ses tests/états et révisions.
- `PDT-008` Le handoff rend visibles les éléments non vérifiés et les dépendances.
- `PDT-009` Si Penpot est retenu, l'identité, permissions, projet et export sont couverts par des tests d'intégration.
- `PDT-010` Un changement d'exigence peut afficher les artefacts liés qui doivent être revus.
- `PDT-011` Un flow est éditable indépendamment d'une maquette d'écran.
- `PDT-012` Les observations de recherche utilisateur disposent d'une source traçable ou sont explicitement étiquetées comme hypothèses.

## 11. POC et choix

1. Définir un brief de produit réaliste.
2. Relier deux exigences à des use cases et à un user flow React Flow.
3. Créer un wireframe, puis un écran UI responsive.
4. Ajouter un prototype cliquable avec plusieurs états.
5. Comparer Penpot intégré et éditeur natif sur ce même parcours.
6. Tester l'identité, les permissions, l'export, la sauvegarde et la traçabilité.

La vitesse de conception d'un écran isolé ne suffit pas pour choisir. Le coût d'intégration complet, la continuité de l'expérience et la facilité de maintenance doivent être mesurés.

## 12. Références

- React Flow / xyflow : https://reactflow.dev/ et https://github.com/xyflow/xyflow
- Penpot architecture : https://help.penpot.app/technical-guide/developer/architecture/
- Penpot source/licence : https://github.com/penpot/penpot
- Supabase RLS : https://supabase.com/docs/guides/database/postgres/row-level-security

---

**Limite :** l'architecture du Product Definition Workspace est définie ; la décision entre Penpot intégré et éditeur UI natif reste à prendre après POC.
