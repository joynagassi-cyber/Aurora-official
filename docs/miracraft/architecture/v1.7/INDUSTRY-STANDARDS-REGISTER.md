# MIRACraft — Registre des standards, spécifications et pratiques industrielles

**Revue des sources officielles :** 2 décembre 2026  
**Règle :** chaque référence est appliquée à son domaine précis. Une norme, un modèle ou une pratique ne certifie pas l'application par sa seule citation.

| Référence | Nature et état consulté | Usage concret pour MIRACraft | Limite d'application | Source primaire |
|---|---|---|---|---|
| ISO/IEC/IEEE 29148:2018 | Norme internationale, édition 2 publiée. Le portail ISO indique qu'elle a été confirmée en 2024, mais qu'elle doit être révisée (étape 90.92 du 16 février 2026) ; le DIS de remplacement est en développement. | Organiser les exigences, leurs informations, leur traçabilité et leur vérification. | Utiliser l'édition publiée disponible comme référence de rédaction ; surveiller le remplacement. Ne pas prétendre à une conformité complète au cycle de vie. | https://www.iso.org/standard/72089.html |
| ISO/IEC 25010:2023 | Norme internationale, édition 2 publiée ; modèle de qualité produit avec neuf caractéristiques. | Choisir les attributs de qualité pertinents et transformer chacun en scénario mesurable. | Pas de score global à attribuer à une création ni de seuil automatique sans contexte. | https://www.iso.org/standard/78176.html |
| ISO 9241-210:2019 | Norme internationale, édition 2 ; confirmée en 2025. | Organiser la conception centrée sur l'humain, les activités de compréhension, conception et évaluation de l'usage. | Référence au processus de conception ; elle ne remplace pas les tests utilisateurs réels. | https://www.iso.org/standard/77520.html |
| arc42 | Modèle libre et pratique de documentation d'architecture, 12 sections adaptables. | Structurer objectifs, contraintes, contexte, solution, vues, décisions, qualité, risques et glossaire. | Ce n'est pas une norme ISO ; ne pas remplir chaque section artificiellement. | https://arc42.org/overview/ |
| C4 Model | Modèle de représentation de l'architecture logicielle. | Vues de contexte, conteneurs, composants et code ; vues dynamiques et déploiement en complément. | Ce n'est pas une notation pour décrire seul un workflow ou un modèle de données. Les boîtes ne présument pas de services distincts. | https://c4model.com/introduction |
| ADR — format Nygard | Pratique communautaire d'enregistrement de décisions d'architecture. | Conserver contexte, décision, options, conséquences, preuves et statut des choix coûteux ou difficiles à inverser. | Pas une norme formelle ; un ADR proposé n'est pas une décision acceptée. | https://github.com/joelparkerhenderson/architecture-decision-record |
| Domain-Driven Design (DDD) | Ensemble de pratiques de modélisation du domaine, pas une norme. | Définir langage partagé et frontières métier là où plusieurs équipes ou modèles le nécessitent. | Ne pas transformer chaque sous-domaine documentaire en bounded context ou microservice. | https://martinfowler.com/bliki/DomainDrivenDesign.html |
| Ports & Adapters (Hexagonal Architecture) | Pattern architectural, pas une norme. | Séparer règles métier et dépendances techniques dans les modules qui en bénéficient. | Ne pas multiplier les interfaces/abstractions sans besoin de substitution ou de test. | https://alistair.cockburn.us/hexagonal-architecture/ |
| RFC 2119 + RFC 8174 (BCP 14) | Convention normative IETF pour les mots MUST/SHOULD/MAY en majuscules. | Donner un sens précis aux exigences obligatoires, recommandées ou facultatives. | N'utiliser ces mots avec leur sens spécial que si le document annonce BCP 14. | https://www.rfc-editor.org/rfc/rfc8174.html |
| BPMN 2.0.2 | Spécification formelle OMG, version 2.0.2 répertoriée comme formelle. | Représenter un processus métier complexe pour des lecteurs métier/techniques lorsque cette notation apporte de la clarté. | Facultatif pour les diagrammes. Ne pas imposer le format BPMN comme modèle d'exécution du Workflow Engine. | https://www.omg.org/spec/BPMN/ |
| OpenAPI 3.2.1 | Spécification ouverte des API HTTP ; version publiée le 10 septembre 2026. | Décrire les APIs HTTP réellement exposées, leurs entrées, sorties et erreurs. | Ne décrit pas à elle seule les messages asynchrones ni les appels internes du monolithe. | https://spec.openapis.org/oas/v3.2.1.html |
| AsyncAPI 3.1.0 | Spécification ouverte des APIs orientées messages. | Décrire les canaux, messages et opérations lorsque l'architecture utilise réellement un transport message-driven. | À ne pas utiliser pour des événements internes qui restent des appels typés en mémoire. | https://www.asyncapi.com/docs/reference/specification/v3.1.0 |
| CloudEvents 1.0.2 | Spécification d'enveloppe d'événement. | Uniformiser les métadonnées des événements diffusés entre systèmes. | Ne remplace pas le schéma métier du payload ni la garantie de livraison. | https://github.com/cloudevents/spec/tree/v1.0.2 |
| JSON Schema 2020-12 | Spécification de validation de données JSON. | Valider schémas d'API, manifestes et documents de configuration JSON. | Vérifier le dialecte pris en charge par l'outil ; ne valide pas automatiquement les règles métier. | https://json-schema.org/specification |
| DTCG Design Tokens 2025.10 | Rapport technique stable du Design Tokens Community Group, publié le 28 octobre 2025. | Échanger des tokens de design entre outils lorsque le modèle le permet. | Ce n'est pas un standard W3C complet et il ne définit pas le modèle de composants. | https://www.designtokens.org/TR/2025.10/ |
| WCAG 2.2 | Recommandation W3C du 12 décembre 2024. | Définir et vérifier les exigences d'accessibilité Web ; AA est la cible proposée pour les parcours concernés. | Pas de revendication de conformité avant audits automatisés et manuels, y compris clavier et lecteur d'écran. | https://www.w3.org/TR/WCAG22/ |
| OWASP ASVS 5.0.0 | Standard communautaire de vérification de sécurité applicative, stable depuis le 30 mai 2025. | Mapper les contrôles de sécurité et tests aux exigences ASVS pertinentes. | Sélectionner le niveau et les contrôles selon le risque ; ne pas annoncer de conformité sans preuve complète et périmètre déclaré. | https://asvs.owasp.org/ |
| NIST SSDF SP 800-218 v1.1 | Cadre de pratiques de développement logiciel sécurisé du NIST. | Intégrer revue, gestion de vulnérabilités, provenance, sécurité des dépendances et release dans le cycle de développement. | Pratiques de référence, pas certification de produit. | https://csrc.nist.gov/pubs/sp/800/218/final |
| OWASP Top 10 for LLM Applications 2026 | Guide de risques OWASP pour les applications utilisant des modèles de langage. | Examiner prompt injection, divulgation, agence excessive, consommation non bornée et sorties non fiables. | Guide de risques, pas norme de conformité ni liste exhaustive. | https://genai.owasp.org/top-10-for-llm-applications-2026/ |
| RFC 9700 | Best Current Practice IETF pour la sécurité OAuth 2.0, publiée en janvier 2025. | Protéger les flux OAuth, limiter les privilèges des tokens et éviter les modes déconseillés. | À appliquer uniquement si MIRACraft adopte OAuth 2.0 pour des clients ou connecteurs. | https://www.rfc-editor.org/rfc/rfc9700.html |
| RFC 10017 | Best Current Practice IETF pour OAuth 2.0 dans les applications navigateur, publiée en août 2026. | Choisir un modèle navigateur adapté (par exemple BFF ou autre pattern analysé) et réduire l'exposition des tokens. | Ne décide pas à lui seul du modèle d'identité de MIRACraft ; ce choix reste ADR. | https://www.rfc-editor.org/rfc/rfc10017.html |
| OpenTelemetry 1.63.0 | Spécification d'instrumentation pour traces, métriques et journaux. | Corréler les parcours critiques, jobs, erreurs et appels externes. | Ne choisit pas le fournisseur de stockage ; exclure prompts, secrets et contenus privés des attributs de télémétrie par défaut. | https://opentelemetry.io/docs/specs/otel/ |
| SLSA 1.2 | Cadre de provenance et de sécurité de la chaîne de construction logicielle, version 1.2 Approved. | Renforcer progressivement la provenance des builds et l'intégrité des artefacts logiciels. | Ne revendiquer aucun niveau SLSA sans satisfaire ses exigences et conserver les attestations. | https://slsa.dev/spec/v1.2/ |
| CycloneDX ECMA-424, édition 2 | Standard ECMA pour les inventaires BOM ; le schéma BOM 1.7 fait partie de la famille. | Inventorier composants logiciels et dépendances, selon le périmètre retenu. | Un SBOM logiciel n'est pas un registre de droits des images, sons ou créations. | https://ecma-international.org/publications-and-standards/standards/ecma-424/ |
| SPDX / ISO/IEC 5962:2026 | Standard de format d'échange pour informations de composants et licences logicielles ; état de publication à recontrôler selon les portails ISO/IEC. | Décrire les composants, licences et provenance de la chaîne logicielle si nécessaire. | Pas un système de gestion des droits des médias créatifs ; les portails de statut peuvent différer. | https://webstore.iec.ch/en/publication/118344 |
| W3C PROV-O | Recommandation W3C de vocabulaire de provenance, publiée le 30 avril 2013. | Échanger des relations d'origine, d'activité et d'agent lorsque l'interopérabilité le justifie. | Ne pas imposer RDF/OWL à la base de données interne. | https://www.w3.org/TR/prov-o/ |
| C2PA Content Credentials 2.5 | Spécification de provenance signée pour les médias. | Embarquer et vérifier des assertions de provenance sur les exports qui en ont besoin. | Ne prouve pas la vérité du contenu ni la propriété juridique des droits. | https://spec.c2pa.org/specifications/specifications/2.5/specs/ContentCredentials.html |

