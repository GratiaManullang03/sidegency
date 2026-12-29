# SideGency

Landing page and company profile for SideGency, a two-person studio from Indonesia: Side A builds
software, Side B grows brands. The site is a neo-brutalist cassette tape. Visitors drag a seam
between the two sides, scroll through services, process, work, team and FAQ, and send a contact
form.

The same site also comes in a second look: a **medieval** page (animated websites, web apps, AI
assistants, selling in Indonesia) with a 3D walk to a castle. Every page has a button that
switches to the other style.

Visitors see **one address, `/`, for both styles**. New visitors get the cassette; after that the
site remembers the style they picked, also on the error pages. `/?style=medieval` opens a style
directly, for example from an ad.

| Style    | Landing page               | Error pages                      |
| -------- | -------------------------- | -------------------------------- |
| Cassette | `src/views/cassette.astro` | `src/views/cassette-error.astro` |
| Medieval | `src/views/medieval.astro` | `src/views/medieval-error.astro` |

To show new visitors the medieval style first, change `DEFAULT_STYLE` in `src/data/styles.ts` to
`'medieval'`.

The build still writes one file per style (`/index.html` and `/medieval/index.html`). A short script
at the top of every page (`src/components/head/StyleMemory.astro`) opens the right file and keeps
`/` in the address bar, so the site stays static and works on any host.

