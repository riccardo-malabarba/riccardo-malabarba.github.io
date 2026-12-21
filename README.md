# riccardo-malabarba.github.io

Personal site of Riccardo Malabarba — AI adoption for industrial & energy companies: advisory, training, talks and workshops.
Live at <https://riccardo-malabarba.github.io>.

## Stack

- **Vite + vanilla TypeScript**: no framework. The page content is static HTML: `index.html` (English), `it/index.html` (Italian) and `es/index.html` (Spanish), good for SEO and first paint. First-time visitors with an Italian or Spanish browser land on `/it/` or `/es/`; the EN/IT/ES switch remembers an explicit choice.
- **three.js**: the hero's WebGL "org graph" (six company functions whose handoffs connect as you scroll), loaded lazily after the headline renders.
- **Plain CSS** (`src/styles/main.css`): native nesting, scroll-driven animations (progressive enhancement), `:user-invalid` form states.
- Self-hosted fonts via Fontsource: Archivo (variable, width axis) and IBM Plex Mono.

## Develop

```bash
npm install
cp .env.example .env   # set VITE_FORMSPREE_ENDPOINT for the contact form
npm run dev            # http://localhost:8080
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve `dist/` at <http://localhost:8080> |
| `npm run lint` | ESLint |
| `npm test` | Vitest: checks on all three pages (SEO tags, hreflang, links, images, form labels, talk order) and that the languages stay in sync |
| `npm run images` | Rebuild `public/images/*.avif|webp` from the originals in `assets-src/` |

## Editing content

Everything visible is in `index.html`, `it/index.html` and `es/index.html`, one commented block per section (`§01 Approach` … `§09 Contact`). Edit all three: the tests fail if they drift apart (ids, form fields, talks, figures, images).

- **New talk or panel**: copy a `<li class="talk">` in the `§04` list and keep the list newest first (a test checks the order).
- **New photo**: put the original in `assets-src/`, add a job to `scripts/build-images.mjs`, run `npm run images`.
- **Hero graph**: teams, systems, links and their timing live in `src/hero/graph-data.ts` (shared by the HUD and the WebGL scene in `src/hero/org-graph.ts`). Teams must connect only through systems; a test checks it.

## Deploy

Every push to `main` runs lint → test → build in GitHub Actions, then publishes `dist/` to the `gh-pages` branch.
The contact form endpoint comes from the `VITE_FORMSPREE_ENDPOINT` repository secret.
