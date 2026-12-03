# Playbook — Vérifier et appliquer un standard ou une pratique externe

- **Déclencheur :** une spécification cite un standard, une recommandation, une API normative ou un pattern d'architecture.
- **Résultat attendu :** référence confirmée, version datée, périmètre d'application, limites et exigences/tests MIRACraft associés.
- **Responsable :** architecte ou spécialiste du domaine ; revue sécurité/légale si nécessaire.
- **Entrées :** nom exact, numéro/édition, source primaire, document MIRACraft et besoin que la référence doit couvrir.
- **Sorties :** ligne dans `INDUSTRY-STANDARDS-REGISTER.md`, mapping dans la spécification et date de prochaine revue.

## Procédure

1. Classer la référence : norme formelle, spécification technique, RFC/BCP, recommandation, modèle, pattern ou pratique communautaire.
2. Ouvrir la source primaire (ISO, IEC, W3C, IETF, OMG, OWASP, NIST ou propriétaire officiel).
3. Relever le numéro exact, l'édition, la date de publication et le statut : publié, confirmé, en révision, brouillon, retiré ou remplacé.
4. Vérifier les errata, versions suivantes et projets de remplacement lorsque la source les affiche.
5. Extraire uniquement les parties qui répondent au besoin MIRACraft ; ne pas recopier la norme ni supposer l'ensemble de ses exigences.
6. Transformer les obligations retenues en exigences et tests concrets, avec identifiants.
7. Noter les limites : ce que la référence ne prouve pas et les exceptions du produit.
8. Vérifier qu'une option plus simple ou une pratique non normative couvre le besoin sans perte importante.
9. Mettre à jour le registre et la spécification avec la date de consultation et le lien source.
10. Définir un déclencheur de revue : nouvelle édition, statut modifié, nouvelle fonctionnalité ou changement de risque.

## Arrêt sûr

Ne pas déclarer conformité si seuls les liens ont été lus. Pour toute certification, obligation légale ou interprétation de licence, définir le périmètre exact et obtenir une revue compétente.
