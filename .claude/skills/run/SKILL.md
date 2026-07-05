---
name: run
description: Launch and verify this Vite/React portfolio site locally — dev server, env setup, and build/preview flow.
---

# Running this project

This is a Vite + React + TypeScript site (see [CLAUDE.md](../../../CLAUDE.md) for architecture).

## First-time setup

If `.env` doesn't exist yet, create it from the example and fill in a real value:

```
cp .env.example .env
```

`VITE_FORMSPREE_ENDPOINT` is required for the contact form to submit; the app otherwise runs fine without it.

## Dev server

```
npm run dev
```

Serves at `http://localhost:8080` with HMR. This is a single-page app (`src/pages/Index.tsx`) — there's no separate backend to start.

## Verifying a change works

Prefer the production build + preview over just eyeballing the dev server, since Vite's dev and build outputs can diverge (e.g. `lovable-tagger` only runs in dev mode):

```
npm run build
npm run preview
```

`preview` serves the built `dist/` at `http://localhost:8080`.

## Tests

```
npm run test
```

Vitest + React Testing Library, jsdom environment. Currently just a smoke test (`src/App.test.tsx`) and a utils test (`src/lib/utils.test.ts`) — don't expect per-section coverage.
