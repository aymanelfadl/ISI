# Master ISI · Supabase

Le schéma couvre les contenus dynamiques de l’administration. Admin gère le carnet et les rubriques avec le schéma éditorial. Le site public reste à raccorder à ces nouvelles données. La série initiale de migrations ne charge ni les données de démonstration ni les portraits.

## Relations

[Explorer le schéma et les écrans dans LikeC4](../architecture/README.md)

```mermaid
erDiagram
  AUTH_USERS ||--o| ADMINS : autorise
  SEMESTERS ||--o{ MODULES : contient
  TRACKS o|--o{ MODULES : specialise
  TEACHERS o|--o{ MODULES : enseigne
  PROMOTIONS ||--o{ STUDENTS : regroupe
  ASSETS o|--o{ STUDENTS : portrait
  STUDENTS o|--o{ TESTIMONIALS : signe
  EMPLOYERS o|--o{ TESTIMONIALS : emploie
  ASSETS o|--o{ EMPLOYERS : logo
  NEWS_CATEGORIES ||--o{ ARTICLES : classe
  ASSETS o|--o{ ARTICLES : couverture
  ARTICLES ||--o{ ARTICLE_ATTACHMENTS : joint
  ASSETS ||--o{ ARTICLE_ATTACHMENTS : fichier
  ASSETS ||..o| STORAGE_OBJECTS : chemin
  SITE_PAGES o|--o{ SITE_SECTIONS : regroupe
  ASSETS o|--o{ SITE_SECTIONS : illustre
  TEACHERS o|--o{ SITE_SECTIONS : signe
  ASSETS ||--o{ NOTEBOOK_ENTRIES : portrait
  MODULES ||--o| MODULE_LESSONS : explique
  ADMISSION_FAQ {
    uuid id PK
    text question
    text answer
    text icon
    integer position
  }
  ADMISSION_ITEMS {
    uuid id PK
    text section
    text label
    text icon
    integer position
  }
  CONTACT {
    smallint id PK
    jsonb opening_hours
  }
```

## Conventions pour Angular

- **Programme** — Les quatre semestres et les parcours `crs` et `sd` sont fournis. Un module sans parcours appartient au groupe commun du semestre ou au stage et mémoire en S4. Seul S3 accepte un parcours. La fiche Enseignants retrouve les modules par `modules.teacher_id`. Un intervenant externe utilise `external_instructor`. Les deux champs peuvent rester vides.
- **Promotions** — Saisir uniquement l’année de départ. PostgreSQL calcule la fin deux ans plus tard. Une citation et un portrait sont facultatifs. Une promotion ayant encore des étudiants ne peut pas être supprimée. Un témoignage lié dépend de la visibilité de l’étudiant et de sa promotion. Un témoignage indépendant porte un nom et une année approuvés, sans identifiant étudiant. Tout changement d’attribution exige un retour au brouillon. Vérifier les correspondances des anciens avant import.
- **Actualités** — Créer une catégorie puis une actualité. Utiliser un slug unique et un UUID distinct. Envoyer les dates avec leur décalage horaire depuis Africa/Casablanca. Le statut programmé dépend de `publish_at`. La lecture publique s’arrête à `archive_at` même si `state` vaut encore `published`. Assainir le HTML TipTap lors de l’affichage. L’auteur affiché est un libellé éditorial.
- **Admissions** — Q&A utilise `admission_faq`. Dossier utilise `admission_items` avec `eligibility`, `documents` et `selection`. Trier chaque liste par `position` puis `id`.
- **Médias** — Utiliser le bucket privé `isi-media` et enregistrer le chemin relatif exact dans `assets.path`. Le lien avec Storage est logique, sans clé étrangère. Charger et supprimer les fichiers via l’API Storage. La suppression des métadonnées ne supprime pas le fichier. Conserver la limite Angular de 5 Mo pour les images et 10 Mo pour les PDF. Le bucket applique un plafond global de 10 Mo. Un fichier lié à au moins un contenu visible devient lisible. Pour les contenus programmés, privilégier un téléchargement soumis aux politiques de lecture ou une URL signée de courte durée.
- **Contact** — Une seule fiche, avec deux téléphones et les horaires au format JSON.

## Versions et responsabilités

