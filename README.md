# Personal Portfolio Website

A static personal portfolio website built with **Astro** and **Tailwind CSS**, serving English (`/`) and Indonesian (`/id/`) pages from JSON Resume content.

## Tech Stack

- **Framework**: [Astro](https://astro.build/) — Static site generator with i18n routing and View Transitions
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) — Utility-first CSS framework (v4 via Vite plugin)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Fonts**: Self-hosted `Inter` via `@fontsource/inter`
- **OG Image**: Build-time PNG generation with `satori` and `@resvg/resvg-js`
- **Analytics**: Google Analytics 4 offloaded with `@astrojs/partytown`

## Getting Started

### Prerequisites

- Node.js `>=22.12.0`
- npm

### Commands

| Command                | Description                      |
| ---------------------- | -------------------------------- |
| `npm run dev`          | Start development server         |
| `npm run build`        | Build production site to `dist/` |
| `npm run preview`      | Preview production build         |
| `npm run check`        | Run Astro & TypeScript checks    |
| `npm test`             | Run unit tests (`node --test`)   |
| `npm run lint`         | Run ESLint                       |
| `npm run format:check` | Check Prettier formatting        |

## Customization

- `src/data/resume/en.json` — English resume content
- `src/data/resume/id.json` — Indonesian resume content
- `src/data/contacts.json` — Social/contact links in the sidebar
- `src/i18n/ui.ts` — UI labels for `en` and `id`
- `src/styles/global.css` — Theme tokens and custom styles
- `src/components/icons/` — Inline SVG icon components

## Deployment

Deployed to GitHub Pages via `.github/workflows/deploy.yml`. Pushing changes to `src/data/resume/en.json` on `master` also syncs the JSON Resume Gist via `.github/workflows/resume.yml`.

## About

**Devi Adi Nufriana** — Software Engineer.

- **LinkedIn**: [deanufriana](https://www.linkedin.com/in/deanufriana)
- **Portfolio**: [deanufriana.github.io](https://deanufriana.github.io)
