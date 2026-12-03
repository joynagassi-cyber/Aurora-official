# MIRACraft — Security, Privacy & Trust Architecture

**Document :** `31-security-privacy-trust-architecture.md`  
**Statut :** Architecture de sécurité proposée ; validation juridique et threat modeling requis

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Intégrer la sécurité et la confidentialité aux identités, organisations, documents natifs, ressources, agents, runtimes, workflows, connecteurs, publications et livraisons. Cette spécification n'est pas une certification ni un avis juridique.

## 2. Modèle de menace

Actifs à protéger : comptes, credentials, documents, ressources, projets privés, prompts, résultats IA, opérations, données d'organisation, artifacts et données de paiement.

Acteurs/menaces : compte compromis, membre malveillant, invité abusif, tenant voisin, extension compromise, document piégé, prompt injection, fournisseur externe indisponible ou compromis, fuite via logs, SSRF, abus de quotas, ransomware et erreur d'administration.

Chaque domaine doit maintenir un threat model : actifs, frontières de confiance, attaquants, abus, contrôles, risque résiduel et propriétaires. Les analyses doivent être révisées lorsque les capacités ou flux externes changent.

## 3. Identity & Access

- Authentification robuste, MFA pour rôles sensibles et récupération de compte sécurisée.
- Sessions à durée limitée, révocation, rotation et détection de risque.
- Autorisation côté serveur sur chaque accès et mutation.
- RBAC combiné à des scopes ressource/tenant et policies contextuelles.
- Deny-by-default et moindre privilège.
- Séparation des rôles d'administration et d'accès aux contenus.
- Secrets dans un secret manager ; jamais dans le client, logs, manifests ou repo.
- Service identities pour jobs/agents avec scopes et durée limités.

## 4. Isolation des tenants

Toute requête tenant-scoped doit vérifier le tenant, l'appartenance et l'autorisation au niveau service et persistance. Les tests doivent couvrir accès direct par ID, recherche, cache, exports, tâches de fond, indexation, webhooks et stockage objet. Un identifiant imprévisible ne remplace pas une vérification de permission.

## 5. Sécurité IA

- Classer les entrées et protéger contre prompt injection directe/indirecte.
- Séparer instruction de confiance et contenu non fiable.
- Réduire le contexte fourni et filtrer les secrets.
- Valider les appels d'outils côté serveur.
- Interdire au modèle de modifier ses propres scopes.
- Prévoir confirmation explicite pour publication, achat, suppression et action externe sensible.
- Limiter le runtime code et l'accès réseau.
- Marquer la provenance des sorties et distinguer génération d'une preuve.

## 6. Sécurité des fichiers et médias

Quarantaine, détection réelle de type, limite de taille, antivirus/sandbox lorsque pertinent, protection archive, path traversal, polyglot, parsing sécurisé, accès objet signé et expirant. Les aperçus de fichiers non fiables doivent être isolés. Les exports ne doivent pas inclure secrets, métadonnées privées ou fichiers liés non autorisés.

