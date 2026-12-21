If something takes you a while to figure out, leave a little note for the next person. It might be me.

## Checking the production build locally

Run `npm ci` and `npm run build`. The npm scripts generate the Supabase public configuration, responsive images, icon masks and font preloads. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in `.env.local` for local content. Generated files stay out of Git.

Run `npm test -- --watch=false` for the public and admin apps and `npm run test:worker` for the Cloudflare Worker. To check the production path locally, run `npx wrangler dev --local` after building. The Angular development server reads directly from Supabase.

On the homepage, look for `/api/content/home` followed by `/api/content/feed`. The `X-Content-Cache` header reports `MISS`, `HIT` or `BYPASS`. Complete public responses can be reused for 30 seconds per data center. A successful admin edit asks the local Worker to clear its cache. Other regions expire independently. The browser can also reuse a resolved page for up to 15 seconds during navigation. Both limits respect scheduled article archives.

Only existing public artwork listed in `scripts/prepare-images.mjs` is bundled. Storage uploads still require signed URLs. When the editor produces a smaller WebP, it keeps the original under `originals/` in the private bucket and registers only the optimized copy as an asset.
