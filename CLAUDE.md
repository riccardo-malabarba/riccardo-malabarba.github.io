# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

Personal site of Riccardo Malabarba, deployed to `https://riccardo-malabarba.github.io` (GitHub Pages, `gh-pages` branch).
Purpose: position him as an AI adoption expert (advisory, training, talks), with a decade of industrial and energy experience as the differentiator, and bring in advisory, training, speaking and workshop requests. Showcased use cases: sales teams, bids and tenders (sales ↔ engineering), operations across ERP/CRM and departments, and training, since people and processes are the bottleneck of AI adoption. It is deliberately **not** a CV: keep personal detail minimal (no email address, phone or full job history on the page; a test enforces no `mailto:`/gmail).

## Stack and architecture

Vite + vanilla TypeScript, no UI framework. Rebuilt from scratch in Dec 2026 (the old React/shadcn/Lovable site is in git history).

- `index.html`: all page content as static, semantic HTML, one commented block per section (hero, §01 Approach … §09 Contact).
- `src/main.ts`: entry; imports fonts and CSS, wires the modules below.
- `src/hero/index.ts`: scroll progress → `--p` CSS variable, HUD readouts, HTML node labels; lazy-imports three.js. It duplicates `NODES`, `EDGE_COUNT` and `edgeOnAt` from `org-graph.ts` to avoid loading three.js eagerly; a test fails if they drift.
- `src/hero/org-graph.ts`: the WebGL "org graph" (custom shaders): six functions (Sales, Engineering, Operations, ERP, CRM, People) whose 10 handoffs turn from bouncing grey packets into orange flows as the hero scrolls. Camera framing adapts to aspect ratio (graph on the right on wide screens, fitted above the headline on portrait). Respects `prefers-reduced-motion` (still frame) and pauses offscreen.
- `src/ui/`: header (tone over dark sections, active link, popover menu on narrow screens), effects (word split, counters, topic links), contact form (Formspree).
- `src/styles/main.css`: design tokens at the top. Palette: paper `#edeae4`, ink `#121212`, night `#0d0e0e`, signal orange `#ff5b1a`. Fonts: Archivo variable (uses the `font-stretch` width axis) + IBM Plex Mono.
- Scroll-driven animations are progressive enhancement inside `@supports ((animation-timeline: view()) and (animation-range: entry))` plus `prefers-reduced-motion: no-preference`; there is no JS fallback by design.
- Images: originals in `assets-src/`, optimized AVIF/WebP in `public/images/` via `npm run images` (`scripts/build-images.mjs`).

## Commands

- `npm run dev`: dev server at `http://localhost:8080`
- `npm run build`: `tsc --noEmit` + production build to `dist/`
- `npm run preview`: serve `dist/`
- `npm run lint`, `npm test` (Vitest + jsdom, `tests/site.test.ts`)
- `npm run deploy`: build and push `dist/` to `gh-pages` (CI does this on push to `main`)

Use npm (CI runs `npm ci` on Node 22).

## Environment variables

`VITE_FORMSPREE_ENDPOINT`: Formspree form id or full URL; in CI it comes from the repository secret of the same name.

## Gotchas

- Don't put a `transform`/`rotate`/`scale` on an element that contains a stretched-link `::after`: a transform makes it the containing block and breaks the hit area. Talk rows are whole-row `<a class="talk__row">` links for this reason.
- Keep the talks list newest first; the test suite checks it.
