# Ibrahim Portfolio

**Business. Technology. Problem Solving.**

A bilingual personal portfolio for Ibrahim, an Information Systems student at UPN "Veteran" Yogyakarta building toward a career in business and technology consulting. The site presents his working approach, professional experience, Benedictech as a featured project, education and recognition, and contact links.

## Status

This repository contains the current portfolio source. It has not yet been deployed to `ibrahim-portofolio.vercel.app`; that address still serves an earlier version, so it is not linked here as the live site.

## Contents

- **About:** background and direction
- **Approach:** structured problem solving, client and partner engagement, research and evidence, technology fluency, ownership, and bilingual communication
- **Experience:** Benedictech, Bakpia Juwara Satoe, and PT Kalapa Technology Putera
- **Featured project:** Benedictech, a bilingual daily business and technology news portal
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
│   └── images/         Profile and Benedictech images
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

The site is ready to deploy as a static project on Vercel using the repository root. `vercel.json` provides clean URLs, security headers, and cache rules for assets. Connect this repository to the intended Vercel project before treating any public URL as the live portfolio.