| Migration | Responsabilité |
| --- | --- |
| [20261216000100_admin_access.sql](migrations/20261216000100_admin_access.sql) | Accès administrateur et contrôle des comptes Supabase Auth |
| [20261216000200_assets.sql](migrations/20261216000200_assets.sql) | Métadonnées des fichiers, privées jusqu’à la migration Storage |
| [20261216000300_curriculum.sql](migrations/20261216000300_curriculum.sql) | Semestres, parcours, enseignants et modules |
| [20261216000400_promotions.sql](migrations/20261216000400_promotions.sql) | Promotions et étudiants |
| [20261216000500_alumni.sql](migrations/20261216000500_alumni.sql) | Employeurs et témoignages des diplômés |
| [20261216000600_news.sql](migrations/20261216000600_news.sql) | Catégories, actualités et pièces jointes |
| [20261216000700_admissions.sql](migrations/20261216000700_admissions.sql) | Questions, conditions, pièces et sélection |
| [20261216000800_contact.sql](migrations/20261216000800_contact.sql) | Coordonnées et horaires |
| [20261216000900_media_storage.sql](migrations/20261216000900_media_storage.sql) | Visibilité des médias liés et bucket privé isi-media |
| [20261217124122_admin_authorization.sql](migrations/20261217124122_admin_authorization.sql) | Vérification du compte administrateur |
| [20261217124123_save_article.sql](migrations/20261217124123_save_article.sql) | Enregistrement d’une actualité et de ses fichiers |
| [20261217181500_article_homepage.sql](migrations/20261217181500_article_homepage.sql) | Mise à jour du choix d’affichage sur la page d’accueil |
| [20261218144420_editorial_content.sql](migrations/20261218144420_editorial_content.sql) | Pages, rubriques, liens, carnet, programme, attributions et visibilité des médias |
| [20261218144439_editorial_publication.sql](migrations/20261218144439_editorial_publication.sql) | Enregistrement des titres courts, dates, icônes et positions via `save_article` |
| [20261218194651_save_coordinator.sql](migrations/20261218194651_save_coordinator.sql) | Transfert de la coordination et retrait du message précédent dans une transaction |

Chaque fichier regroupe les tables du domaine, leurs contraintes, les index et les règles d’accès. Une table est protégée dès sa création. La visibilité des fichiers dépend de leurs références publiques, y compris les rubriques et les portraits du carnet.

Pour une évolution, créer une nouvelle migration avec `supabase migration new <nom_descriptif>` depuis la racine. Garder le préfixe horodaté unique `YYYYMMDDHHMMSS` et décrire une seule évolution par fichier. Une fois une version appliquée sur une base partagée, conserver son nom et son contenu. Corriger par une nouvelle version. Tester la série complète sur une base de développement vide, puis vérifier la mise à niveau depuis la dernière version partagée.

## Installation et vérification

1. Sur une base Supabase de développement neuve, appliquer [les migrations](migrations/) dans l’ordre croissant de leur version via le SQL Editor ou les migrations Supabase. Conserver `isi_private` hors des schémas exposés.
2. Exécuter [le test SQL](tests/relationships.sql) avec le rôle propriétaire sur une base de test. Il crée des données temporaires, simule les rôles et termine par un rollback.
3. Créer le compte via Supabase Auth. Depuis le SQL Editor, remplacer le paramètre ci-dessous par son UUID vérifié.

```sql
insert into isi_private.admins (user_id) values ('<UUID_AUTH>');
```

Seuls les comptes inscrits dans cette table peuvent modifier les contenus. Les autres comptes ont la même lecture que les visiteurs. Les pages de navigation, semestres, parcours et catégories sont publics. Les autres contenus démarrent en brouillon. Publier les promotions avant leurs étudiants et les étudiants avant leurs témoignages. Vérifier les autorisations de diffusion avant de publier noms, citations et portraits.

Dans Angular, utiliser la clé publiable et la session Auth. Garder toute clé secrète hors du navigateur. Vérifier les politiques Storage existantes avant application sur un projet partagé.

