# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm install          # Install dependencies (requires Node.js 24 and pnpm 11)
pnpm dev              # Dev server at http://localhost:4321
pnpm build            # Production build to dist/
pnpm postbuild        # Pagefind search index (run after build)
pnpm preview          # Preview production build locally
pnpm check            # Astro types, Biome checks, and OG font coverage
pnpm test             # Node unit tests
pnpm lint             # Check formatting and lint rules
pnpm lint:fix         # Apply Biome fixes
pnpm format           # Format supported source/config files with Biome
pnpm assets:generate  # Regenerate PWA icons and the default social card
pnpm assets:og-font   # Regenerate the Chinese OG font subset from content titles
```

## Architecture

This is a static blog built on **Astro 7** and the **astro-theme-cactus** design (minimal blog with dark/light toggle). Custom domain: `xid.pp.ua`. Deployed to GitHub Pages via `withastro/action@v3`. The repository CI runs types, Biome checks, unit tests, a production build, and generated-link checks.

### Content Collections (`src/content.config.ts`)

Three collections, all using glob loader:

| Collection | Path | Key frontmatter |
|---|---|---|
| **post** | `src/content/post/**/*.{md,mdx}` | `title` (≤60c), `description` (required), `publishDate`, `tags[]`, `draft`, `coverImage`, `pinned` |
| **note** | `src/content/note/**/*.{md,mdx}` | `title`, `publishDate` (ISO 8601), `description` (optional) |
| **tag** | `src/content/tag/**/*.{md,mdx}` | `title` (optional), `description` (optional) — overrides auto-generated tag pages |

Tags are auto-lowercased and deduplicated. `draft: true` posts are excluded from production builds.

### Page Layouts

- **`src/layouts/Base.astro`** — Root HTML shell: `<head>` via `BaseHead.astro`, `ThemeProvider` (dark/light init), header, footer, skip-link. Sets `max-w-3xl`, font-mono, global CSS variables.
- **`src/layouts/BlogPost.astro`** — Wraps `Base.astro`; renders Masthead (date/tags/reading-time), TOC (desktop sticky), post body, Webmentions (if configured). Reading time comes from `remarkReadingTime` plugin via `remarkPluginFrontmatter`.

### Key Config Files

- **`src/site.config.ts`** — Exports `siteConfig` (url, title, author, lang/ogLocale, date options), `menuLinks` (nav items), `expressiveCodeOptions` (dracula + github-light themes).
- **`astro.config.ts`** — Integrations: Expressive Code, sitemap and MDX. Markdown uses the Astro 7 `unified()` processor. A custom `rawFonts` Vite plugin inlines `.ttf`/`.woff`/`.woff2` assets for server-side OG rendering.
- **`src/components/Icon.astro`** — Local SVG icon set used instead of `astro-icon`.
- **`src/pages/robots.txt.ts`** and **`src/pages/manifest.webmanifest.ts`** — Generated without external integrations.
- **`tailwind.config.ts`** — `@tailwindcss/typography` plugin with prose overrides for code, blockquote, tables, admonitions, github-cards.

### Custom Remark/Rehype Plugins (`src/plugins/`)

Order matters — they run sequentially in `astro.config.ts`:

**Remark (MDAST → MDAST):**
1. `remark-reading-time` — adds `readingTime` to frontmatter
2. `remark-directive` — parses `:::` directive syntax
3. `remark-github-card` — `::github{repo="owner/repo"}` → GitHub repo card
4. `remark-admonitions` — `:::note/tip/important/caution/warning` callouts
5. `remark-gemoji` — `:shortcode:` emoji via `gemoji`/`emoji-regex`
6. `remark-unknown-directives` — unhandled `:::` back to markdown text
7. `remark-math` — LaTeX math parsing

**Rehype (HAST → HAST):**
1. `rehype-heading-ids` + `rehype-autolink-headings` — heading anchors
2. `rehype-title-figure` — images with `title` attr → `<figure>` with `<figcaption>`
3. `rehype-external-links` — `target="_blank" rel="noreferrer noopener"`
4. `rehype-unwrap-images` — unwrap lone images from paragraphs
5. `rehype-pixelated` — images with `#pixelated` alt → `data-pixelated` attr (CSS: `image-rendering: pixelated`)
6. `rehype-katex` — render LaTeX to HTML

### Search (Pagefind)

`Search.astro` uses `@pagefind/component-ui`. The index is built by the `postbuild` lifecycle script after `pnpm build`. Only pages with a `data-pagefind-body` attribute are indexed; listing previews must omit that attribute entirely. Search only works in production builds.

### OG Images

Generated at build time via Satori in `src/pages/og-image/[...slug].png.ts`. The template is in `_ogMarkup.ts`, and a generated Noto Sans SC subset supplies Chinese glyphs. Run `pnpm assets:og-font` after introducing a title with unseen characters; `pnpm check` verifies coverage. Posts can override with the `ogImage` frontmatter field.

### Webmentions

Webmentions are fetched at build time when `WEBMENTION_API_KEY` is configured. `.cache/webmentions.json` stores an incremental cache and is restored by GitHub Actions. Missing credentials or API failures cause a safe fallback to cached data.

### Theme System

Dark/light toggle via `ThemeProvider.astro` (inline script sets `data-theme` on `<html>`). CSS variables defined in `src/styles/global.css` with `[data-theme='dark']` / `[data-theme='light']` selectors. Expressive Code themes: dracula (dark), github-light (light).

### Deployment (`.github/workflows/deploy.yml`)

Triggered on push to `main`. Uses Node 24, restores the Webmention cache, then runs `withastro/action@v3` → `actions/deploy-pages@v4`. `public/CNAME` sets the custom domain. Pull requests run the separate CI workflow.
