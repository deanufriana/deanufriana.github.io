# Design Direction

## Identity

**Executive Slate Split-Screen Profile** — A simple, calm, and trustworthy two-column profile pairing a tinted 40% sticky identity panel on the left with a 60% scrolling career and project canvas on the right.

## Dials

- **ENERGY: 2 (Balanced)** — Clean, business-ready hierarchy with zero decorative gradients, orbs, or "hacker/terminal" tropes.
- **RHYTHM: 2 (Consistent with contrast)** — Two-tone split between the sticky left profile panel and crisp right reading column.
- **MOTION: 2 (Purposeful)** — Subtle editorial entrance (`animate-editorial-in`, LCP-safe `animate-lcp-in`), desktop hairline draw (`dossier-divider`), CSS scroll-driven progress bar (`#scroll-progress`) and section reveals (`reveal-on-scroll`), scroll-spy indicator, hover border shifts, project filter transitions, circular theme-toggle View Transition, and language-switch blur-morph View Transition. All animations respect `prefers-reduced-motion: reduce`.

## Palette

Defined in `src/styles/global.css` using CSS `light-dark()` tokens:

- **Light (Executive Slate):** `#ffffff` main canvas (`--background`), `#f4f6f9` left panel (`--sidebar`), `#ffffff` card surface (`--card`), `#f1f5f9` subtle surface (`--secondary` / `--muted` / `--accent`), `#0f172a` primary ink (`--foreground`), `#475569` muted ink (`--muted-foreground`), `#e2e8f0` hairline border (`--border`), **`#1d4ed8` Classic Slate Blue** accent (`--brand` / `--ring`, WCAG AA compliant).
- **Dark (Deep Navy):** `#0f172a` main canvas (`--background`), `#162033` left panel (`--sidebar`), `#162033` card surface (`--card`), `#1e293b` subtle surface (`--secondary` / `--muted` / `--accent`), `#f8fafc` primary ink (`--foreground`), `#94a3b8` muted ink (`--muted-foreground`), `#1e293b` hairline border (`--border`), **`#60a5fa` Soft Blue** accent (`--brand` / `--ring`).

## Typography, Print & Surface Discipline

- **Body & UI:** `Inter` (self-hosted via `@fontsource/inter`, weights `400`, `500`, `600`, `700`), no decorative monospace text. Headings use `text-wrap: balance`; paragraphs use `text-wrap: pretty`.
- **Display Accent:** System editorial serif (`Georgia, Cambria, "Times New Roman", serif`) in italic for surname emphasis.
- **Surface Discipline:** `.glass-nav` is the only element using `backdrop-filter: blur(12px)`. Focus states use a high-contrast `2px solid var(--brand)` outline with `4px` offset (`:focus-visible`).
- **Print:** `@media print` formats the page into a clean, ink-friendly resume when printed or saved as PDF (hides chrome like `#scroll-progress` and `.skip-link`, resets animations, and collapses the split-screen layout to single-column).
