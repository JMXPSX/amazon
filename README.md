# John Michael Go — Portfolio Site

Personal portfolio and résumé site for John Michael Go, Senior Full Stack Software Engineer.

**Live:** https://toha-jmxpsx.netlify.app/

Built with [Hugo](https://gohugo.io/) using a vendored copy of the
[Toha](https://github.com/hugo-toha/toha) theme, deployed on Netlify.

---

## Running locally

**First time only** (or after a fresh clone): install Hugo **extended** 0.163
or later and [Node.js](https://nodejs.org/) 22, then the npm packages:

```powershell
winget install Hugo.Hugo.Extended
npm install
```

`hugo version` should contain `+extended`.

**Every time:**

```powershell
hugo server -D --disableFastRender
```

Open http://localhost:1313/. Edits reload automatically; press Ctrl+C to stop.
The dev server overrides `baseURL`, so the production URL in `config.yaml` does
not interfere.

Run `npm install` again whenever `package.json` changes. The modern layout needs
Tailwind, Alpine.js and Fuse.js, so without the packages the build fails with
errors such as `Could not resolve "alpinejs"`.

If you edit the projects Google Sheet while the server is running, restart it to
load the new rows.

To check that the site builds without writing the pages to `public/`:

```powershell
hugo --renderToMemory -D
```

## Content structure

All page content lives in YAML under `data/en/` — there is no `content/`
directory, because every section is data-driven.

| File | Drives |
| --- | --- |
| `data/en/author.yaml` | Name, headline, supporting line and contact button on the hero; contact info |
| `data/en/site.yaml` | Copyright line and meta description |
| `data/en/sections/about.yaml` | Designation, employer, bio, social links |
| `data/en/sections/services.yaml` | Services cards |
| `data/en/sections/how-i-work.yaml` | How I work steps |
| `data/en/sections/skills.yaml` | Skill groups |
| `data/en/sections/experiences.yaml` | Employment history and client engagements |
| `data/en/sections/projects.yaml` | Projects section settings, plus the fallback project list (the cards normally come from Google Sheets, see below) |
| `data/en/sections/education.yaml` | Degrees |
| `data/en/sections/certifications.yaml` | Certifications |
| `data/en/sections/training.yaml` | Training and courses |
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

Current order: About (1) · Services (2) · How I work (3) · Skills (4) ·
Experiences (5) · Projects (6) · Education (7) · Certifications (8) ·
Training (9). Disabled sections sit at 10–11.

`training.yaml` reuses the education cards (`template: sections/education.html`).

Skills and Projects have filter buttons, set by `buttons:` in their YAML files.
A skill matches through its `categories`, a project through its Sheet `tags`.
Project buttons that match no published project are hidden.

Certificate pictures go in `assets/images/certificates/`. Certifications use
`badge` (small picture) and `image` (full picture); Education and Training
entries take a `certificates` list of `image` and `title`, or a `logo`
from `assets/images/training-logos/` when there is no certificate. The logos come
from [Devicon](https://github.com/devicons/devicon) and belong to their owners. The original scans in
`assets/images/certs/` are ignored by Git because some show private details.

## Projects from Google Sheets

The project cards are read from the **Portfolio Projects** Google Sheet on
every build, so adding a project is a new row, not a code change.

- **Sheet:** set in `config.yaml` under `params.projectsSheet.id`. The first
  tab is read unless `gid` is set. It must be shared as *Anyone with the link
  can view*.
- **Columns** (header row, any order): `published` (TRUE/FALSE), `order`,
  `name`, `role`, `timeline`, `summary`, `tags` (comma-separated), `url`,
  `repo`, `logo`, `image`, `image_alt`, `image_crop`. Only `published` and `name` are required. Rows show when
  `published` is TRUE, sorted by `order`. `summary` accepts Markdown,
  including blank lines between paragraphs (Alt+Enter in the cell).
- **Pictures:** put a PNG in `assets/images/projects/` named after the project,
  lowercase with dashes (`ai-invoice-and-receipt-processor.png`), or set the
  Sheet's `image` column to any file name in that folder. A 3:1 shape fits best.
  Optional: `image_alt` describes the picture, and `image_crop` (`Top`, `Center`,
  `Bottom`, `Left` or `Right`) picks the part a taller picture keeps on the card.
  For several pictures, list the file names in `image` separated by commas: the
  first is the card picture, the rest are small previews under it. Separate
  their `image_alt` texts with `|` and their `image_crop` values with commas.
- **Code:** `layouts/partials/helpers/sheet-projects.html` fetches and maps the
  rows; `layouts/partials/portfolio/modern/home.html` feeds them to the cards,
  the project count in About and the search index.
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

## Theme

`themes/toha` is a **vendored** copy of [Toha](https://github.com/hugo-themes/toha)
at commit `b09b4a1` (2026-12-24), using its modern portfolio layout. Only the
parts needed to build are included (`layouts`, `assets`, `static`, `data`,
`i18n`, `archetypes`, `hugo.yaml` and licenses).

The one change inside the theme: `hugo.yaml` no longer mounts the flag-icons,
Mulish and KaTeX packages, which only the classic pages use.

Everything else lives in this project and overrides the theme:

| File | Why |
| --- | --- |
| `layouts/partials/portfolio/modern/home.html` | Copy of the theme file; reads projects from the Google Sheet, hides empty filters, and adds the hero headline and contact button |
| `layouts/partials/portfolio/modern/sections/certifications.html` | Copy of the theme file; shows an optional `status` instead of "Verified", and badge pictures |
| `layouts/partials/portfolio/modern/sections/education.html` | Copy of the theme file; shows certificate pictures on the Education and Training cards |
| `layouts/partials/portfolio/modern/sections/projects.html` | Copy of the theme file; shows project pictures and multi-paragraph summaries on the cards |
| `layouts/partials/sections/cards.html` | Cards for the Services and How I work sections |
| `layouts/404.html` | Modern 404 page; the theme's needs the classic Bootstrap bundle |
| `i18n/en.yaml` | Labels of the highlight strip in About |

When updating the theme, replace the folder, redo the `hugo.yaml` change, and
compare the four copied files with their new theme versions.

Layout options (section menu style, hero style, search) are in `config.yaml`
under `params.features.portfolio.modern`.
