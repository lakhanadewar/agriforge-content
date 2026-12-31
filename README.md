# AgriForge content

Static content served to the AgriForge Android app via GitHub Pages.

- `xml/chapters.xml`, `xml/quizzes.xml`, `xml/options.xml`, `xml/about.xml` — app content
- `xml/*timestamp.txt` — bumped automatically by the workflow when the matching XML changes
- `media-uploader/` — images referenced by the XML files

## URLs

- `https://lakhanadewar.github.io/agriforge-content/xml/chapters.xml`
- `https://lakhanadewar.github.io/agriforge-content/xml/chapterstimestamp.txt`
- (same pattern for `quizzes`, `options`, `about`)

## Updating content

1. Edit the XML (and add any images to `media-uploader/`).
2. Commit and push to `main`.
3. The `Bump XML timestamps` workflow rewrites the matching `*timestamp.txt` with the current UTC time, so installed apps re-download the changed XML on next launch.
4. GitHub Pages publishes the change (usually within a minute).

Image URLs inside the XML must point at `https://lakhanadewar.github.io/agriforge-content/media-uploader/<file>`.
