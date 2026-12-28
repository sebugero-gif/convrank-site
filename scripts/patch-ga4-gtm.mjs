import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const IGNORE = new Set(['node_modules', '.git', '.github', 'dist', 'build', '.wrangler', 'apps', 'shared']);
const GTM_ID = 'GTM-YOURID'; // Replace with your live GTM container ID

const args = new Set(process.argv.slice(2));
const apply = args.has('--apply');

const headSnippet =
  `\n<!-- ConvRank Consent Mode v2 + GTM -->\n<script>\n` +
  `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}\n` +
  `gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",wait_for_update:500});\n` +
  `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({"gtm.start":new Date().getTime(),event:"gtm.js"});` +
  `var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!="dataLayer"?"&l="+l:"";` +
  `j.async=true;j.src="https://www.googletagmanager.com/gtm.js?id="+i+dl;f.parentNode.insertBefore(j,f);` +
  `})(window,document,"script","dataLayer","${GTM_ID}");\n</script>`;

const bodySnippet =
  `\n<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" ` +
  `height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;

let matched = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!IGNORE.has(entry.name)) walk(fullPath);
      continue;
    }
    if (!entry.name.endsWith('.html')) continue;

    let html = fs.readFileSync(fullPath, 'utf8');
    if (/GTM-[A-Z0-9]{5,10}|G-[A-Z0-9]{6,12}|googletagmanager\.com\/(gtm|gtag)\.js/i.test(html)) continue;
    if (!/<head[^>]*>/i.test(html)) continue;

    matched++;
    const rel = path.relative(ROOT, fullPath).replace(/\\/g, '/');
    console.log(`${apply ? '[PATCH]' : '[DRY]'} ${rel}`);
    if (!apply) continue;

    html = html.replace(/<head([^>]*)>/i, `<head$1>${headSnippet}`);
    if (/<body[^>]*>/i.test(html) && !/googletagmanager\.com\/ns\.html/i.test(html)) {
      html = html.replace(/<body([^>]*)>/i, `<body$1>${bodySnippet}`);
    }
    fs.writeFileSync(fullPath, html, 'utf8');
  }
}

walk(ROOT);
console.log(`Total matching files: ${matched}`);

