# AGENTS.md — brunopulis/personal-site

## Stack

- **Eleventy v3** (ESM, `"type": "module"`) — static site generator
- **Custom CSS** (plain CSS, no framework) — sources in `src/assets/css/`, bundled into one hashed stylesheet by Eleventy via `src/_config/plugins/css-bundle.js` and included in `src/_includes/partials/head.njk`; cascade layers and layer grouping in the single manifest `src/_includes/partials/styles.njk` (individual CSS files carry no `@layer` wrapper); tokens in `tokens.css.njk`
- **Nunjucks** (.njk) templates
- **Vitest** for unit tests; **Cypress + cypress-axe** for e2e and a11y smoke tests
- **Pagefind** for static search (runs after Eleventy on `_site/`)
- **Vercel** deployment — build command `npm run build`, output `_site/`
- **Sem CMS** — conteúdo é editado diretamente em Markdown/frontmatter (o TinaCMS foi removido)

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Eleventy dev server (port 8080) via `run-p dev:*` |
| `npm run build` | Full production build: `clean → eleventy (ELEVENTY_ENV=production) → pagefind search index` |
| `npm test` | `vitest run` (tests in `tests/unit/**/*.test.js`) |
| `npm run test:changed` | roda só os testes exigidos pelos arquivos alterados (staging) — é o que o pre-commit chama |
| `npm run verify` | suíte completa (unit + e2e), ignorando o diff — usar antes de abrir PR |
| `npm run test:watch` | `vitest` (watch mode) |
| `npm run test:coverage` | `vitest run --coverage` (covers `src/_config/**`) |
| `npm run test:e2e:headless` | `cypress run` against an already-running dev server |
| `npm run test:e2e:ci` | starts `eleventy --serve --port=8080` and runs Cypress (`scripts/test-e2e-ci.js`) |

## Architecture

- **`src/_config/`** — Eleventy config: collections, filters (modular), plugins, shortcodes
- **`src/_data/`** — global data (main config: `site.js`)
- **`src/_layouts/`** — layout templates (`.njk`)
- **`src/content/`** — all content by type: `posts/`, `books/`, `watching/movies/`, `watching/shows/`, `notes/`, `poetry/`, `likes/`
- **`src/pages/`** — site pages (about, contact, blog, etc.)
- **`scripts/`** — build helpers e scripts de manutenção (cadastro de livros/filmes, sincronização de pôsteres, setup de assets, test gate)
- **`tests/`** — Vitest unit tests (`tests/unit`) + Cypress e2e specs (`tests/e2e`)

## Quirks & Gotchas

- **No ESLint** — only Prettier for formatting. Prettier config at `.prettierrc` (110 print width, single quotes, no trailing commas). Prettier **ignores** `.md` and `.njk` files (see `.prettierignore`).
- **Testes são filtrados por caminho** (`scripts/lib/test-gate.js`, um módulo puro; o runner é `scripts/test-changed.js`). O `.husky/pre-commit` roda `lint-staged` + os testes unitários **relacionados** aos arquivos em staging; o `.husky/pre-push` roda a mesma coisa mais o Cypress, comparando com `@{upstream}...HEAD`. Commit só de conteúdo (`src/content/`, `src/drafts/`, assets estáticos) não executa teste nenhum. Fontes sem relação estática com os testes (`src/_data/`, `.eleventy.js`, `package.json`, `*.husky*`) caem na suíte inteira. Caminho desconhecido → conservador, roda tudo. Escape hatches: `SKIP_TESTS=1`, `SKIP_E2E=1`, `FORCE_TESTS=1`, `HUSKY=0`, `git commit --no-verify`. O e2e sobe o Eleventy na porta 8080 — não deixe `npm run dev` rodando durante o push.
- **CSS is plain CSS, not Tailwind** — do not look for `tailwind.config.js` (it does not exist). Tokens are in `src/assets/css/tokens.css.njk` (from `src/_data/site.js`, light/dark via `light-dark()`). Sources are pulled into one hashed bundle with `{% css %}`/`getBundleFileUrl`; `src/assets/css/` is in `.eleventyignore` and is not passthrough-copied. Production build minifies with `lightningcss` (do not use html-minifier-terser for CSS: it drops nesting). Never introduce Tailwind or utility classes.
- **Build is sequential**: `clean → build:11ty → build:search`. Stats are computed at build time by the `src/_data/siteStats.js` data file — no separate pre-build step needed. `cross-env ELEVENTY_ENV=production` is set for production builds.
- **OG images**: `src/og-images.njk` renders a 1200×630 SVG per post; SVG→JPEG conversion only runs during dev serve (`ELEVENTY_RUN_MODE === 'serve'`) and writes to `src/assets/og-images/` (committed). Run `npm run og:regenerate` (cleans and starts dev serve; stop with Ctrl+C once images are written) or `npm run clean:og` followed by `npm run dev`.
- **Image transform plugin** auto-converts images to avif/webp/jpeg at 650/960/1400px widths (30-day cache).
- **`.env` file** is loaded by dotenv in `.eleventy.js`. Used by asset-fetch scripts (profile image, OG default, etc.) — set `SKIP_FETCH_ASSETS=1` to bypass in CI/offline.
- **Content is in Portuguese** — `site.js`, pages, and error messages are in pt-BR.
- **No GitHub Actions workflows** currently configured (only Dependabot for npm updates).

## Design

- Brand source of truth: `docs/design.md` (brand guide — essence, palette, typography, voice). The site implements it with the **"a prova tipográfica"** art direction: brand palette (paper `#d9d9d9`, preto `#171e1e`, accent vinho `#610404` / coral `#ff8f7e` on dark), red marks only structural (section dashes, focus underline).
- Before touching any UI/visual, load the project skill **`design`** (`.opencode/skill/design/SKILL.md`).
- Type system: **system stacks only — no webfonts, no `@font-face`**. Sans (`--font-base` / `--font-display`, both `system-ui` first) for body, headings, UI and data; serif (`--font-accent`, Georgia first) for **only** blockquotes; mono (`--font-mono`) for **only** `code` / `pre` / `kbd`. Tokens live in `src/assets/css/tokens.css.njk`.

## Testing Notes

- Unit tests cover `src/_config/` filters and utils — not layouts, pages, or content.
- E2E specs in `tests/e2e/*.cy.js` (pages, home, blog, navigation, contact) run against the dev server on port 8080 and include cypress-axe a11y checks.
- Snapshot tests are not used.
