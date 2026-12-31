# AgriForge content

Static content served to the AgriForge Android app. Hosted on Vercel (custom domain), source in this repo.

## Pipeline

1. Edit content in the local PHP admin panel (`Project/backend`, `php artisan serve`).
   It writes `Project/backend/public/xml/*.xml` and uploads images to `Project/backend/public/media-uploader/`.
2. Sync into this repo (rewrites image URLs to the production domain, bumps timestamps, commits, pushes):

   ```sh
   cd agriforge-content
   node sync-content.mjs --base=https://<your-custom-domain> --push
   ```

   Or set `PROD_BASE` in the environment instead of `--base`.
3. GitHub push triggers a Vercel deployment automatically.
4. The Android app fetches `<hostname>/xml/<file>` and re-downloads when the matching `*timestamp.txt` is newer.

## Files

- `xml/chapters.xml`, `xml/quizzes.xml`, `xml/options.xml`, `xml/about.xml` — app content
- `xml/*timestamp.txt` — bumped by `sync-content.mjs` (and by the `Bump XML timestamps` workflow on manual XML edits)
- `media-uploader/` — images referenced by the XML files
- `vercel.json` — static hosting config (no build; XML served with no-cache headers)

## URLs (after custom domain is attached)

- `https://<your-custom-domain>/xml/chapters.xml`
- `https://<your-custom-domain>/xml/chapterstimestamp.txt`
- (same pattern for `quizzes`, `options`, `about`)

Image URLs inside the XML must point at `https://<your-custom-domain>/media-uploader/<file>` — `sync-content.mjs` rewrites them automatically.
