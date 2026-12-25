import fs from 'node:fs';
import path from 'node:path';

const { chromium } = await import('playwright');

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

function parseArgs(argv) {
  const args = {
    file: 'urls.txt',
    outDir: 'qa-artifacts',
    urls: [],
    timeoutMs: 25000,
    concurrency: 2,
    screenshotAll: false,
    failOnWarn: false,
    headerTokens: ['Share Contact ='],
    checkFooter: true,
    ignoreUrlPatterns: [],
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--file' && argv[++i]) args.file = argv[i];
    else if (a === '--out' && argv[++i]) args.outDir = argv[i];
    else if (a === '--url' && argv[++i]) args.urls.push(argv[i]);
    else if (a === '--timeout' && argv[++i]) args.timeoutMs = Number(argv[i]) || 25000;
    else if (a === '--concurrency' && argv[++i]) args.concurrency = Math.max(1, Number(argv[i]) || 2);
    else if (a === '--screenshot-all') args.screenshotAll = true;
    else if (a === '--fail-on-warn') args.failOnWarn = true;
    else if (a === '--no-footer-check') args.checkFooter = false;
    else if (a === '--header-token' && argv[++i]) args.headerTokens.push(argv[i]);
    else if (a === '--ignore-url' && argv[++i]) args.ignoreUrlPatterns.push(new RegExp(argv[i]));
  }
  return args;
}

function loadUrls(cfg) {
  const list = [...cfg.urls];
  if (cfg.file && fs.existsSync(cfg.file)) {
    const lines = fs
      .readFileSync(cfg.file, 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));
    list.push(...lines);
  }
  return [...new Set(list)];
}

function slugify(urlStr, vpName) {
  const clean = urlStr
    .replace(/^https?:\/\//, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 90);
  return `${clean || 'page'}__${vpName}`;
}

function isIgnored(urlStr, patterns) {
  return patterns.some((re) => re.test(urlStr));
}

function toCsv(rows) {
  const headers = [
    'url', 'viewport', 'status', 'httpStatus', 'finalUrl',
    'consoleErrors', 'pageErrors', 'httpErrors', 'requestFailures',
    'overflowPx', 'headerTokenHits', 'collapsedFooterLinks',
    'exportJsonCount', 'rawTextBelowFooter', 'hardcodedPasswordHit', 'screenshot',
  ];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => esc(r[h])).join(',')),
  ].join('\n');
}

