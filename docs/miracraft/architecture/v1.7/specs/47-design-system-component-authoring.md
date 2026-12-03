# MIRACraft — Design Systems : modèle et création de composants

**Document :** `47-design-system-component-authoring.md`  
**Type :** Spécification de sous-domaine  
**Statut :** Dérivée de la spécification `15-design-system-component-management.md` ; périmètre architectural proposé, décisions techniques à enregistrer séparément  
**Document parent :** [`15-design-system-component-management.md`](./15-design-system-component-management.md)  
**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3


**Responsable du domaine :** rôle à désigner avant implémentation

## Objet et limites

Décrire comment les utilisateurs définissent des composants réutilisables, leur structure, leurs propriétés, variantes, états, slots et règles de mise en page. Le format de tokens et le modèle de composants sont distincts ; le format DTCG ne définit pas à lui seul un système complet de composants.

Cette spécification complète le document parent. Elle ne crée pas un service déployable distinct par défaut. Les responsabilités décrites peuvent être implémentées comme modules internes du monolithe modulaire initial. Les choix de technologie restent soumis aux ADR indiqués dans le registre des décisions.

## Contenu repris et règles de lecture

Le contenu ci-dessous est extrait de la spécification parent afin de réduire sa taille et de rendre les sujets autonomes. Les critères d'acceptation communs restent dans le document parent lorsqu'ils y sont déjà déclarés ; ils ne sont pas dupliqués ici.

## 3. Component Definition Model

### 3.1. Structure minimale

Une définition de composant doit déclarer :

- identifiant et nom stables ;
- description et catégorie ;
- version de schéma ;
- structure interne sous forme de Component Parts ;
- propriétés typées et valeurs par défaut ;
- axes de variantes et valeurs autorisées ;
- états et transitions applicables ;
- slots et contraintes de contenu ;
- règles de layout et contraintes ;
- références de tokens et ressources ;
- règles d'accessibilité ;
- documentation et exemples ;
- compatibilité moteur/studio ;
- statut et provenance.

### 3.2. Component Parts et arbre de composition

Les composants peuvent être composés de parties internes et de sous-composants. Chaque partie doit posséder un identifiant stable lorsque des commentaires, des overrides, des tests ou des liaisons de propriétés doivent la cibler.

L'arbre doit être validé contre les règles de composition : types de slots, enfants autorisés, limites d'imbrication, dépendances et éventuelles contraintes cycliques.

### 3.3. Propriétés

Chaque propriété déclare au minimum :

- nom et identifiant ;
- type ;
- valeur par défaut ;
- caractère requis ou facultatif ;
- valeurs autorisées ou bornes ;
- visibilité dans l'inspecteur ;
- éventuelle liaison à un token ;
- comportement lors d'une migration.

Types de propriétés proposés : texte, booléen, nombre, dimension, couleur, enum, référence de ressource, token, slot, contenu, action déclarative et propriété composée.

Les propriétés interactives ne doivent pas permettre l'exécution arbitraire de code non contrôlé dans un document.

### 3.4. Variantes

Les variantes sont définies par des axes nommés, et non par des copies indépendantes :

```text
Button
├── size: compact | regular | large
├── emphasis: primary | secondary | tertiary
├── surface: dark | light
└── icon: none | leading | trailing | icon-only
```

Cet exemple décrit un composant utilisateur générique. Il ne définit pas les boutons internes de MIRACraft : leurs règles sont dans `16-miracraft-visual-foundation.md`.

Les combinaisons invalides doivent être détectées. Le système ne doit pas générer toutes les combinaisons possibles si certaines sont interdites.

### 3.5. États

Les états sont distincts des variantes : `default`, `hover`, `pressed`, `focus`, `disabled`, `loading`, `selected`, `error` ou états propres au composant.

Chaque état doit déclarer sa condition d'entrée, son comportement, ses effets visuels et sa sémantique d'accessibilité. Les états ne doivent pas être indiqués par la seule couleur.

### 3.6. Slots

Un slot expose une zone contrôlée où l'instance peut recevoir un contenu, une ressource ou un sous-composant autorisé. Il déclare les types acceptés, cardinalités et règles de fallback.

