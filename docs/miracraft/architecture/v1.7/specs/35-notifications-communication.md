# MIRACraft — Notifications & Communication

**Document :** `35-notifications-communication.md`  
**Statut :** Architecture proposée ; canaux et préférences à décider

**Revue documentaire :** 2026-12-02 — audit de cohérence et d’utilité v1.3

**Type :** Spécification de capacité transversale
**Responsable du domaine :** rôle à désigner avant implémentation

## 1. Objectif

Informer les utilisateurs des événements qui nécessitent leur attention sans transformer chaque événement technique en notification. Les domaines émettent des événements ; Notification Service applique préférences, règles, regroupement et canaux.

## 2. Catégories

- Collaboration : mention, commentaire, invitation, présence pertinente.
- Review : demande d'approbation, changement demandé, décision.
- Handoff : travail reçu, accepté, refusé ou terminé.
- Workflow : approbation humaine, échec, attente, réussite significative.
- Publishing/Delivery : artifact disponible, remise, accès et statut.
- Security : connexion inhabituelle, révocation, changement de rôle.
- Platform : maintenance, limites ou incidents nécessaires.

## 3. Modèle `Notification`

Identifiant, destinataire, tenant scope, type, priorité, titre, résumé, deep link autorisé, source event, created_at, expires_at, read_at, delivery states, grouping key et classification. Ne pas recopier le contenu confidentiel du document dans la notification ; le destinataire ouvre le document après contrôle d'accès.

## 4. Préférences

Préférences par catégorie, projet/workspace, fréquence, quiet hours, canal, mention directe et alertes critiques. Les notifications sécurité obligatoires sont distinctes des préférences marketing. Une personne doit pouvoir réduire le bruit sans rater une approbation qui bloque un workflow assigné.

## 5. Canaux

Inbox in-app en socle proposé ; email, push et intégrations externes comme adaptateurs à décider. Les retries de livraison sont limités et les états du fournisseur sont conservés. Ne pas afficher une notification comme livrée si le fournisseur n'a pas confirmé.

## 6. Digests et regroupement

Regrouper des commentaires répétés, modifications non critiques et événements liés. Préserver la priorité des mentions, approbations et incidents. Le digest doit référencer les événements d'origine et respecter l'accès courant.

## 7. Critères d'acceptation

- `NOTIF-001` Toute notification référence un événement source.
- `NOTIF-002` Les préférences sont configurables par catégorie et canal.
- `NOTIF-003` Une notification ne contourne pas les permissions du contenu lié.
- `NOTIF-004` Les mentions et tâches bloquantes sont différenciées.
- `NOTIF-005` Les doublons sont regroupés avec traçabilité.
- `NOTIF-006` Les erreurs de livraison par canal sont visibles.
- `NOTIF-007` Les quiet hours ne suppriment pas les événements critiques obligatoires.
- `NOTIF-008` Les notifications expirées suivent une politique de rétention.
- `NOTIF-009` L'état read/unread reste cohérent entre sessions.
- `NOTIF-010` Les messages n'exposent pas de données confidentielles dans l'aperçu non autorisé.

## 8. Décisions ouvertes

Inbox MVP, email/push, fournisseur, catégories obligatoires, digest, quiet hours, modèles de notification, langues et rétention.

## Garde-fous de réalisation

- Commencer par une boîte de réception in-app et les emails transactionnels indispensables. Push et intégrations de messagerie sont des adaptateurs ultérieurs.
- Les notifications ne contiennent pas le contenu confidentiel complet d'un projet ; elles renvoient vers une ressource dont l'accès est réévalué à l'ouverture.