async function auditUrlViewport(browser, url, vp, cfg) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    ignoreHTTPSErrors: false,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(cfg.timeoutMs);

  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];
  const requestFailures = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (!isIgnored(text, cfg.ignoreUrlPatterns)) consoleErrors.push(text);
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err?.stack || err?.message || String(err));
  });
  page.on('response', (res) => {
    if (res.status() >= 400 && !isIgnored(res.url(), cfg.ignoreUrlPatterns)) {
      httpErrors.push(`${res.request().method()} ${res.status()} ${res.url()}`);
    }
  });
  page.on('requestfailed', (req) => {
    if (!isIgnored(req.url(), cfg.ignoreUrlPatterns)) {
      requestFailures.push(`${req.method()} ${req.url()} (${req.failure()?.errorText || 'failed'})`);
    }
  });

  let navStatus = null;
  let navError = null;
  try {
    const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: cfg.timeoutMs });
    navStatus = resp ? resp.status() : null;
  } catch (err) {
    navError = err?.message || String(err);
  }

  await page.waitForTimeout(400);

  const isEmbed = (() => {
    try { return new URL(page.url()).searchParams.get('embed') === '1'; }
    catch { return false; }
  })();

  const domMetrics = await page.evaluate(
    ({ headerTokens, checkFooter, isEmbed }) => {
      const doc = document.documentElement;
      const overflowPx = Math.max(0, Math.round(doc.scrollWidth - window.innerWidth));

      const header = document.querySelector('header');
      const headerText = header ? (header.innerText || '').trim() : '';
      const headerTokenHits = headerTokens.filter((t) => headerText.includes(t));

      let collapsedFooterLinks = 0;
      if (checkFooter && !isEmbed) {
        const footer = document.querySelector('footer');
        if (!footer) {
          collapsedFooterLinks = -1;
        } else {
          const links = [...footer.querySelectorAll('a[href]')];
          collapsedFooterLinks = links.filter((a) => {
            const rect = a.getBoundingClientRect();
            const style = getComputedStyle(a);
            return style.display === 'none' || style.visibility === 'hidden' || rect.width === 0 || rect.height === 0;
          }).length;
        }
      }

      const exportJsonButtons = [...document.querySelectorAll('button, [role="button"], a')]
        .filter((el) => /export\s+json/i.test((el.innerText || el.textContent || '').trim()))
        .map((el) => (el.innerText || el.textContent || '').trim().slice(0, 60));

      let rawTextBelowFooter = false;
      const footer = document.querySelector('footer');
      if (footer) {
        const footerBottom = footer.getBoundingClientRect().bottom + window.scrollY;
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          const text = (node.nodeValue || '').trim();
          if (!text || text.length < 12) continue;
          const parent = node.parentElement;
          if (!parent || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(parent.tagName)) continue;
          const top = parent.getBoundingClientRect().top + window.scrollY;
          if (top > footerBottom && /\b(function|const |let |document\.|window\.|=>|;)/.test(text)) {
            rawTextBelowFooter = true;
            break;
          }
        }
      }

      const scriptText = [...document.querySelectorAll('script:not([src])')]
        .map((s) => s.textContent || '')
        .join('\n');
      const hardcodedPasswordHit =
        /\b(const|let|var)\s+[a-zA-Z0-9_]*(pass|pwd|secret|api_key|apikey)[a-zA-Z0-9_]*\s*=\s*['"][^'"]{4,}['"]/i.test(scriptText);

      return {
        overflowPx,
        headerTokenHits,
        collapsedFooterLinks,
        exportJsonCount: exportJsonButtons.length,
        rawTextBelowFooter,
        hardcodedPasswordHit,
      };
    },
    { headerTokens: cfg.headerTokens, checkFooter: cfg.checkFooter, isEmbed }
  );

  const hasHardFailure =
    Boolean(navError) ||
    (navStatus !== null && navStatus >= 400) ||
    consoleErrors.length > 0 ||
    pageErrors.length > 0 ||
    httpErrors.length > 0 ||
    requestFailures.length > 0 ||
    domMetrics.rawTextBelowFooter ||
    domMetrics.hardcodedPasswordHit;

  const hasWarning =
    domMetrics.overflowPx > 0 ||
    domMetrics.headerTokenHits.length > 0 ||
    domMetrics.collapsedFooterLinks !== 0 ||
    domMetrics.exportJsonCount > 0;

  let screenshotPath = '';
  if (cfg.screenshotAll || hasHardFailure || hasWarning) {
    const shotsDir = path.join(cfg.outDir, 'screenshots');
    fs.mkdirSync(shotsDir, { recursive: true });
    screenshotPath = path.join(shotsDir, `${slugify(url, vp.name)}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true }).catch(() => {
      screenshotPath = '';
    });
  }

  const status = hasHardFailure ? 'FAIL' : hasWarning ? 'WARN' : 'PASS';
  const record = {
    url,
    viewport: vp.name,
    status,
    httpStatus: navStatus,
    finalUrl: page.url(),
    navError,
    consoleErrors,
    pageErrors,
    httpErrors,
    requestFailures,
    overflowPx: domMetrics.overflowPx,
    headerTokenHits: domMetrics.headerTokenHits,
    collapsedFooterLinks: domMetrics.collapsedFooterLinks,
    exportJsonCount: domMetrics.exportJsonCount,
    rawTextBelowFooter: domMetrics.rawTextBelowFooter,
    hardcodedPasswordHit: domMetrics.hardcodedPasswordHit,
    screenshot: screenshotPath,
  };

  await context.close();
  return record;
}

async function main() {
  const cfg = parseArgs(process.argv.slice(2));
  const urls = loadUrls(cfg);
  if (urls.length === 0) {
    console.error('No URLs found. Add URLs to urls.txt or pass --url <https://...>.');
    process.exit(2);
  }

  fs.mkdirSync(cfg.outDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });

  const tasks = [];
  for (const url of urls) {
    for (const vp of VIEWPORTS) tasks.push({ url, vp });
  }

  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < tasks.length) {
      const { url, vp } = tasks[cursor++];
      const res = await auditUrlViewport(browser, url, vp, cfg);
      results.push(res);
      console.log(`[${res.status}] ${vp.name.padEnd(7)} ${url} overflow=${res.overflowPx}px`);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(cfg.concurrency, tasks.length) }, () => worker())
  );
  await browser.close();

  const jsonPath = path.join(cfg.outDir, 'qa-report.json');
  const csvPath = path.join(cfg.outDir, 'qa-report.csv');
  fs.writeFileSync(jsonPath, JSON.stringify(results, null, 2));

  const flatRows = results.map((r) => ({
    ...r,
    consoleErrors: r.consoleErrors.length,
    pageErrors: r.pageErrors.length,
    httpErrors: r.httpErrors.length,
    requestFailures: r.requestFailures.length,
    headerTokenHits: r.headerTokenHits.join('|'),
  }));
  fs.writeFileSync(csvPath, toCsv(flatRows));

  const failCount = results.filter((r) => r.status === 'FAIL').length;
  const warnCount = results.filter((r) => r.status === 'WARN').length;
  console.log(`\nDone: ${results.length} checks | FAIL=${failCount} | WARN=${warnCount}`);

  if (failCount > 0 || (cfg.failOnWarn && warnCount > 0)) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});