# Master ISI · Architecture interactive

Depuis la racine du dépôt, après `npm ci`, lancer `npx likec4 serve architecture` et ouvrir l’adresse locale affichée.

| Vue | Question |
| --- | --- |
| index | Comment les deux applications utilisent-elles Supabase ? |
| localAdmin | Quelles modifications survivent au rechargement ? |
| schema | Quelles clés étrangères relient les 15 tables publiques, la table privée et Auth ? |
| curriculum | Pourquoi les modules apparaissent-ils sur la fiche de l’enseignant ? |
| yearbook | Comment relier un portrait, une promotion et un témoignage ? |
| editorial | Comment une actualité référence-t-elle sa couverture et ses PDF ? |
| information | Où enregistrer une question, une pièce du dossier ou les coordonnées ? |
| access | Comment les politiques RLS contrôlent-elles les accès ? |
| target | Comment publier une actualité avec Supabase ? |

Les deux applications utilisent le même projet Supabase. Le site public utilise une session distincte de l’administration. IndexedDB conserve uniquement une copie de récupération de l’article en cours de rédaction. Aucune connexion Supabase active n’est requise pour consulter les diagrammes.

Dans `schema.c4`, la flèche va de la clé étrangère à la table référencée. Chaque ligne enfant référence un parent obligatoire (1) ou facultatif (0..1). Un parent peut avoir plusieurs enfants, sauf pour `admins.user_id`, également clé primaire. Sans mention de suppression, PostgreSQL applique NO ACTION. Le lien entre `assets.path` et Storage est logique.

Pour toute nouvelle [migration](../supabase/README.md), actualiser les entités et les relations dans `schema.c4`. Les écrans et leur stockage sont dans `admin.c4`, les diagrammes dans `views.c4` et les types dans `spec.c4`.

```sh
cd architecture
npx likec4 validate --json --no-layout --file spec.c4 --file admin.c4 --file schema.c4 --file views.c4 --max-warnings 0 .
```
