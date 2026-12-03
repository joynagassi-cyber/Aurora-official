# MIRACraft — Search, Discovery & Indexing

**Document :** `34-search-discovery-indexing.md`  
**Statut :** Architecture proposée ; expérience de recherche et fournisseurs à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Permettre de retrouver projets, documents, ressources, composants, commentaires et workflows dans un périmètre autorisé, sans exposer de données d'autres utilisateurs ou organisations.

## 2. Types de recherche

- Recherche exacte : noms, IDs, tags, extensions, codes.
- Recherche textuelle : titre, description, métadonnées et contenu explicitement indexable.
- Facettes : studio, type, propriétaire, workspace, date, statut, tags.
- Recherche sémantique : embeddings de contenus autorisés, seulement si activée et gouvernée.
- Recherche contextuelle : ressources similaires ou liées au document courant.
- Discovery : suggestions de templates, capacités et ressources publiques/partagées.

## 3. Indexation

Les domaines propriétaires émettent des événements de changement. Un indexer transforme les champs autorisés en documents d'index versionnés. Les index sont des projections, pas la source de vérité. Chaque entrée contient source ref, version, tenant scope, classification, permissions projection et timestamp.

## 4. Sécurité

Appliquer ACL au moment de la requête et vérifier l'accès réel après obtention des résultats. Une projection d'autorisation périmée ne doit pas permettre une lecture. Retirer rapidement des index les ressources supprimées ou dont l'accès est révoqué. Ne pas indexer le contenu natif complet par défaut ; chaque moteur déclare les champs exposés.

## 5. Search semantics

Documenter langue, stemming, accentuation, pluralisation, synonymes et fallback. Ne pas traduire ou normaliser silencieusement les noms de marque, IDs, code ou textes créatifs. Les résultats indiquent pertinence sans transformer un score en certitude.

## 6. Recherche sémantique

Embeddings, modèle/version, dimension, langue, source et classification sont enregistrés. Les index vectoriels sont régénérables. Un changement de modèle implique une migration et un cycle de validation. Les contenus confidentiels ne sont pas utilisés dans une indexation externe sans policy.

## 7. Critères d'acceptation

- `SRCH-001` La recherche respecte permissions et tenant.
- `SRCH-002` Les index sont reconstruisibles depuis les sources autorisées.
- `SRCH-003` Chaque document d'index référence la source et sa version.
- `SRCH-004` Une suppression/révocation retire les résultats concernés.
- `SRCH-005` Les champs indexés sont déclarés par le domaine propriétaire.
- `SRCH-006` Les résultats sont filtrables par studio, type, scope et statut.
- `SRCH-007` La recherche sémantique est opt-in et versionnée.
- `SRCH-008` Les contenus sensibles ne sont pas transmis à un service externe sans autorisation.
- `SRCH-009` Un résultat n'ouvre jamais un contenu sans revalidation du droit.
- `SRCH-010` Les erreurs d'indexation sont observables et rejouables.

## 8. Décisions ouvertes

Recherche globale MVP, facettes, langue, index local ou fournisseur, usage vectoriel, champs indexés par studio, fraîcheur, rétention et ranking.

## Garde-fous de réalisation

- Commencer avec recherche filtrée et index full-text du stockage existant. Ajouter embeddings, recherche vectorielle ou reranking uniquement si un benchmark utilisateur montre un gain mesurable.
- Appliquer les permissions à la requête et au résultat, y compris facettes, snippets, caches et suggestions.