It is a static [Astro](https://astro.build) site. The cassette style is a faithful port of the original hand-written
HTML/CSS/JS site that now lives in [`archive/legacy/`](archive/README.md). Same look, same
behaviour, plus a full responsive pass (320–2560 px), progressive enhancement, accessibility and
SEO.

## Stack

| Part          | Choice                                                                                 |
| ------------- | -------------------------------------------------------------------------------------- |
| Framework     | Astro 7, `output: 'static'`, no UI framework (components are `.astro`)                 |
| Language      | TypeScript, `astro/tsconfigs/strictest` (TypeScript pinned to `~6.0`)                  |
| Styling       | CSS custom properties + Tailwind CSS 4 via `@tailwindcss/vite` (brand tokens only)     |
| Motion        | GSAP 3 (ScrollTrigger, Draggable) and Lenis smooth scroll, both from npm               |
| Fonts         | Self-hosted with Fontsource: Archivo variable (`wdth` + `wght`), Space Mono 400/700    |
| 3D (medieval) | WebGL2 without a library: one engine in `src/scripts/medieval/gl/`                     |
| SEO           | `@astrojs/sitemap`, meta + JSON-LD in `Seo.astro`, generated `robots.txt` and `og.png` |
| Tests         | Vitest (unit, happy-dom where needed), Playwright on Chromium (e2e, responsive, no-JS) |
| Quality gates | `astro check`, ESLint flat config (0 warnings), Prettier (Astro + Tailwind plugins)    |
| Tooling       | Node 24 LTS, pnpm 9.15.9                                                               |

TypeScript stays on 6.0 because `@astrojs/check` and `typescript-eslint` do not support
TypeScript 7 yet.

## Requirements

- **Node 24 LTS** (`.nvmrc` is `24`, `engines.node` is `>=24`; Astro 7.5 needs at least 22.23.4,
  and 22 is already in maintenance).
- **pnpm 9.15.9** (pinned in `packageManager`; `corepack enable` picks it up).
- **Python 3**, only for `pnpm legacy`.

## Setup

```bash
nvm use                                # Node 24
corepack enable                        # pnpm 9.15.9 from packageManager
pnpm install --frozen-lockfile
pnpm exec playwright install chromium  # once, for test:e2e and tools/og-image.ts
cp .env.example .env                   # optional, see Environment
```

## Commands

| Command             | What it does                                                                    |
| ------------------- | ------------------------------------------------------------------------------- |
| `pnpm dev`          | Dev server at <http://localhost:4321>                                           |
| `pnpm build`        | Static build into `dist/`                                                       |
| `pnpm preview`      | Serves `dist/` at <http://localhost:4321> (run `build` first)                   |
| `pnpm check`        | `astro check`: types and templates                                              |
| `pnpm lint`         | ESLint, fails on any warning                                                    |
| `pnpm format`       | Prettier, writes changes                                                        |
| `pnpm format:check` | Prettier, check only                                                            |
| `pnpm test`         | Vitest unit tests (`src/**/*.test.ts`)                                          |
| `pnpm test:e2e`     | Playwright: builds, starts `preview` and runs `e2e/` on Chromium                |
| `pnpm legacy`       | Serves the archived original site at <http://localhost:4322> to compare against |

Run the full gate before every commit:

```bash
pnpm check && pnpm lint && pnpm format:check && pnpm test && pnpm build
```

Notes:

- `pnpm test:e2e` serves on port 4321 by default. Set `E2E_PORT` to use another port, e.g. when
  several checkouts run e2e at once: `E2E_PORT=4500 pnpm test:e2e`. Outside CI it reuses a server
  already listening on that port, so stop stale servers first.
- Astro 7 moves `astro dev` and `astro preview` to the background when it detects it is running
  under an AI coding agent. Add `--ignore-lock` to keep them in the foreground
  (`pnpm dev --ignore-lock`); the Playwright config already does this for `preview`.
- E2E runs with `reducedMotion: 'reduce'` so animations do not make it flaky. Full-page
  screenshots of every viewport land in `test-results/screens/`.

### Share image

`public/og.png` (1200×630, used for `og:image` and `twitter:image`) is generated, not drawn by
hand. Re-run it after changing the brand copy or palette, then commit the PNG:

```bash
node tools/og-image.ts                   # Node 24 runs the TypeScript directly
node tools/og-image.ts --html og.html    # also writes the HTML template
```

## Environment

| Variable               | Required | Meaning                                                                      |
| ---------------------- | -------- | ---------------------------------------------------------------------------- |
| `PUBLIC_FORM_ENDPOINT` | No       | Form backend URL (Formspree, Web3Forms, …). Empty: the form opens `mailto:`. |

Only the cassette form uses it; the medieval letter opens the visitor's email app or WhatsApp.

It is declared in `astro.config.mjs` with `astro:env` and validated at build time (it must be a
URL when set). It is public and ends up in the client bundle, so never put a secret in it. The
site URL is not an env var: it is `SITE.url` in `src/data/site.ts`, which `astro.config.mjs`
uses as `site`.

## Deploy

The build is plain static files, so any static host works.

| Setting          | Value                  |
| ---------------- | ---------------------- |
| Build command    | `pnpm build`           |
| Output directory | `dist`                 |
| Node version     | 24                     |
| Env (optional)   | `PUBLIC_FORM_ENDPOINT` |

- **Vercel** (default): import the repo; the Astro preset already uses these settings.
  `dist/404.html` is served for unknown paths automatically.
- **Netlify** and **Cloudflare Pages**: set the build command and output directory above. Both
  also serve `404.html` for unknown paths.

### Error pages

Both styles have pages for 403, 404, 500 and 503. Hosts serve `404.html` for unknown addresses by
themselves. A static host rarely sends the other three; where it can, point its settings at
`/403/index.html`, `/500.html` and `/503/index.html`. The visitor's style follows by itself.

Before the first real deploy, set the production domain in `SITE.url` (`src/data/site.ts`). It is
still the placeholder `https://sidegency.example`, and canonical URLs, the sitemap, Open Graph and
`robots.txt` are built from it.

## Project structure

```text
archive/legacy/      original static site, read-only; the visual and behaviour reference
docs/                CODE_PRINCIPLES.md (coding standard), PLAN.md (migration history)
public/              copied as-is: favicon.svg, og.png
src/
├── views/           landing page and error page of each style
├── pages/           robots.txt.ts
├── layouts/         Base.astro (cassette) and Medieval.astro: <html>, <head>, fonts
├── assets/          logo; pictures and fonts of the medieval style
├── components/
│   ├── head/        StyleMemory: one address for both styles; Seo: title, description, Open Graph, structured data (both styles)
│   ├── shell/       Nav, MobileMenu, Preloader, Cursor, TapeCounter, ScrollProgress, Footer
│   ├── sections/    Hero, Tapes, Manifesto, TracksA, Flip, TracksB, Mixtapes, Process, Work,
│   │                Team, Faq, Contact (+ TrackCard)
│   ├── ui/          Button, Box, Tag, SectionHeading, Sticker, Reel, Stamp
│   ├── svg/         SocialIcon, StyleIcon
│   └── medieval/    one component per section of the medieval page
├── data/            all visible copy and brand data, typed `as const` modules
│   ├── styles.ts    the two styles, their paths and which one opens first
│   └── medieval/    copy in English and Indonesian, tapestry, map, chat script
├── lib/             pure functions without DOM: palette, breakpoints, format, contact, math, …
├── scripts/
│   ├── main.ts      cassette entry: creates the motion context, runs every init*() in page order
│   ├── error-page.ts error pages: cursor and spotlight, no GSAP
│   ├── core/        motion context (GSAP + Lenis), presets, split text, DOM helpers
│   ├── sections/    one module per section or shell part
│   └── medieval/    main.ts (entry), core/, sections/, gl/ (engine, shaders, one file per scene)
└── styles/          tokens.css, global.css, components.css; medieval/: one file per section
e2e/                 Playwright: smoke, responsive matrix, accessibility, no-JS, SEO
tools/og-image.ts    generates public/og.png
```

## Contributing

Read [`docs/CODE_PRINCIPLES.md`](docs/CODE_PRINCIPLES.md) (the coding standard) and
[`CLAUDE.md`](CLAUDE.md) (project decisions and rules for agents) first. Both are in Indonesian;
code, comments and site copy are in English. [`docs/PLAN.md`](docs/PLAN.md) records how the migration from
the legacy site was split up and built.

Key rules: the ten-colour palette and the neo-brutalist style of the cassette pages are locked (the
medieval page has its own rules in `CLAUDE.md`), all copy lives in
`src/data/`, everything must work from 320 px to 2560 px without sideways scroll, and content stays
readable without JavaScript. Commits follow Conventional Commits.
