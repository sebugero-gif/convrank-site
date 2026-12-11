# ConvRank Web App User Guides, Compliance, Build & QA Rules

## 1. Where Guides & Rules Live in This Workbook
- **Web Apps Master list (166 Total Entries):**
  - **Column R (Step-by-Step User Guide (Accordion)):** Visitor-facing step-by-step instructions for each Shared Partial (9), Site Page (32), and Web App (125).
  - **Column U (Unified Compliance, Schema & QA Rules):** Per-entry `[Compliance & Schema Guardrails]` and `[v2.1 Build Rules & QA Checklist]` (GEMINI QA DIRECTIVES).
  - **Column V (Analytics, Tracking & Registry Guide):** GA4 (`G-ZXFHNFLN9X`), GSC, and workbook registry tracking references.
- **Compliance_Checklist:** 208 master governance rules across AI Search/GEO, Architecture & Stack, Commercial/Telemetry, and Google SEO/Core Web Vitals.
- **iGaming_Compliance:** Specialized regulatory playbook for B2B vs. affiliate isolation, 5 informational silos, YMYL trust pages, Cloudflare AU Geo-Suppression, and multi-jurisdiction compliance (`AU_ACMA`, `GB_UKGC`, `PH_PAGCOR`).

## 2. Standard Web App User Guide Structure (Web Apps Master list Col R)
### A. For the 125 Web Apps (9-Step Standard Flow)
1. **Step 1 — Input / Paste Data:** Enter target URLs, paste CSVs/text, or adjust sliders/dropdowns (sample defaults provided for instant testing).
2. **Step 2 — Configure Scope / Parameters:** Select country/jurisdiction rules (AU, PH, UK), category filters, or comparison benchmarks (up to 5 competitors).
3. **Step 3 — Run Engine / Calculate:** Trigger the client-side audit/calculator with a live 0%–100% progress bar.
4. **Step 4 — Review & Export Results:** Inspect scores/tables and export to Excel (`.xlsx`), CSV / Google Sheets, PDF, or Docs (`.docx`) (or 1-click copy code/rules).
5. **Step 5 — Free AI Tool Integration (Optional):** Connect a Free API Key/BYOK (e.g., Gemini Free Tier) or a Client-side Web LLM (WebLLM / Chrome Gemini Nano) for private analysis, prompt chaining, and multi-model routing.
6. **Step 6 — Free UI/UX & Forecasting Software Compatibility (Optional):** Build/customize with free libraries (Tailwind CSS, Lucide Icons, Chart.js, Apache ECharts) and, for forecasting apps, open-weight time-series models (TimesFM 2.0/2.5, IBM Granite TinyTimeMixer, Amazon Chronos, or BigQuery ML `AI.FORECAST`).
7. **Step 7 — Connect Free Web Tools (Optional):** Pair exported data with Google Forms, Awesome Table, Softr, Glide, or AppSheet, and deploy static builds on Cloudflare Pages or Vercel.
8. **Step 8 — Add or Claim Your Business & Optional Help (Optional):** Low-key pre-footer card linking to Google Business Profile (`business.google.com/create`) and optional Telegram support (omitted on zero-monetization player-safety portals).
9. **Step 9 — In-App About, Privacy Policy & Terms:** In-app header/footer modal links confirming zero-PII browser-only processing and plain-English disclaimers.

### B. For Shared Partials & Site Pages (`SITE-*` and `PAGE-*`)
- **Shared Partials (9 entries):** Step-by-step deployment instructions for `/partials/header.html`, `/partials/footer.html`, `/site-shell.js`, `functions/_middleware.js` (Cloudflare Pages HTMLRewriter), `/sitemap.xml`, `/robots.txt`, `/assets/theme.css`, `/site.webmanifest`, `/llms.txt`, and `/.well-known/security.txt`.
- **Site Pages (32 entries):** 2-to-4-step navigation and verification guides covering directory search/filtering (`PAGE-HOME`, `PAGE-TOOLS`, `PAGE-404`), legal/privacy disclosures (`PAGE-PRIVACY`, `PAGE-TERMS`, `PAGE-DISCLAIMER`, `PAGE-SECURITY`, `PAGE-RESPONSIBLE-GAMING`), and category hubs (`PAGE-CAT-*`).

