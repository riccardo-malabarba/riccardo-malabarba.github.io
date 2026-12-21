# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

Personal site of Riccardo Malabarba, deployed to `https://riccardo-malabarba.github.io` (GitHub Pages, `gh-pages` branch).
Purpose: position him as an AI adoption expert (advisory, training, talks), with a decade of industrial and energy experience as the differentiator, and bring in advisory, training, speaking and workshop requests. Four use cases, numbered 1–4, with data ("the fuel of AI") woven through all of them rather than a section of its own: sales teams, bids and tenders (sales ↔ engineering), operations, systems & data across ERP/CRM and departments, and training, since people and processes are the bottleneck of AI adoption. It is deliberately **not** a CV: keep personal detail minimal (no email address, phone or full job history on the page; a test enforces no `mailto:`/gmail).

## Stack and architecture

Vite + vanilla TypeScript, no UI framework. Rebuilt from scratch in Dec 2026 (the old React/shadcn/Lovable site is in git history).

- `index.html` (English, `/`), `it/index.html` (Italian, `/it/`) and `es/index.html` (Spanish, `/es/`): all page content as static, semantic HTML, one commented block per section (hero, §01 Approach … §09 Contact). Both are Vite build inputs and share every script, style and image. **Any content change goes in all three files**; tests check they keep the same ids, form fields, use cases, talks, figures, images and language script.
- Language: the same inline script in each `<head>` (only `var here` differs) sends first-time visitors to `/` whose browser's main language is Italian or Spanish to `/it/` or `/es/`; the EN/IT/ES switch (`src/ui/lang-switch.ts`) stores an explicit choice in `localStorage.lang`, which wins. Strings written by scripts (hero labels and states, form messages) are in tables picked via `src/i18n.ts`.
- `src/main.ts`: entry; imports fonts and CSS, wires the modules below.
- `src/hero/graph-data.ts`: the hero graph as plain data (no three.js): six teams, three systems (CRM, ERP, PLM) with their start positions above the wheel, 12 links in connection order, `arrivalAt`/`nodeAt` (systems coming down into place), `edgeOnAt` and `literacyAt`. Teams link only through systems; a test enforces it.
- `src/hero/index.ts`: scroll progress → `--p` CSS variable, HUD readouts (state, AI-literate %, links), HTML node labels; lazy-imports three.js.
- `src/hero/org-graph.ts`: the WebGL "org graph" (custom shaders): teams are clouds of people, systems are dotted wireframe cubes. Node positions are a uniform array updated every frame, so links follow moving systems. As the hero scrolls, the systems come down from a row above the teams into the wheel, then links turn from bouncing grey packets into orange flows and people turn orange as they become AI-literate. The camera is fixed for the whole scroll, so the wheel of teams never moves on screen; framing adapts only to the screen: on wide screens `fit` searches for the largest scale and position at which the whole graph (systems row, wheel rim, real label sizes) stays clear of every line of hero text and every HUD readout, as measured by `layout()` in `src/hero/index.ts`; on portrait it sits above the headline. Respects `prefers-reduced-motion` (still frame) and pauses offscreen.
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
- Keep the talks list newest first, in every language; the test suite checks it.
- Italian and Spanish run longer: the hero title has its own `:lang(it)`/`:lang(es)` size so it clears the graph.
- The CAIO Award is a CSS-drawn plaque (`.award__plaque`), not a photo.
