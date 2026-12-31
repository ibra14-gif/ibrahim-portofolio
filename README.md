# Ibrahim Portfolio

**Business. Technology. Problem Solving.**

A bilingual personal portfolio for Ibrahim, an Information Systems student at UPN "Veteran" Yogyakarta building toward a career in business and technology consulting. The site presents his working approach, professional experience, selected work (AI & BPO contract pricing research, Benedictech, and AtlasPlay), education and recognition, and contact links.

## Status

Live site: https://ibrahim-portofolio.vercel.app

## Contents

- **About:** background and direction
- **Approach:** structured problem solving, client and partner engagement, research and evidence, technology fluency, ownership, and bilingual communication
- **Experience:** Benedictech, Bakpia Juwara Satoe, and PT Kalapa Technology Putera
- **Selected work:**
  - **AI & BPO Contract Pricing (`bpo-ai-research`):** independent research on Indonesia BPO and five global providers (FY2020–2025) with Excel, SQL, Python, and an interactive pricing simulator
  - **Benedictech:** bilingual daily business and technology news portal (`80+` published articles)
  - **AtlasPlay:** VIP room reservation and operations system built with Vanilla JS, Supabase, and Google Sheets sync
- **Credentials:** Information Systems studies, McKinsey.org Forward Program, and Best Agent recognition
- **Contact:** email, LinkedIn, and GitHub links published on the site

## Languages

The portfolio is available in English and Indonesian. English copy lives directly in `index.html`; Indonesian translations are stored in `data/id.json` and applied by the language switcher in `js/i18n.js`. When copy changes, update both versions and keep their `data-i18n` keys in sync.

## Technology

- HTML
- CSS, split into tokens, base, layout, components, and sections
- Vanilla JavaScript for navigation, language switching, reveal effects, and copy-to-clipboard
- Self-hosted Inter and Newsreader fonts
- Vercel configuration with security and caching headers in `vercel.json`

No build step or package installation is required.

## Project structure

```text
.
├── index.html          English page and content structure
├── assets/
│   ├── fonts/          Self-hosted font files
│   ├── icons/          Favicon
│   └── images/         Profile, BPO simulator, Benedictech, and AtlasPlay images
├── css/                Design tokens and page styles
├── data/
│   └── id.json         Indonesian translations
├── js/                 Navigation, i18n, reveal, and copy helpers
├── tools/              Content checks and maintenance helpers
├── robots.txt
└── vercel.json         Deployment headers and URL settings
```

## Run locally

Serve the repository root with any static file server. For example, with Python:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Use a local server rather than opening `index.html` directly so the Indonesian translation file can be loaded correctly.

## Content checks

Before publishing copy changes, run:

```bash
node tools/check-content.mjs
```

The check verifies that translation keys match between `index.html` and `data/id.json` and that required content guardrails are present.

## Deployment

The site deploys as a static project on Vercel from the repository root to the existing `ibrahim-portofolio` project. `vercel.json` provides clean URLs, security headers, and cache rules for assets.
