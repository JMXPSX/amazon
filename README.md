# John Michael Go — Portfolio Site

Personal portfolio and résumé site for John Michael Go, Senior Full Stack Software Engineer.

**Live:** https://toha-jmxpsx.netlify.app/

Built with [Hugo](https://gohugo.io/) using a vendored copy of the
[Toha](https://github.com/hugo-toha/toha) theme, deployed on Netlify.

---

## Prerequisites

Hugo **extended** — the theme compiles SCSS, so the standard build will not work.

```powershell
winget install Hugo.Hugo.Extended
```

Verify the version string contains `+extended`:

```powershell
hugo version
```

## Running locally

```powershell
hugo server -t toha -D --disableFastRender
```

The site is served at http://localhost:1313/. The dev server overrides `baseURL`
automatically, so the production URL in `config.yaml` does not interfere.

> **`-t toha` is required.** `config.yaml` deliberately has no `theme:` key —
> Netlify supplies it through the `HUGO_THEME` environment variable in
> `netlify.toml`. Add `theme: toha` to `config.yaml` if you would rather not
> pass the flag every time; it works both locally and on Netlify.

To check that the site builds without writing anything to disk:

```powershell
hugo --renderToMemory -t toha -D
```

## Content structure

All page content lives in YAML under `data/en/` — there is no `content/`
directory, because every section is data-driven.

| File | Drives |
| --- | --- |
| `data/en/author.yaml` | Name, greeting, contact info, rotating summary lines on the hero |
| `data/en/site.yaml` | Copyright line and meta description |
| `data/en/sections/about.yaml` | Designation, employer, bio, social links |
| `data/en/sections/skills.yaml` | Skill groups |
| `data/en/sections/experiences.yaml` | Employment history and client engagements |
| `data/en/sections/projects.yaml` | Projects section settings, plus the fallback project list (the cards normally come from Google Sheets, see below) |
| `data/en/sections/education.yaml` | Degrees |
| `data/en/sections/certifications.yaml` | Certifications and training |
| `data/en/sections/achievements.yaml` | Achievements (currently disabled) |
| `data/en/sections/recent-posts.yaml` | Blog feed (currently disabled) |

Images and the favicon are configured in `config.yaml` under `params`
(`background`, `logo.favicon`) and in `author.yaml` (`image`). All three resolve
from `assets/`, **not** `static/` — they go through Hugo's asset pipeline. Keep
them in the project's own `assets/images/`; anything placed under
`themes/toha/assets/` would be lost if the theme were re-pulled.

Each section file carries a `section:` block controlling `enable`, `weight`
(display order) and `showOnNavbar`. The theme sorts sections by `weight` and
renders each through the partial named in `section.template`, falling back to
`sections/<id>.html`.

Current order: About (1) · Skills (2) · Experiences (3) · Projects (4) ·
Education (5) · Certifications & Training (6). Disabled sections sit at 8–9.

`certifications.yaml` reuses `sections/education.html` — the timeline layout
suits certifications, and unlike the projects template it hardcodes no DOM IDs,
so two sections can share it safely.

## Projects from Google Sheets

The project cards are read from the **Portfolio Projects** Google Sheet on
every build, so adding a project is a new row, not a code change.

- **Sheet:** set in `config.yaml` under `params.projectsSheet.id`. The first
  tab is read unless `gid` is set. It must be shared as *Anyone with the link
  can view*.
- **Columns** (header row, any order): `published` (TRUE/FALSE), `order`,
  `name`, `role`, `timeline`, `summary`, `tags` (comma-separated), `url`,
  `repo`, `logo`. Only `published` and `name` are required. Rows show when
  `published` is TRUE, sorted by `order`. `summary` accepts Markdown.
- **Code:** `layouts/partials/helpers/sheet-projects.html` fetches and maps the
  rows; `layouts/partials/sections/projects.html` overrides the theme's section
  to use it. The theme files are untouched.
- **Fallback:** if the Sheet is unreachable, not shared, or missing the
  required columns, the build prints a `WARN projects: ...` line and uses the
  `projects:` list in `data/en/sections/projects.yaml`. That list does not
  update itself, so copy new projects into it occasionally if you want the
  fallback to stay current.
- **Caching:** `caches.getresource.maxAge: 0` in `config.yaml` makes every build
  re-download the Sheet.

### Publishing after an edit

`scripts/sheet-publish.gs` adds a **Portfolio → Publish site** menu to the
Sheet that triggers a Netlify build:

1. Netlify → Site configuration → Build & deploy → **Build hooks** → *Add build
   hook* (branch `main`). Copy the URL.
2. In the Sheet: Extensions → Apps Script. Replace the default code with
   `scripts/sheet-publish.gs`, paste the hook URL into `NETLIFY_BUILD_HOOK`,
   and save.
3. Reload the Sheet. Use Portfolio → Publish site; the first run asks for
   authorization.

Treat the hook URL like a password: anyone who has it can trigger builds.
Keep it in the Apps Script only, not in this repo.

## Theme modifications

`themes/toha` is **vendored**, not an active submodule (the entry in
`.gitmodules` is commented out). Edits to it are committed with this repo and
will be lost if the theme is ever re-pulled from upstream.

### Compatibility patches

The vendored copy dates to ~2020 and used four template APIs that Hugo has since
removed. These were patched to build on modern Hugo:

| Was | Now | Files |
| --- | --- | --- |
| `_internal/google_analytics_async.html` | `_internal/google_analytics.html` | `layouts/index.html`, `layouts/_default/baseof.html` |
| `site.GoogleAnalytics` guard | removed — the internal template self-guards | `layouts/index.html`, `layouts/_default/baseof.html` |
| `site.IsMultiLingual` | `hugo.IsMultilingual` | `layouts/_default/list.html`, `layouts/partials/navigators/lang-selector-2.html`, `layouts/partials/navigators/floating-lang-selector.html` |
| `site.DisqusShortname` | `site.Config.Services.Disqus.Shortname` | `layouts/partials/disqus.html`, `layouts/_default/single.html` |

Neither Google Analytics nor Disqus is configured, so these paths are inert —
they simply have to parse.

Because `hugo.IsMultilingual` does not exist in older Hugo, `netlify.toml` must
stay pinned at **0.164.0 or later**. Lowering it will break the build.

### Behavioural changes

| Change | File | Why |
| --- | --- | --- |
| Avatar `.Fit "148x148"` → `.Fill "440x440"` | `partials/sections/home.html` | `Fit` letterboxes non-square sources, which `home.css` then stretched to a fixed square. `Fill` crops to a true square, at 2x for retina. |
| Widest hero background breakpoint capped at 2000px | `partials/sections/home.html` | The `min-width:1501px` rule served the *raw* source — a 12 MB download on wide screens. |
| `div.hero-text-panel` wrapper added | `partials/sections/home.html` | Gives the greeting and typing line a single shared scrim. |
| `ul#typing-carousel-data` moved inside that panel | `partials/sections/home.html` | Doubles as the panel's width sizer — see the styling section below. |
| Duplicate `style.css` link repointed to `custom.css` | `partials/header.html` | `style.css` was linked twice; the second, labelled "custom style overrides", now loads project CSS. |
| Favicon `type` derived from media type | `partials/header.html` | Was hardcoded `image/png`, which is wrong for the SVG favicon. |

## Styling

Project styling lives in **`static/css/custom.css`**, not in the theme. It is
linked last from `partials/header.html`.

Two things to know before editing it:

1. **Load order.** `header.html` is included at `index.html:15`, but the section
   stylesheets (`/css/sections/*.css`) load at lines 18–25 — *after* it. An
   equal-specificity selector in `custom.css` therefore loses to the theme.
   Rules are anchored on `#home` / `#top-navbar` / `#education` so ID
   specificity wins regardless of order.
2. **ID specificity also beats the theme's responsive rules.** Anything added
   this way must be checked against the `≤1024 / ≤992 / ≤768 / ≤576`
   breakpoints, not just the desktop view — otherwise it silently overrides
   mobile behaviour the theme intended.

Colours are driven by custom properties at the top of the file:
`--navbar-bg`, `--navbar-text`, `--navbar-text-active`, `--hero-scrim`,
`--hero-text`.

Notable rules:

- **Navbar is solid at all times.** The theme's JS still toggles
  `initial-navbar` ↔ `final-navbar` on scroll; both states are simply styled
  identically, so the toggle has no visible effect.
- **Hero panel width is content-derived.** `ul#typing-carousel-data` is a hidden,
  zero-height copy of every summary line with `white-space: nowrap`. It is the
  widest child, so the panel settles at the width of the longest message and
  stays still while the typing text animates. Add a longer tagline to
  `author.yaml` and the panel re-measures on the next build.
- **Education timeline spine.** Hidden in Education (a single row leaves a
  dangling stub) and fixed in Certifications, where the theme's
  `tr:first-child` rule used `top: auto` instead of `bottom: 0` and left a gap
  after the first row.

## Remaining deprecation warnings

Harmless today, but slated for removal in a future Hugo release:

- `config.yaml`: `languageCode` → `locale`, `languages.en.languageName` → `languages.en.label`
- Theme partials: `site.Data` → `hugo.Data` (~25 occurrences)

## Deployment

Netlify builds from `main` per `netlify.toml`:

```
hugo --gc --minify
```

Output is published from `public/`.
