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
- **Ask Ibrahim (AI Assistant):** floating bilingual chat widget (`css/chatbot.css`, `js/chatbot.js`) powered by a zero-dependency Vercel Serverless Function (`api/chat.js`) and grounded strictly in `api/_knowledge.js`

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
├── package.json        Minimal ES module manifest (zero dependencies)
├── api/
│   ├── chat.js         POST /api/chat Vercel Serverless Function (Gemini API)
│   ├── _knowledge.js   Structured public knowledge source for Ask Ibrahim
│   └── _test-responder.js  Local test-only simulated replies (non-production)
├── assets/
│   ├── fonts/          Self-hosted font files
│   ├── icons/          Favicon
│   └── images/         Profile, BPO simulator, Benedictech, and AtlasPlay images
├── css/                Design tokens, page styles, and chatbot.css
├── data/
│   └── id.json         Indonesian translations
├── js/                 Navigation, i18n, reveal, copy, and chatbot.js
├── tools/              Content checks, inline hash helper, and dev-server.mjs
├── robots.txt
└── vercel.json         Deployment headers, CSP, and URL settings
```

## Run locally

For static + `/api/chat` testing without installing Vercel CLI:

```bash
node tools/dev-server.mjs
```

Then open `http://127.0.0.1:8765`. Use a local server rather than opening `index.html` directly so `data/id.json` and `/api/chat` load correctly.

- **Without `GEMINI_API_KEY`:** `/api/chat` returns `503 assistant_unavailable`, and the UI shows an honest unavailable notice with a Contact link.
- **Simulated local QA mode (non-production only):**
  ```powershell
  $env:ASK_IBRAHIM_TEST_MODE="1"
  node tools/dev-server.mjs
  ```
- **With Vercel CLI:** run `vercel dev` with `.env.local` containing `GEMINI_API_KEY` and optional `GEMINI_MODEL`.

## Ask Ibrahim Configuration (Vercel)

Set these **Environment Variables** in Vercel Project Settings → Environment Variables (never commit keys to Git or expose them in frontend files):

| Variable | Required | Default | Notes |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes (for live AI) | — | Server-side only; sent via `x-goog-api-key` header |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Verified stable, fast Flash-Lite model on `ai.google.dev` (Google's official replacement for deprecated `gemini-2.5-flash`; responded in ~4s in live testing while `gemini-3.8-flash` and `gemini-3.6-flash` timed out >15–25s) |

### Limits, security & Vercel free-plan (Hobby) rate limiting

- Request validation: `POST` only, same-origin check (`Origin` & `Sec-Fetch-Site`), `Content-Type: application/json`, max body `16 KB`, `1–20` messages, roles strictly `user`/`assistant`, ASCII control characters stripped, max `800` chars per user turn (`1500` assistant), max `6000` total history chars, last `6` prior pairs + current user turn sent to Gemini, `maxOutputTokens: 500`, `15s` upstream timeout.
- **In-memory limits (per instance):** `api/chat.js` applies `8` req/min and `25` req/15 min per IP (`x-vercel-forwarded-for`). Because serverless instances do not share memory, these are **best-effort per instance**.
- **Recommended free-plan (Vercel Hobby) protection:** Vercel Hobby includes **1 free WAF Rate Limit Rule per project** (Fixed Window, up to `1,000,000` allowed requests/month; blocked `429` responses incur no CDN/FDT cost) plus 3 custom WAF rules. Configure it manually after deploying:
  1. Open **Vercel Dashboard → Project → Firewall → Configure → Add Rule**.
  2. Choose **Rate Limit** (Fixed Window).
  3. Set condition: `Request Path` **equals** `/api/chat` **AND** `Request Method` **equals** `POST`.
  4. Set limit: **`8`–`10` requests per `60` seconds** keyed by **IP Address**.
  5. Set action: **Deny** (returns `429 Too Many Requests`).
  6. Save and **Publish** the Firewall configuration.
- *(Optional later)* For daily global token/request caps across all IPs without enabling paid plans, pair `/api/chat` with Upstash Redis free tier.
- Chat contents are **not stored or logged** on the server; client history lives strictly in tab memory until reset or page reload.

### Adding a new work to Ask Ibrahim

1. Publish the project in `index.html` and add Indonesian translations in `data/id.json` with a real section/article `id` (e.g. `#my-project`).
2. Add a record to `SOURCE_CATALOG` in `api/_knowledge.js` using this schema (distinguish `client_project` vs `personal_work` vs `personal_research`):
   - `id`, `target`, `category`, `title`, `period` (optional)
   - `purpose`, `problem`, `role`, `technology`, `howItWorks`, `challenges`, `solution`, `results`, `learnings`, `publicLinks`
3. Map the same `id` to `{ target, labelKey }` in `TRUSTED_SOURCES` in `js/chatbot.js`, and add the label key to `UI_EN` in `js/i18n.js` and `data/id.json`.
4. Run `node tools/check-content.mjs` to verify translation parity, guardrails, and valid DOM targets.

## Content checks

Before publishing copy changes, run:

```bash
node tools/check-content.mjs
```

The check verifies that translation keys match between `index.html` and `data/id.json` and that required content guardrails are present.

## Deployment

The site deploys as a static project on Vercel from the repository root to the existing `ibrahim-portofolio` project. `vercel.json` provides clean URLs, security headers, and cache rules for assets.
