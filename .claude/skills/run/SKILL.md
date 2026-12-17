---
name: run
description: Launch and verify this Vite + TypeScript personal site locally — dev server, env setup, and build/preview flow.
---

# Running this project

Vite + vanilla TypeScript + three.js (see [CLAUDE.md](../../../CLAUDE.md) for architecture).

## First-time setup

```
npm install
cp .env.example .env
```

`VITE_FORMSPREE_ENDPOINT` is only needed for the contact form to submit; the site runs fine without it (the form then shows a "not connected yet" message).

## Dev server

```
npm run dev
```

Serves at `http://localhost:8080` with HMR. All content is in `index.html`; there is no backend.

## Verifying a change works

Prefer the production build + preview, since it is what GitHub Pages serves:

```
npm run build
npm run preview
```

Check in a browser: the hero WebGL org graph renders and its handoffs connect as you scroll through the hero (HUD goes from Siloed, 0% AI-literate, 0/12 to Connected, 100%, 12/12), the header switches tone over dark sections, and talk rows fill with ink on hover.

## Tests

```
npm run lint
npm test
```

`tests/site.test.ts` parses `index.html` and checks SEO tags, JSON-LD, link safety, in-page anchors, image files and dimensions, form labels and the talk order.