## 3. Unified Build, Schema & QA Rules (Web Apps Master list Col U)
All 32 Site Pages and 125 Web Apps enforce these v2.1 Build Rules & QA Directives:
- **Architecture, Shell & UI/UX:**
  - **Universal Outer Shell (Mandatory):** Place `<div id="site-header"></div>`, `<div id="site-footer"></div>`, and `<script src="/site-shell.js" defer></script>` on every page/app. Never generate custom or inline outer header/footer HTML, CSS, or nav JSON.
  - **Inner App Shell (Web Apps):** Wrap the interactive tool inside `<main><section id="web-app-shell">` with its own frozen inner `<header id="app-header">` ("Buy me a beer" + "Unlock premium" buttons) and inner `<footer>` (About, Privacy, Terms modals).
  - **Layout & Theme:** ConvRank Dark Theme tokens (`--bg: #0F172A`, `--surface: #1E293B`, `--card: #182234`, `--border: #334155`, `--blue: #38BDF8`, `--cta: #2563EB`, `--text: #F8FAFC`, `--muted: #94A3B8`) with Light/Dark toggle, WCAG 2.1 AA contrast (>= 4.5:1), 0px horizontal overflow at 1440x900 and 390x844, and >= 44x44px mobile tap targets.
  - **Monetag Sponsor Bar:** Pinned 56px bottom bar (`#cr-monetag-bar`, `z-index: 9990`, `rel="nofollow sponsored noopener"`, body `padding-bottom: 68px–72px`) in Free Mode, suppressed when unlocked, printing, or on zero-monetization player-safety apps.
  - **Free-App Tip Policy:** Tip prompts (e.g., "Buy me a beer") are strictly for Free Tier apps and omitted on paid tiers and player-safety apps.
- **Security, Vault & Anti-Copy:**
  - **Zero-Backend JAMStack:** 100% client-side execution (Vanilla JS ES6+). No sensitive PII stored on servers.
  - **BYOK & Vault:** Free Local Heuristic Mode by default. Optional BYOK API keys stored only in `sessionStorage`. Client-side PBKDF2/SHA-256 vault with dynamic salt and dual-passcode unlock (`072014` universal + unique per-app passcode).
  - **Anti-Copy & Search Readability:** Block right-click (`contextmenu`), DevTools/view-source shortcuts (`F12`, `Ctrl/Cmd+Shift+I/J/C`, `Ctrl/Cmd+U`), and UI code copying—while preserving `<input>`, `<textarea>`, `<select>`, 1-click copy buttons, `<head>` metadata, JSON-LD, and `/llms.txt` for crawlers.
