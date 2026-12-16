# Administration du Master ISI

Depuis la racine du dépôt, lancer `npm start` pour le site public (port 4200) et `npm run start:admin` dans un second terminal pour l’administration (port 4201).

Les données de démonstration proviennent des fichiers locaux. Les actualités et leurs copies de récupération sont enregistrées dans IndexedDB sur ce navigateur. La programmation et l’archivage sont simulés à partir de son horloge. Les autres rubriques et l’historique restent en mémoire jusqu’au rechargement. L’éditeur générique sert à essayer les parcours de navigation. Les fichiers, les comptes et la publication ne sont pas connectés. Ne pas utiliser de données confidentielles.

Utiliser `npm run test:admin -- --watch=false` pour les tests et `npm run build:admin` pour générer `dist/admin/browser`.
