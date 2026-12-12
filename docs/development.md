# Development notes

Run `npm run build` for a production build and `npm test -- --watch=false` for a single test run.

## Where to make changes

- `src/app/app.ts` renders the site layout. Register pages in `src/app/app.routes.ts`.
- `src/app/layout/` holds the header, footer and navigation links in `navigation.ts`.
- `src/app/features/` groups pages by feature. Keep each component's TypeScript, template and CSS together. Add a subfolder when a feature gains another component.
- `features/home/home-page.ts` sets the order of the homepage sections. Edit individual sections in `features/home/sections/`.
- `features/news/` owns the article, list and detail components. The homepage also uses the news list.
- `src/app/shared/ui/` holds reusable components. Shared directives live in `src/app/shared/directives/`.
- Use `@shared/` for shared imports and `@mock/` for JSON from `public/mock-data/`. Keep local imports relative.
- `src/styles.css` defines typography, colours and shared controls.
- `public/mock-data/` contains public demo content. The programme overview reads the track and module icon names from `programme.json`. Use the filename without `-duotone.svg` from `public/assets/icons/phosphor/`.
- `public/assets/images/` holds the campus photography and logos.

## Component styles

Keep a component’s styles in its own .css file. Use a descriptive class in the template and Tailwind utilities through @apply for common layout and typography. Keep custom sizing, gradients and transitions in CSS.

For a component in `src/app/features/home/`, reference the shared theme like this.

```css
@reference '../../../theme.css';

.gallery {
  @apply flex items-center gap-3 text-fsac;
}
```

The theme lives in src/theme.css. Global styles import it once. Component styles reference it without repeating the theme in each bundle. The project uses its existing base styles and loads Tailwind without Preflight.
