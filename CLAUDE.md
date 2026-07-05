# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

Personal portfolio site for Riccardo Malabarba, deployed to `https://riccardo-malabarba.github.io`. Single-page app built with Vite + React + TypeScript + Tailwind CSS + shadcn/ui (Radix UI primitives). Originally scaffolded by Lovable — `lovable-tagger` is wired into `vite.config.ts` (dev-mode only) for its component tagging.

## Commands

- `npm run dev` — start dev server at `http://localhost:8080`
- `npm run build` / `npm run build:dev` — production / development build to `dist/`
- `npm run preview` — serve the built `dist/` locally
- `npm run lint` — ESLint
- `npm run test` / `test:watch` / `test:ui` — Vitest (jsdom + React Testing Library)
- `npm run deploy` — build then push `dist/` to the `gh-pages` branch (also runs automatically in CI on push to `main`)

Use npm — it's the only package manager documented and used in CI (`npm ci` in `.github/workflows/main.yml`).

## Architecture

- `src/pages/Index.tsx` composes the whole page from section components in `src/components/`, in order: `Navigation`, `HeroSection`, `HighlightsSection`, `AboutSection`, `ProjectsSection`, `ExperienceSection`, `EducationSection`, `AwardsSection`, `ContactSection`, `Footer`. To add or reorder a section, edit this file.
- `src/components/ui/` holds shadcn/ui primitives generated via `components.json` — treat as library code; prefer regenerating/adding primitives through shadcn conventions rather than hand-editing them.
- `src/hooks/`, `src/lib/` — shared hooks and utilities (`cn()` class helper, etc.).
- `@/` path alias resolves to `src/`.

## Environment variables

Copy `.env.example` to `.env` before running locally.
- `VITE_FORMSPREE_ENDPOINT` (required) — contact form submission endpoint.
- `VITE_GA_TRACKING_ID` (optional) — analytics.

In CI/production, `VITE_FORMSPREE_ENDPOINT` comes from the `VITE_FORMSPREE_ENDPOINT` GitHub Actions secret.

## Deployment

`.github/workflows/main.yml` runs on every push/PR to `main`: install → lint → test → build. On push to `main` only, it additionally builds with the production secret injected and deploys via `npm run deploy` (the `gh-pages` package pushing `dist/` to the `gh-pages` branch).