Avec Supabase Storage, une URL signée est un bearer token ; sa révocation individuelle n'est pas disponible. Les règles RLS empêchent la création de nouveaux liens après révocation, mais ne rendent pas immédiatement inutilisables les liens déjà émis. Le cache CDN peut prolonger la disponibilité d'une réponse au-delà du TTL du token. Pour les ressources privées, MIRACraft fixe TTL et `cacheControl` par sensibilité, évite les URLs signées persistées, et documente la procédure de retrait urgent (suppression/déplacement de l'objet, purge CDN si nécessaire, ou rotation de la clé de signature pour un retrait large). Voir la spécification 56 et les sources Storage Supabase.

## 7. Connecteurs et chaîne d'approvisionnement

Scopes minimaux, consentement explicite, rotation/revocation, signature de webhook, validation TLS, egress control, allowlists, validation SSRF, provenance des packages et scan des dépendances. Les extensions exécutables doivent être isolées et approuvées.

## 8. Chiffrement et gestion des secrets

Chiffrement en transit et au repos selon classification ; politique de gestion/rotation des clés ; accès restreint et audité ; séparation des secrets d'application, utilisateurs et fournisseurs. La stratégie de chiffrement par tenant et de chiffrement applicatif reste à décider.

## 9. Privacy by design

Minimiser la collecte, indiquer finalité et conservation, donner des contrôles de visibilité/suppression/export adaptés, gérer accès et demandes des personnes selon juridiction et rôle de MIRACraft. Les règles de consentement et bases juridiques doivent être revues par conseil compétent ; ce document ne les détermine pas.

## 10. Secure SDLC

Threat modeling, revue de code, analyse statique/dynamique, scan dépendances/secrets, tests d'autorisation, tests multi-tenant, gestion des vulnérabilités, SBOM, signatures d'artefacts, environnements protégés et procédure de divulgation coordonnée.

## 11. Références de contrôle à adapter

- OWASP Top 10 2025 : https://top10.owasp.org/2025/ ; pour les fonctions utilisant des modèles de langage, compléter avec OWASP Top 10 for LLM Applications 2026 : https://genai.owasp.org/top-10-for-llm-applications-2026/
- OWASP ASVS 5.0 : https://asvs.owasp.org/
- OWASP API Security Top 10 : https://owasp.org/www-project-api-security/
- OAuth 2.0 Security Best Current Practice, RFC 9700 (janvier 2025) : https://www.rfc-editor.org/rfc/rfc9700.html
- OAuth 2.0 for Browser-Based Applications, RFC 10017 (août 2026) : https://www.rfc-editor.org/rfc/rfc10017.html

Ces références constituent des sources de contrôle à mapper ; elles ne signifient pas que le produit est conforme avant audit et tests.

## 12. Critères d'acceptation

- `SEC-001` Toutes les mutations vérifient autorisation côté serveur.
- `SEC-002` L'accès inter-tenant échoue par défaut.
- `SEC-003` Les jobs vérifient les permissions à la soumission et selon le risque avant exécution.
- `SEC-004` Les sessions et tokens peuvent être révoqués.
- `SEC-005` Les secrets ne sont jamais stockés en clair dans les manifests/logs.
- `SEC-006` Les fichiers entrants sont mis en quarantaine avant traitement sensible.
- `SEC-007` Les appels réseau sortants sont contrôlés contre SSRF.
- `SEC-008` Les agents ne peuvent pas élargir leurs scopes.
- `SEC-009` Les extensions et codes non fiables sont sandboxés.
- `SEC-010` La révocation invalide les accès collaboratifs persistants.
- `SEC-011` Les flux de logs et d'analytics respectent la classification.
- `SEC-012` Un threat model existe pour chaque nouveau domaine à risque.
- `SEC-013` Les vulnérabilités ont un owner et une sévérité.
- `SEC-014` Les politiques de rétention et suppression sont traçables.
- `SEC-015` Les tests de sécurité font partie des critères de release.
- `SEC-016` Les tests Storage couvrent le comportement des URLs signées et du cache après révocation d'un membre ; la plateforme ne promet pas la révocation individuelle instantanée d'un lien signé.

## 13. Décisions ouvertes

Authentification/IdP, MFA exigée selon rôle, régions, chiffrement par tenant, secret manager, scanner fichier, sandbox, bug bounty, SLA de correction, cadre légal par marché, exigences d'audit externe et politique de conservation IA.

## 14. Accès support et droits de contenu

Les accès internes au contenu privé sont soumis aux contrôles décrits dans `42-platform-admin-support-trust-operations.md` : diagnostic minimisé par défaut, accès support motivé, scope/temps limités, consentement ou exception formalisée, audit et révocation. Les signalements et mesures de restriction sont traçables et révisables.

La sécurité des données de droits, licences et provenance est définie dans `41-ip-rights-licensing-creative-provenance.md`. Les informations de licence sont des données de gouvernance, non une garantie juridique automatique.

## Référentiels de vérification

- Utiliser OWASP ASVS 5.0.0 comme catalogue d'exigences de sécurité applicative, en sélectionnant et traçant les exigences applicables ; ne pas annoncer une conformité ASVS sans vérification formelle.
- Utiliser NIST SP 800-218 SSDF 1.1 pour intégrer les pratiques de développement sécurisé dans le cycle de livraison.
- Les flux IA sont en plus examinés à l'aide de la liste OWASP Top 10 for LLM Applications 2026, en particulier injection de prompt, divulgation, agence excessive, coût non borné et traitement de sortie.

## Référentiels industriels applicables

OWASP ASVS 5.0.0 ; NIST SP 800-218 SSDF 1.1 ; OWASP Top 10 LLM Applications 2026.

Ces références guident la conception et les tests. Leur mention ne constitue ni une déclaration de conformité ni une certification. Voir `../INDUSTRY-STANDARDS-REGISTER.md` pour leur portée, version et limites.