Références Supabase — [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) et [Storage](https://supabase.com/docs/guides/storage/security/access-control).

## Phase 3 — Reprise sur une copie de développement

Les migrations sont séparées de la reprise. Elles préservent les identifiants et les publications en place. Avant la migration, contrôler le nombre de coordonnateurs publiés. L’index unique refusera plusieurs titulaires et laissera le choix à l’équipe. Le client Admin existant peut continuer à enregistrer les actualités. Les champs de présentation absents de sa requête restent inchangés. Fournir ensemble la date éditoriale et sa précision, indépendamment de la date de publication.

1. Sur une base locale jetable, appliquer toutes les migrations, y compris la correction du 17 décembre pour la case d’accueil. Exécuter [les tests de relations](tests/relationships.sql) et [les tests éditoriaux](tests/editorial.sql) avec les droits du propriétaire. Les deux scénarios se terminent par une annulation de transaction.
2. Exécuter [la simulation de reprise](recovery/editorial.sql) dans une seule session. Le script se termine par `rollback`. Il indique les changements proposés, les cours absents ou ambigus, les écarts sur les actualités, une éventuelle attribution manquante et les objets Storage à vérifier. Les sources sont les contenus historiques de `fe1140e` et les composants de `7785f07`.
3. Après revue, pour conserver le résultat sur la copie de développement uniquement, exécuter une copie du script avec `commit` à la place du dernier `rollback`. Vérifier qu’une nouvelle simulation indique zéro changement. Les pages de navigation deviennent lisibles immédiatement. Les nouvelles rubriques, liens, fiches du carnet, éléments du programme et leçons restent en brouillon. Les indicateurs de publication existants sont conservés.
4. Les fichiers locaux sous `public/` correspondent aux chemins recensés dans `recovery_media`. Vérifier les types et importer uniquement les objets manquants via l’API Storage dans le bucket privé de développement. La reprise prépare les métadonnées. Elle ne transfère aucun fichier. Un même visuel peut avoir plusieurs usages.
5. Le scénario historique complet retrouve huit pages, 26 rubriques, cinq fiches du carnet, huit éléments du programme et 22 leçons. Une base vide ne contient ni enseignants, ni modules, ni actualités. La simulation signale ces absences et évite de créer de fausses correspondances. Elle ne copie aucun étudiant ou témoignage et ne réactive aucune campagne.

La reprise complète les champs vides des enregistrements compatibles. Elle conserve les rubriques déjà présentes par clé. L’ordre initial des partenaires est proposé seulement si le répertoire entier est sans sélection. En cas d’écart, examiner les conflits avant toute reprise supplémentaire. Pour les leçons, les libellés suivent l’ordre des appels de dessin. Pour les témoignages indépendants, vérifier le nom et l’année autorisés avant publication.

## Phase 4 — Édition dans Admin

Les écrans **Accueil**, **Site** et **Programme → Présentation, semestres et leçons** nécessitent les migrations éditoriales. Sans ces tables, ils signalent que la base doit être mise à niveau. Les aperçus affichent la saisie en cours.

Pour changer de coordonnateur, ouvrir la fiche de la personne dans **Enseignants**, cocher la coordination et la publication, puis confirmer le transfert. La fonction `save_coordinator` compare le titulaire attendu au titulaire actuel. Elle retire la citation de la publication et conserve le texte en brouillon. Relire le message, confirmer son attribution et sélectionner une image disponible dans **Accueil → Mot du coordonnateur** avant de republier.

Les chiffres de sélection et les statuts des témoignages tiennent compte des fiches étudiantes et des promotions privées. Les choix d’images excluent les portraits associés à une fiche étudiante. Les droits de consultation des médias sont vérifiés avec une session de visiteur distincte.

## Phase 5 — Site public

Préparer une base de développement avec les migrations, la reprise et les médias avant de déployer cette version. Le site charge les contenus une fois par session de page avec un client anonyme distinct du compte Admin. Recharger la page après un enregistrement. Les titres de navigation sont publics dès leur enregistrement. Les rubriques, liens, fiches du carnet, éléments du programme et leçons doivent être publiés séparément. Le site ne remplace pas les brouillons par les anciennes données Angular.

- Vérifier dans **Accueil** que le message, la photo et le coordonnateur correspondent. Un changement de titulaire masque la citation jusqu’à sa nouvelle validation. Une spécialité ne sert jamais de citation.
- Contrôler les six panneaux du programme, les liens historiques vers les enseignants et le rendu après renommage d’un cours. Une leçon privée laisse la ligne du cours visible, sans tableau interactif.
- Dans **Actualités**, comparer le corps de l’article dans l’aperçu et sur le site. Ils utilisent le même composant. Les titres courts, dates affichées et positions ne changent ni le slug ni les dates de publication. Le lien final de la série se règle dans la page Actualités. Garder la campagne expirée privée.
- Les albums vides sont masqués. Une attribution indépendante doit être explicite. Une fiche étudiante privée ne peut jamais fournir le nom de remplacement d’un témoignage. Les sélections d’accueil et la mise en avant sur Alumni sont indépendantes.
- Si les tables éditoriales sont absentes, un message permet de réessayer. Les autres requêtes restent indépendantes. Les tests Angular vérifient les huit routes, la visibilité, les liens, la lecture des médias et le rendu des articles avec des données de test. Les tests SQL vérifient les politiques et les écritures.

## Phase 6 — Vérification de bout en bout

Utiliser une instance Supabase locale jetable avec toutes les migrations, Auth, l’API de données et Storage en service. Préparer un compte de test autorisé dans `isi_private.admins`. Définir dans l’environnement du processus `LOCAL_SUPABASE_KEY` (clé publique locale), `LOCAL_ADMIN_EMAIL` et `LOCAL_ADMIN_PASSWORD`, puis exécuter depuis la racine du dépôt la commande suivante.

```sh
node scripts/test-local-editorial.mjs
```

Le [scénario de test](../scripts/test-local-editorial.mjs) utilise exclusivement `http://127.0.0.1:54321`. Il compare les droits du visiteur et de l’administrateur, publie puis retire une question, vérifie les états d’une actualité, sa sélection sur l’accueil et le téléchargement d’un PDF privé. Il contrôle aussi la visibilité des témoignages, les partenaires et le lien entre une leçon et son module après renommage. Il crée des données temporaires et les supprime en fin d’exécution, y compris en cas d’échec d’une assertion.

Pour la comparaison visuelle, vérifier l’accueil et les pages de détail à 390 et 1360 px. Publier, modifier puis retirer le message du coordonnateur dans Admin et recharger le site à chaque étape. Vérifier aussi les pictogrammes après réouverture d’un article. La reprise initiale restaure les pictogrammes uniquement si le titre et le HTML correspondent aux données d’origine et si les champs de présentation sont vierges. Elle vérifie séparément le résumé historique de l’article IRICT à la une. Une seconde simulation doit indiquer zéro modification.
