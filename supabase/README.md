# Master ISI · Supabase

Le schéma couvre les contenus dynamiques de l’administration. Le carnet de la page d’accueil reste dans Angular. La série initiale de migrations ne charge ni les données de démonstration ni les portraits.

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
  STUDENTS ||--o{ TESTIMONIALS : signe
  EMPLOYERS o|--o{ TESTIMONIALS : emploie
  ASSETS o|--o{ EMPLOYERS : logo
  NEWS_CATEGORIES ||--o{ ARTICLES : classe
  ASSETS o|--o{ ARTICLES : couverture
  ARTICLES ||--o{ ARTICLE_ATTACHMENTS : joint
  ASSETS ||--o{ ARTICLE_ATTACHMENTS : fichier
  ASSETS ||..o| STORAGE_OBJECTS : chemin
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
- **Promotions** — Saisir uniquement l’année de départ. PostgreSQL calcule la fin deux ans plus tard. Une citation et un portrait sont facultatifs. Une promotion ayant encore des étudiants ne peut pas être supprimée. Un témoignage référence la fiche de l’étudiant, sans recopier son identité. Vérifier les correspondances des anciens avant import.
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

Chaque fichier regroupe les tables du domaine, leurs contraintes, les index et les règles d’accès. Une table est protégée dès sa création. La lecture publique des fichiers arrive en dernier car elle dépend des actualités, des étudiants et des employeurs.

Pour une évolution, créer une nouvelle migration avec `supabase migration new <nom_descriptif>` depuis la racine. Garder le préfixe horodaté unique `YYYYMMDDHHMMSS` et décrire une seule évolution par fichier. Une fois une version appliquée sur une base partagée, conserver son nom et son contenu. Corriger par une nouvelle version. Tester la série complète sur une base de développement vide, puis vérifier la mise à niveau depuis la dernière version partagée.

## Installation et vérification

1. Sur une base Supabase de développement neuve, appliquer [les migrations](migrations/) dans l’ordre croissant de leur version via le SQL Editor ou les migrations Supabase. Conserver `isi_private` hors des schémas exposés.
2. Exécuter [le test SQL](tests/relationships.sql) avec le rôle propriétaire sur une base de test. Il crée des données temporaires, simule les rôles et termine par un rollback.
3. Créer le compte via Supabase Auth. Depuis le SQL Editor, remplacer le paramètre ci-dessous par son UUID vérifié.

```sql
insert into isi_private.admins (user_id) values ('<UUID_AUTH>');
```

Seuls les comptes inscrits dans cette table peuvent modifier les contenus. Les autres comptes ont la même lecture que les visiteurs. Les semestres, parcours et catégories sont publics. Les autres contenus démarrent en brouillon. Publier les promotions avant leurs étudiants et les étudiants avant leurs témoignages. Vérifier les autorisations de diffusion avant de publier noms, citations et portraits.

Dans Angular, utiliser la clé publiable et la session Auth. Garder toute clé secrète hors du navigateur. Vérifier les politiques Storage existantes avant application sur un projet partagé.

Références Supabase — [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) et [Storage](https://supabase.com/docs/guides/storage/security/access-control).