### 3.7. Component Instance

Une instance doit conserver :

- l'identifiant de définition ;
- la release ou version de définition utilisée ;
- les valeurs des propriétés ;
- les variantes sélectionnées ;
- les overrides locaux autorisés ;
- les liaisons de tokens ;
- les références de parties internes nécessaires ;
- l'état de migration éventuel.

Une instance ne doit pas perdre silencieusement ses liens lorsqu'une définition est mise à jour.

## 4. Layout, responsive et contraintes

Proposition d'architecture : le système doit pouvoir décrire les contraintes utiles à un composant sans imposer le même moteur de layout à tous les studios.

Il peut déclarer :

- règles d'alignement et de distribution ;
- dimensions fixes, minimales ou maximales ;
- contraintes de redimensionnement ;
- comportement de contenu ;
- règles de wrapping ;
- breakpoints ou conditions de conteneur ;
- contraintes de composition et d'imbrication.

Product Design peut interpréter ces règles dans son moteur d'interface. Graphic peut en interpréter une partie pour des éléments de composition. Animation peut consommer des dimensions et styles compatibles. Chaque adapter indique ce qu'il prend en charge.

Aucune liste universelle de breakpoints n'est encore imposée.

## 5. Accessibilité et qualité des composants

Les définitions doivent pouvoir documenter :

- rôle sémantique ;
- nom accessible ;
- ordre de focus ;
- comportement clavier ;
- états perceptibles ;
- contraintes de contraste ;
- alternatives aux informations uniquement chromatiques ;
- réduction des mouvements ;
- taille minimale des cibles lorsque pertinente.

Le système peut fournir des validations automatiques, mais il doit distinguer :

1. règle vérifiée automatiquement ;
2. avertissement nécessitant un jugement ;
3. propriété non vérifiable par le moteur.

Il ne doit jamais déclarer une conformité complète sur la base d'un contrôle partiel.

## 6. Component Preview & Validation

Un composant doit pouvoir être prévisualisé :

- avec différentes propriétés ;
- dans chaque variante et état ;
- dans les modes disponibles ;
- à différentes tailles et contraintes ;
- avec les contenus de slots représentatifs ;
- avec les dépendances résolues ou manquantes clairement signalées.

Le Preview Runtime doit être isolé du document de production. Tester une variante ne doit pas modifier les instances réelles.

Les validations doivent couvrir les types, tokens, propriétés, slots, cycles de composition, dépendances, règles d'accessibilité déclarées et compatibilité des adapters.

## 7. Modèles d'exemple

### 7.1. Token

```json
{
  "id": "token_color_surface_primary",
  "name": "surface.primary",
  "type": "color",
  "value": "#FFFFFF",
  "group": "surface",
  "description": "Surface principale du produit utilisateur",
  "status": "draft"
}
```

Cet exemple appartient à un Design System utilisateur fictif. Il ne définit pas la palette MIRACraft et n'autorise pas l'ajout de cette couleur à l'identité de la plateforme.

### 7.2. Component Definition

```json
{
  "id": "component_button",
  "name": "Button",
  "schema_version": 1,
  "properties": [
    {"id": "label", "type": "string", "required": true},
    {"id": "disabled", "type": "boolean", "default": false}
  ],
  "variant_axes": {
    "size": ["compact", "regular", "large"],
    "emphasis": ["primary", "secondary"]
  },
  "states": ["default", "hover", "pressed", "focus", "disabled"],
  "slots": ["leading", "trailing"],
  "token_bindings": ["button.surface", "button.text", "button.border"]
}
```

Ce schéma est illustratif. Le contrat final doit être validé avec les adapters et le modèle natif de Product Design.

## 8. Exigences de qualité

Le système doit garantir :

- identité stable des tokens, définitions et instances ;
- résolution déterministe des alias et modes ;
- typage et validation des propriétés ;
- détection des cycles et références cassées ;
- releases immuables ;
- compatibilité de schémas documentée ;
- détection d'impact des changements ;
- migrations explicites et récupérables ;
- aperçu isolé des documents de production ;
- provenance et permissions conservées ;
- déclarations honnêtes des capacités de chaque adapter.
