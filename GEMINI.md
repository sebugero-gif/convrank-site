Create two files in the root of convrank-site:
1. ".geminiignore" containing:
*.bak
gemini-code-*.html
node_modules/

2. "GEMINI.md" containing:
# ConvRank Site Build & SEO Standards
## Universal Shell
- Every public HTML page must load `<script src="/site-shell.js" defer></script>` and use the exact header and footer mount elements defined in `site-shell.js`. Never hardcode duplicate headers or footers.
- Footer attribution must credit Carlo G. Sebugero (`https://www.linkedin.com/in/sebugero/`) and ConvRank (`https://www.linkedin.com/company/convrank/` and `https://t.me/convrank`).

## SEO & Schema
- Every HTML page requires a unique `<title>` (under 60 chars), meta description (140-155 chars), self-referencing canonical URL under `https://www.convrank.com/` without `.html` extensions, and GA4 tag `G-ZXFHNFLN9X`.
- Include valid `WebApplication` + `FAQPage` JSON-LD matching 10 visible `<details>` FAQ items on every tool page.

## Security & Token Discipline
- Include the standard copy-guard script (blocking right-click contextmenu and DevTools inspect shortcuts while keeping metadata, JSON-LD, and 1-click copy buttons functional).
- Only read files explicitly referenced with `@`. Never scan the entire repository unless requested.