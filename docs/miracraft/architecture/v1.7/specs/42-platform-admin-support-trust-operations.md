# MIRACraft — Platform Administration, Support & Trust Operations

**Document :** `42-platform-admin-support-trust-operations.md`  
**Statut :** Architecture opérationnelle proposée ; organisation de support et politiques internes à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Permettre à MIRACraft d'administrer le service, accompagner les utilisateurs, traiter les incidents et gérer les abus sans créer un accès général et invisible aux créations privées. Les outils internes suivent les mêmes principes de moindre privilège, de traçabilité et d'isolation que les fonctions destinées aux clients.

## 2. Trois plans d'administration

| Plan | Acteurs | Responsabilité |
|---|---|---|
| Organization Admin | Owner/Admin d'une organisation cliente | Gérer membres, Workspaces, politiques et accès de son organisation |
| Workspace/Project Admin | Responsables autorisés d'un espace ou projet | Gérer membres, ressources, workflow et paramètres locaux |
| MIRACraft Operations Admin | Personnel interne autorisé | Opérer la plateforme, sécurité, support et service |

Les droits d'un plan ne donnent pas automatiquement accès au contenu du plan inférieur ou d'un autre tenant. L'administration technique de l'infrastructure n'est pas assimilée à un droit métier de consulter les projets.

## 3. Console d'administration interne

Modules conceptuels :

- Tenant/organization registry et état du compte.
- Membership, invitations et révocations.
- Entitlements, quotas et consommation agrégée.
- Model provider routes et politiques autorisées.
- Job/workflow health et files bloquées.
- Storage, usage, rétention et incidents de ressources.
- Connectors/extensions et révocation.
- Security events, abuse cases et takedown queue.
- Support cases et diagnostic autorisé.
- Audit log et gestion des accès privilégiés.

Toute fonction est réservée à des rôles internes explicitement définis. Les données sensibles sont masquées par défaut.

## 4. Support sans accès implicite au contenu

Le support doit pouvoir diagnostiquer principalement à partir de métadonnées techniques, traces filtrées, codes d'erreur et diagnostics fournis par l'utilisateur.

Un `DiagnosticBundle` est généré par demande explicite ou policy claire. Il liste avant envoi les éléments inclus : version application, navigateur/runtime, job IDs, erreurs, configuration non sensible et logs filtrés. Captures, documents, prompts, assets et commentaires privés ne sont jamais inclus par défaut.

## 5. Support access / break-glass

Si l'examen du contenu privé est réellement nécessaire :

1. expliquer la raison et le périmètre à l'utilisateur ;
2. obtenir le consentement explicite, sauf exception légale/sécurité documentée ;
3. attribuer un ticket, un intervenant et une durée ;
4. limiter lecture/écriture et document/tenant concernés ;
5. masquer les champs non nécessaires ;
6. journaliser les consultations et actions ;
7. révoquer automatiquement l'accès à l'expiration ;
8. rendre l'accès consultable selon la politique de transparence.

Le mode break-glass est réservé aux urgences de sécurité ou de continuité, avec motif, approbation renforcée (deux personnes lorsque possible), alerting immédiat, durée très courte et revue post-incident. Il n'est pas un moyen de support courant.

L'impersonation silencieuse est interdite. Toute session assistée doit être explicitement signalée, limitée et auditable.

## 6. Support case lifecycle

`opened → triaged → waiting_for_user | investigating → workaround_proposed → resolved → closed` avec `reopened` possible. Un case référence produit/version, tenant, sévérité, catégorie, pièces explicitement fournies, consentements, owner, timeline, resolution et postmortem si incident majeur.

## 7. Abuse & Trust Operations

Traiter spams, comptes compromis, harcèlement, partage illégal, abus de quotas, uploads malveillants, extensions dangereuses, violation de droits et contenus publics signalés. Les décisions possibles (warning, limitation, quarantine, suspension, removal) doivent être proportionnées, justifiées, révisables et alignées avec les obligations contractuelles/légales.

Ne pas appliquer une modération punitive automatique uniquement à partir d'un score IA. Les classificateurs peuvent prioriser une revue ; les actions à fort impact nécessitent une règle déterministe ou une intervention humaine selon policy.

## 8. Incident communication

Associer chaque incident client-visible à un statut, périmètre, impact, actions et heure de prochaine mise à jour si disponible. Distinguer incident confirmé, dégradation suspectée et maintenance planifiée. Les communications ne doivent pas divulguer d'informations sur d'autres tenants.

## 9. Account lifecycle et données

Prévoir procédures de fermeture, export, transfert d'espace, départ d'un membre, récupération d'accès, suppression et conservation réglementaire. Un départ d'employé ne doit pas supprimer automatiquement les créations appartenant à une organisation ; un compte personnel ne doit pas être transféré sans règle/consentement explicite.

## 10. Critères d'acceptation

- `OPS-001` Les rôles internes et rôles clients sont séparés.
- `OPS-002` L'accès administrateur technique n'accorde pas un accès contenu implicite.
- `OPS-003` Les dashboards internes masquent les données sensibles par défaut.
- `OPS-004` Un DiagnosticBundle affiche les éléments exacts avant envoi.
- `OPS-005` Les documents et prompts privés sont exclus des diagnostics par défaut.
- `OPS-006` Un accès support au contenu est limité, motivé et audité.
- `OPS-007` L'accès break-glass possède expiration et revue post-incident.
- `OPS-008` L'impersonation silencieuse est impossible.
- `OPS-009` Les sessions support sont visibles et attribuables.
- `OPS-010` Les décisions d'abuse/takedown ont une raison et un recours défini.
- `OPS-011` Un score de modèle seul ne déclenche pas une sanction à fort impact.
- `OPS-012` Les incidents exposent un statut et un périmètre vérifiables.
- `OPS-013` Les demandes d'export/suppression sont traçables.
- `OPS-014` Les actions internes sont enregistrées dans un audit séparé de l'activité créative.
- `OPS-015` Un membre quitté peut être révoqué sans détruire les contenus d'organisation.
- `OPS-016` Les procédures de support ont owner, sévérité et résolution documentés.

## 11. Décisions ouvertes

Niveaux de support, SLA, canaux et langues, effectifs/horaires, politique break-glass, consentement et exceptions légales, rétention des tickets, processus d'abuse review, modération de contenu partagé/public, procédure d'appel, support premium et statut public.

## 12. Références internes

`01-platform-foundation.md`, `13-collaboration-platform.md`, `31-security-privacy-trust-architecture.md`, `32-observability-reliability-operations.md`, `33-usage-metering-entitlements-billing.md` et `41-ip-rights-licensing-creative-provenance.md`.

## Garde-fous de réalisation

- Les rôles d'administration et les contrôles de moindre privilège doivent exister dès les premières fonctions multi-tenant. La console interne complète, le support 24/7 et les workflows d'abus avancés peuvent être livrés progressivement.
- Le mode break-glass n'est pas une permission permanente : il exige motif, scope, durée, traçabilité et revue après utilisation.
