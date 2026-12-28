# Personal Portfolio Website

A static personal portfolio website built with **Astro** and **Tailwind CSS**, serving English (`/`) and Indonesian (`/id/`) pages from validated JSON Resume content, with light/dark theme support and print-to-PDF resume styling.

## Tech Stack

- **Framework**: [Astro](https://astro.build/) — Static site generator with i18n routing, hover prefetching, sitemap (`@astrojs/sitemap`), and View Transitions
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) — Utility-first CSS framework (v4 via Vite plugin) with CSS `light-dark()` theme tokens
- **Language**: [TypeScript](https://www.typescriptlang.org/) with schema validation (`src/schemas/resume.ts`)
- **Fonts**: Self-hosted `Inter` (`400`–`700`) via `@fontsource/inter`
- **GitHub Metadata**: Build-time repo stars, forks, language shares, and recent activity via `src/lib/github.ts`
- **OG Image**: Build-time PNG generation with `satori` and `@resvg/resvg-js`
- **Analytics**: Google Analytics 4 offloaded with `@astrojs/partytown`

## Getting Started

### Prerequisites

- Node.js `>=22.12.0`
- npm

### Environment Variables (Optional)

- `GITHUB_TOKEN` — Optional personal access token used at build time by `src/lib/github.ts` to avoid GitHub API rate limits (falls back gracefully if omitted).

### Commands

| Command                | Description                      |
| ---------------------- | -------------------------------- |
| `npm run dev`          | Start development server         |
| `npm run build`        | Build production site to `dist/` |
| `npm run preview`      | Preview production build         |
| `npm run check`        | Run Astro & TypeScript checks    |
| `npm test`             | Run unit tests (`node --test`)   |
| `npm run lint`         | Run ESLint                       |
| `npm run format`       | Format files with Prettier       |
| `npm run format:check` | Check Prettier formatting        |

Pre-commit hooks are managed with `husky` and `lint-staged` (ESLint + Prettier on staged files).

## Customization

- `src/data/resume/en.json` — English resume content
- `src/data/resume/id.json` — Indonesian resume content
- `src/schemas/resume.ts` — Resume data validation schema
- `src/data/contacts.json` — Social/contact links in the sidebar
- `src/i18n/ui.ts` — UI labels for `en` and `id`
- `src/lib/github.ts` — Default GitHub username (`"deanufriana"`) and language colors
- `astro.config.mjs` — `site` URL, i18n routing, sitemap, prefetch, and integrations
- `src/styles/global.css` — Theme tokens, animations, and print styles
- `src/components/icons/` — Inline SVG icon components

## Deployment

Deployed to GitHub Pages via `.github/workflows/deploy.yml`. Pushing changes to `src/data/resume/en.json` on `master` also syncs the JSON Resume Gist via `.github/workflows/resume.yml`.

## About

**Devi Adi Nufriana** — Software Engineer.

- **LinkedIn**: [deanufriana](https://www.linkedin.com/in/deanufriana)
- **Portfolio**: [deanufriana.github.io](https://deanufriana.github.io)