- **SEO, GEO, Content & Exports:**
  - **Per-Page SEO & Headings:** Strictly one visible `<h1>` per page/app, unique `<title>` (<=60 chars), unique `<meta name="description">`, self-referencing canonical URL (`https://www.convrank.com/<app-slug>`), and 45–55 word direct-answer blocks below H2/H3 headings.
  - **JSON-LD `@graph` (`#convrank-schema`):** Static `<head> JSON-LD combining `WebApplication` / `SoftwareApplication`, `FAQPage` (matching 1:1 with visible `<details>` 10-FAQ HTML), and 3-level `BreadcrumbList` (`Home -> Category Hub -> App URL`).
  - **Centralized `/llms.txt` & `/sitemap.xml`:** Keep `/llms.txt` as a single root file (never per-page). Exclude `/partials/*`, `/404.html`, `/assets/*`, `/.well-known/*`, and `/llms.txt` from `sitemap.xml`.
  - **No-AI-Jargon & Objective Comparisons:** Plain-English copy only; ban AI buzzwords (`delve`, `leverage`, `harness`, `unlock`, `streamline`, `empower`, `cutting-edge`, `game-changer`, `robust`, `seamless`, `holistic`, `elevate`, `supercharge`). Competitor tables must frame apps as objective alternatives—never claim "best", "better", or "superior".
  - **Social Sharing & Follow CTAs:** Include X/Twitter, LinkedIn, Facebook, Reddit, Native Web Share API + 1-click Copy Link in Header/Footer, plus clickable Follow/Like CTAs (Telegram, Facebook, LinkedIn) with no raw URLs displayed.
  - **Multi-Format Export QA:** Clean SheetJS 5-tab `.xlsx` (auto-fit widths, frozen headers), UTF-8 `.csv`, print-clean PDF (white background, hidden UI/ads, repeating `thead`), and structured `.docx`.

## 4. Master Compliance Matrix (`Compliance_Checklist` — 208 Rules)
- **AI Search & GEO (`GEO-BOT-*`, `GEO-SCH-*`, `GEO-ENG-*`):**
  - **Bot Allowlist:** Allow `Googlebot`, `OAI-SearchBot`, `ChatGPT-User` (P1), `Claude-SearchBot`, `Claude-User` (P1), and `PerplexityBot` (P0-CRITICAL) to bypass WAF Managed Challenges; block abusive scrapers (>120 req/min).
  - **Schema & Structure:** Unified `@graph` JSON-LD, root `/llms.txt` (<2,500 tokens), 45–60 word direct-answer blocks, `sameAs` entity grounding, 1:1 FAQ markup, and `BreadcrumbList`.
  - **Engineering Standards:** Sticky header (<=64px / 84px reserved), Light/Dark toggle, `<details>` accordions, volatile `sessionStorage` BYOK keys, and locked JSON export (filtering `*token*`, `*password*`, `*key*`).
- **Architecture & Stack (`CMP-FREE-01`):** Standardized on free UI/UX (Tailwind CSS, shadcn/ui/daisyUI, Lucide, Chart.js/ECharts), free data grids (TanStack Table, Univer, Glide Data Grid, SheetJS), and free static hosting (Cloudflare Pages, Vercel, Netlify).
- **Commercial & Telemetry (`CMP-COM-01`):** Verify GA4 (`G-ZXFHNFLN9X`), `make_ad_click` / `monetag_banner_click` events, and `rel="sponsored nofollow noopener"` on commercial banners.
- **Google SEO & Core Web Vitals (`SEO-CWV-*`, `SEO-HTTP-01`, `SEO-REM-*`):**
  - **LCP:** <= 2.5s (Target < 1.8s, WebP/AVIF < 100KB, `fetchpriority="high"`).
  - **CLS:** <= 0.1 (Target < 0.03, explicit `min-height` / `aspect-ratio`, `font-display: swap`).
  - **INP:** <= 200ms (Target < 120ms, defer non-critical scripts).
  - **HTTP Hygiene:** 100% 200 OK internal links, single-hop 301s (zero redirect chains), lowercase URLs, and uniform trailing-slash rules.

## 5. iGaming Regulatory & Affiliate Rules (`iGaming_Compliance`)
1. **Strict B2B vs. Affiliate Isolation:** Pure affiliate properties must never include commercial checkout plugins (no WooCommerce, Stripe, Lemon Squeezy, or PayMongo). All outbound monetization must use single-hop masked `/go/*` redirects (302/307) with `X-Robots-Tag: noindex, nofollow`, `Disallow: /go/` in `robots.txt`, and server-side `rel="sponsored nofollow noopener"`.
2. **5 Compliant Informational Silos:**
   - `/games/` — Educational mechanics, RTP/volatility, 18+ badge, demo play only (no inducement language).
   - `/providers/` — Licensed studio histories, RNG certifications (eCOGRA, iTech Labs).
   - `/reviews/` — Fact-based operator analysis, wagering multiplier, license #, "Terms Apply 18+".
   - `/banking/` — Processing times, fees, AML/KYC notices (no "zero-KYC anonymous" claims).
   - `/player-safety/` — Strict zero monetization (no affiliate links, ads, or commercial tracking); official hotlines (`1-800-GAMBLER`, Gambling Help Online AU `1800 858 858`, BeGambleAware).
3. **YMYL Trust Hub & Age-Gating:** 5 mandatory static trust pages (`/about/`, `/reviews/how-we-rate/`, `/editorial-policy/`, `/player-safety/responsible-gambling/`, `/player-safety/regional-regulations/`), 18+/21+ modal gate (bypassed for verified search/AI bots), above-the-fold FTC disclosure banner, and persistent Responsible Gaming sticky footer banner.
4. **Cloudflare Edge & Jurisdiction Rules:**
   - **AU ACMA (IGA 2001):** Cloudflare Worker intercepts `CF-IPCountry === 'AU'` and returns HTTP 451 with BetStop/Gambling Help Online advisories (preserving crawler parity).
   - **GB UKGC:** LCCP compliance, >10x wagering cap enforcement, mixed-product inducement ban, BeGambleAware link.
   - **PH PAGCOR:** RA 12312 anti-POGO compliance, strict 21+ age gate, mandatory health warning taglines.
5. **Prohibited Content & Jan 1, 2027 Rules:**
   - **Blacklist:** Zero guaranteed-win claims ("guaranteed win", "risk-free betting", "sure bet", "100% win rate", "hack", "bypass self-exclusion", "no KYC casino").
   - **Jan 1, 2027 Influencer Ban:** Complete ban on sports stars, influencers, or public figures appealing to youth in gambling creatives.
   - **YouTube & Backlinks:** Zero direct casino links in YouTube descriptions/comments; 80%+ brand/naked anchor ratio; zero PBNs.
   - **Commercial Deals:** Mandate No Negative Carryover (NNCO) on RevShare (35%–50%).

## 6. Master Catalog Overview (166 Entries in `Web Apps Master list`)
- **Shared Partials (9):** `SITE-HEADER`, `SITE-FOOTER`, `SITE-SHELL`, `SITE-SITEMAP-XML`, `SITE-ROBOTS-TXT`, `SITE-THEME-CSS`, `SITE-MANIFEST`, `SITE-LLMS-TXT`, `SITE-SECURITY-TXT`.
- **Site Pages (32):** Core Pages (`PAGE-HOME`, `PAGE-404`, `PAGE-PRICING`, `PAGE-UNLOCK`, `PAGE-SERVICES`, `PAGE-AGENCIES`, `PAGE-ALTERNATIVES`, `PAGE-CONTACT`, `PAGE-ABOUT`, `PAGE-METHODOLOGY`, `PAGE-FAQ`, `PAGE-CHANGELOG`), Navigation Hubs (`PAGE-TOOLS`, `PAGE-SITEMAP`, `PAGE-GUIDES`, `PAGE-USE-CASES`, `PAGE-GLOSSARY`), Legal Pages (`PAGE-PRIVACY`, `PAGE-TERMS`, `PAGE-DISCLAIMER`, `PAGE-SECURITY`, `PAGE-RESPONSIBLE-GAMING`, `PAGE-COOKIE-POLICY`, `PAGE-EDITORIAL-POLICY`), and 8 Category Hubs (`PAGE-CAT-*`).
- **Web Apps (125):**
  - **SEO Software (32):** `TPL-LOC-01..02`, `WEB-001..002`, `WEB-004..005`, `WEB-014`, `WEB-016..017`, `WEB-032..036`, `WEB-039..042`, `WEB-056..058`, `WEB-064`, `WEB-067`, `LOC-012..020`.
  - **Career Tools (31):** `WEB-050`, `JOB-001..030`.
  - **Business Finance & Tools (23):** `TPL-LOC-03`, `TPL-SAS-02..03`, `WEB-015`, `WEB-018..020`, `WEB-024..031`, `WEB-043..045`, `WEB-059`, `WEB-061..063`, `WEB-074`.
  - **iGaming Compliance (10):** `TPL-IGM-01..03`, `WEB-010..013`, `WEB-068..070`.
  - **AI Software (10):** `TPL-SAS-01`, `WEB-006..009`, `WEB-037..038`, `WEB-051`, `WEB-055`, `WEB-071`.
  - **Ecommerce (10):** `TPL-ECM-01..03`, `WEB-021..023`, `WEB-046..049`.
  - **Analytics Tools (9):** `WEB-003`, `WEB-052..054`, `WEB-060`, `WEB-065..066`, `WEB-072..073`.

