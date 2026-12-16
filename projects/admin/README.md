# Administration du Master ISI

Depuis la racine du dépôt, lancer `npm start` pour le site public (port 4200) et `npm run start:admin` dans un second terminal pour l’administration (port 4201).

Les données de démonstration proviennent des fichiers locaux. Les actualités et leurs copies de récupération sont enregistrées dans IndexedDB sur ce navigateur. La programmation et l’archivage sont simulés à partir de son horloge. Le programme, les promotions et les admissions utilisent également IndexedDB. Les autres rubriques et l’historique restent en mémoire jusqu’au rechargement. L’éditeur générique sert à essayer les parcours de navigation. Les fichiers, les comptes et la publication ne sont pas connectés. Ne pas utiliser de données confidentielles.

Utiliser `npm run test:admin -- --watch=false` pour les tests et `npm run build:admin` pour générer `dist/admin/browser`.

[Architecture interactive de l’administration](../../architecture/README.md)

## Déploiement sur une seule adresse

Depuis la racine, `npm run build` compile le site puis place l’administration dans `dist/master-isi-angular/browser/admin` avec la base `/admin/`. Utiliser cette commande complète avant le déploiement Cloudflare. La commande `npm run build:site` seule efface le sous-dossier admin. La commande `npm run build:admin` garde son dossier autonome pour les tests.

Pour vérifier localement, lancer `npx wrangler dev --local` après la compilation. Tester `/programme`, `/admin/` et le rechargement de `/admin/actualites`. Cloudflare sert les fichiers existants. Pour les navigations restantes, `worker.js` sélectionne le point d’entrée Angular selon le préfixe de l’URL.

La démo ne demande aucune authentification. Avant une mise en production privée, protéger `/admin` et `/admin/*` et vérifier les autorisations Supabase avant toute écriture réelle. Les données IndexedDB restent propres à chaque origine. Le mode démo sur le port 4201 et le site déployé ne partagent pas les brouillons.