## Règles d'application

1. Choisir une référence seulement si elle répond à une exigence identifiée.
2. Enregistrer sa version et sa date de vérification ; surveiller les éditions en préparation.
3. Mapper chaque contrôle retenu à une exigence et à une méthode de vérification.
4. Ne pas confondre standard, recommandation, spécification technique, modèle, patron d'architecture et pratique communautaire.
5. Ne pas revendiquer conformité ou certification sur la seule présence d'un lien dans une spécification.
6. Préférer le plus petit sous-ensemble utile ; écarter toute référence qui n'apporte ni interopérabilité, ni sécurité, ni vérification, ni clarté.



## Références techniques open source vérifiées le 2 décembre 2026

Ces projets ne sont pas des standards formels. Ils sont évalués comme implémentations possibles ; leur présence ici ne signifie pas qu'ils sont adoptés. Voir `OPEN-SOURCE-COMPONENT-CATALOG.md`.

| Projet | Rôle | Licence consultée | Point d'attention | Source |
|---|---|---|---|---|
| Fabric.js | Canvas et objets 2D | MIT | Bibliothèque de manipulation, pas moteur graphique complet | https://github.com/fabricjs/fabric.js |
| Paper.js | Géométrie vectorielle | MIT | Évaluer les interactions et performances par POC | https://paperjs.org/about/ |
| PixiJS | Rendu GPU 2D | MIT | WebGL recommandé ; WebGPU encore expérimental dans la doc consultée | https://pixijs.com/guides/components/renderers/ |
| libvips | Traitement raster | LGPL-2.1-or-later | Worker média ; pas éditeur interactif | https://github.com/libvips/libvips |
| FFmpeg | Encodage/transcodage | LGPL par défaut, options GPL | Contrôler les options, codecs et binaires exacts | https://www.ffmpeg.org/legal.html |
| Penpot | UI design et prototype | MPL-2.0 | Application complète ClojureScript/Clojure/PostgreSQL | https://github.com/penpot/penpot |
| OpenToonz | Référence animation 2D | Modified BSD hors composants tiers listés | Vérifier sous-répertoires et assets tiers individuellement | https://github.com/opentoonz/opentoonz |
| LiteLLM | Gateway IA | MIT pour le noyau ; Enterprise sous licence | Vérifier les fonctions et répertoires payants | https://www.litellm.ai/about |
| MinIO Community historique | Stockage objet | AGPL-3.0 | Dépôt archivé le 25 avril 2026 | https://github.com/minio/minio |

La revue juridique doit porter sur la version précise, les dépendances transitives, les plugins, les poids IA, codecs, polices et assets. Une licence de bibliothèque ne confère aucun droit sur les modèles ou médias utilisés avec elle.
