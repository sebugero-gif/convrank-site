#!/usr/bin/env node
/**
 * scan-ga4-gtm.mjs
 * Audits HTML files for GA4 (gtag.js), GTM, Consent Mode v2, and duplicate tags.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const IGNORE_DIRS = new Set(['node_modules', '.git', '.github', 'dist', 'build', '.wrangler']);
const ARGS = new Set(process.argv.slice(2));
const JSON_OUT = ARGS.has('--json');
const FAIL_ON_MISSING = ARGS.has('--fail-on-missing');

const PATTERNS = {
  gtm: /GTM-[A-Z0-9]{5,10}|googletagmanager\.com\/gtm\.js/i,
  ga4: /G-[A-Z0-9]{6,12}|googletagmanager\.com\/gtag\/js/i,
  consentV2: /gtag\(\s*['"]consent['"]\s*,\s*['"]default['"]/i,
  adUserData: /ad_user_data/i,
  sharedHeader: /\/shared\/header\.html|fetch\([^)]*header\.html|site-shell\.js/i,
};

function walk(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!IGNORE_DIRS.has(entry.name)) walk(fullPath, results);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = walk(ROOT);
const report = [];

for (const file of files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');

  const isPartial = rel.startsWith('shared/') || !/<html|<head/i.test(html);
  const hasGTM = PATTERNS.gtm.test(html);
  const hasGA4 = PATTERNS.ga4.test(html);
  const hasConsentV2 = PATTERNS.consentV2.test(html) && PATTERNS.adUserData.test(html);
  const loadsSharedHeader = PATTERNS.sharedHeader.test(html);

  let status = 'OK';
  if (isPartial) {
    status = 'PARTIAL_SKIP';
  } else if (hasGTM && hasGA4) {
    status = 'WARN_DUPLICATE_RISK';
  } else if (!hasGTM && !hasGA4) {
    status = 'MISSING_TAG';
  } else if (!hasConsentV2) {
    status = 'WARN_NO_CONSENT_V2';
  }

  report.push({
    file: rel,
    status,
    hasGTM,
    hasGA4,
    hasConsentV2,
    loadsSharedHeader,
  });
}

const missing = report.filter((r) => r.status === 'MISSING_TAG');
const duplicates = report.filter((r) => r.status === 'WARN_DUPLICATE_RISK');
const noConsent = report.filter((r) => r.status === 'WARN_NO_CONSENT_V2');

if (JSON_OUT) {
  console.log(
    JSON.stringify(
      {
        summary: {
          totalHtml: report.length,
          missingCount: missing.length,
          duplicateRiskCount: duplicates.length,
          missingConsentV2Count: noConsent.length,
        },
        findings: report.filter((r) => r.status !== 'OK' && r.status !== 'PARTIAL_SKIP'),
      },
      null,
      2
    )
  );
} else {
  console.log(`\nScanned ${report.length} HTML file(s).`);
  console.log(`- Missing GA4/GTM: ${missing.length}`);
  console.log(`- Duplicate Risk (both GTM & GA4): ${duplicates.length}`);
  console.log(`- Missing Consent Mode v2 default: ${noConsent.length}\n`);

  if (missing.length) {
    console.log('MISSING_TAG:');
    missing.forEach((r) => console.log(`  - ${r.file}${r.loadsSharedHeader ? ' (loads shared shell/header)' : ''}`));
  }
  if (duplicates.length) {
    console.log('WARN_DUPLICATE_RISK:');
    duplicates.forEach((r) => console.log(`  - ${r.file}`));
  }
  if (noConsent.length) {
    console.log('WARN_NO_CONSENT_V2:');
    noConsent.forEach((r) => console.log(`  - ${r.file}`));
  }
}

if (FAIL_ON_MISSING && missing.length > 0) {
  process.exit(1);
}
