# Administration du Master ISI

Depuis la racine du dépôt, lancer `npm start` pour le site public (port 4200) et `npm run start:admin` dans un second terminal pour l’administration (port 4201).

Les deux applications utilisent le projet Supabase indiqué par `SUPABASE_URL` et `SUPABASE_PUBLISHABLE_KEY` dans `.env.local` ou dans l’environnement de compilation. Les scripts npm génèrent la configuration Angular. Aucune rubrique ne charge de données de démonstration. Le site public charge les contenus publiés à chaque ouverture ou rechargement de la page avec une session distincte de celle de l’administration.

Les modifications enregistrées dans l’administration sont écrites dans Supabase. Seule la copie de récupération d’un article en cours de rédaction utilise IndexedDB. Les images et les documents sont servis par des liens signés du bucket privé `isi-media`.

Utiliser `npm run test:admin -- --watch=false` pour les tests et `npm run build:admin` pour générer `dist/admin/browser`.

[Architecture interactive de l’administration](../../architecture/README.md)

## Déploiement sur une seule adresse

Depuis la racine, `npm run build` compile le site puis place l’administration dans `dist/master-isi-angular/browser/admin` avec la base `/admin/`. Utiliser cette commande complète avant le déploiement Cloudflare. La commande `npm run build:site` seule efface le sous-dossier admin. La commande `npm run build:admin` garde son dossier autonome pour les tests.

Pour vérifier localement, lancer `npx wrangler dev --local` après la compilation. Tester `/programme`, `/admin/` et le rechargement de `/admin/actualites`. Cloudflare sert les fichiers existants. Pour les navigations restantes, `worker.js` sélectionne le point d’entrée Angular selon le préfixe de l’URL.

L’administration exige un compte Supabase Auth autorisé par `is_admin`. Voir [la configuration Supabase](../../supabase/README.md) pour les migrations, les autorisations et les règles de publication.
