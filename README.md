# attaatariq.github.io

Personal portfolio of **Atta Ullah Tariq**, Senior Full Stack Software Engineer. Live at [attaatariq.github.io](https://attaatariq.github.io).

A static, framework-free site (HTML, CSS and ES modules) hosted on GitHub Pages. All content is driven by JSON, and the site is an installable, offline-capable PWA.

## Structure

```
index.html               Home (single page: hero, about, expertise, services, experience, skills, work, recognition, education, contact)
projects/index.html      Project portfolio with filters, search, deep-linked detail views and galleries
blog/index.html          Blog list (renders an empty state until posts are added)
offline.html, 404.html   System pages
sw.js, manifest.json     Service worker and web app manifest
assets/
  css/                   tokens, base, layout, components, sections, motion, pages/
  js/app.js              Entry point; loads JSON and dispatches by <body data-page>
  js/modules/            Feature modules (nav, home, projects, blog, dialog, gallery, pwa, …)
  json/                  content, projects, blog, settings, images (generated), version
  fonts/                 Self-hosted variable WOFF2 fonts
  image/                 covers, icons, inixio, work (+ generated optimized/ WebP variants)
  resume/                CV used by every download button
tools/                   Dev-only Node scripts (never loaded by the site)
```

## Editing content

| What | Where |
| --- | --- |
| Profile, hero, about, expertise, services, skills, experience, recognition, education, contact, footer, Inixio popup | `assets/json/content.json` |
| Projects, categories, organization groups, screenshots | `assets/json/projects.json` |
| Blog posts | `assets/json/blog.json` (see its `_schema` block) |
| Feature flags, motion timing, PWA settings, icons, social image | `assets/json/settings.json` |

**Adding screenshots for a project:** drop the image into `assets/image/work/`, point the project's `images[].src` at it in `projects.json` and remove `"pending": true`. Then run `npm run images` so responsive WebP variants are generated.

**Adding a blog post:** add an entry to `posts` in `blog.json`. The blog page, home page teaser and filters update automatically.

## Releasing

All tooling lives in `tools/` and needs Node 18+.

```bash
cd tools
npm install            # first time only
npm run images         # after adding or replacing images
npm run release -- --bump patch   # or: npm run release -- 2.1.0
```

`release.mjs` keeps everything in sync from a single version number:

- stamps `?v=<version>` on every CSS, JS and JSON reference (HTML and module imports), so browsers fetch fresh files;
- updates `VERSION` in `assets/js/modules/version.js` and `sw.js`, and regenerates the service worker precache list;
- regenerates the `<!-- seo:start -->` blocks (title, description, canonical, Open Graph, Twitter and JSON-LD) from `content.json`;
- writes `sitemap.xml`, `robots.txt`, `assets/json/version.json` and syncs `manifest.json` with `settings.json`.

Commit and push; GitHub Pages deploys automatically. Returning visitors see an "A new version is available" prompt, and old caches are removed when they accept it.

Other scripts: `npm run icons` rebuilds favicons, PWA icons and the Open Graph image from the AT monogram; `npm run fonts` re-copies the variable fonts; `npm run build` runs everything.

## Local development

Serve the repository root over HTTP (service workers need `http://localhost` or HTTPS), for example via Laragon or:

```bash
python -m http.server 8080
```

Because assets are cached by version, bump the version (or use DevTools → Application → "Update on reload") to see CSS/JS changes once the service worker is active.

---

Developed by [Inixio Technologies](https://inixiotechnologies.com).
