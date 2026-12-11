const fs = require('fs');
const path = require('path');

function parseCSV(text) {
  const rows = [];
  let row = [''];
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i + 1];
    if (c === '"') {
      if (inQuotes && next === '"') {
        row[row.length - 1] += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      row.push('');
    } else if ((c === '\r' || c === '\n') && !inQuotes) {
      if (c === '\r' && next === '\n') {
        i++;
      }
      rows.push(row);
      row = [''];
    } else {
      row[row.length - 1] += c;
    }
  }
  if (row.length > 1 || row[0] !== '') {
    rows.push(row);
  }
  return rows;
}

// 1. Get all HTML files in current folder
const allFiles = fs.readdirSync('.');
const htmlFiles = allFiles.filter(f => f.endsWith('.html') && !f.endsWith('.bak'));
console.log('=== ALL HTML FILES IN WORKSPACE (' + htmlFiles.length + ') ===');
console.log(htmlFiles);

// Identify non-tool HTML files
const nonToolHtml = ['app-shell-template.html', 'footer-snippet.html', 'header-snippet.html', 'terms.html', 'index.html'];
const toolHtmlFiles = htmlFiles.filter(f => !nonToolHtml.includes(f));
console.log('\n=== TOOL HTML FILES (' + toolHtmlFiles.length + ') ===');
console.log(toolHtmlFiles);

// 2. Parse pages 14-17
const pageFiles = ['page-14.csv', 'page-15.csv', 'page-16.csv', 'page-17.csv'];
const pageRows = [];
pageFiles.forEach(f => {
  if (fs.existsSync(f)) {
    const parsed = parseCSV(fs.readFileSync(f, 'utf8'));
    const headers = parsed[0];
    const templateIdIdx = headers.indexOf('Template ID');
    const appNameIdx = headers.indexOf('App Name');
    const fileNameIdx = headers.indexOf('File Name');
    const liveUrlIdx = headers.indexOf('Live URL');
    const categoryIdx = headers.indexOf('Category');
    const subCatIdx = headers.indexOf('Sub Category');
    const pageStatusIdx = headers.indexOf('Page Status');
    const metaTitleIdx = headers.indexOf('Meta Title'); // or in SEO Metadata
    for (let r = 1; r < parsed.length; r++) {
      const row = parsed[r];
      if (!row || row.length < 5) continue;
      pageRows.push({
        sourceFile: f,
        id: row[templateIdIdx],
        name: row[appNameIdx],
        fileName: row[fileNameIdx],
        liveUrl: row[liveUrlIdx],
        cat: row[categoryIdx],
        subCat: row[subCatIdx],
        status: row[pageStatusIdx],
        rawRow: row
      });
    }
  }
});

console.log('\n=== PAGE 14-17 TOOLS (' + pageRows.length + ') ===');
pageRows.forEach(p => {
  console.log(`[${p.sourceFile}] ID: ${p.id} | Name: "${p.name}" | File: "${p.fileName}" | URL: "${p.liveUrl}" | Status: "${p.status}"`);
});

// 3. Parse master-tools-only.csv
const masterParsed = parseCSV(fs.readFileSync('master-tools-only.csv', 'utf8'));
const masterHeaders = masterParsed[0];
const mIdIdx = masterHeaders.indexOf('Template ID');
const mNameIdx = masterHeaders.indexOf('App Name');
const mFileIdx = masterHeaders.indexOf('File Name');
const mUrlIdx = masterHeaders.indexOf('Live URL');
const mCatIdx = masterHeaders.indexOf('Category');
const mSubCatIdx = masterHeaders.indexOf('Sub Category');
const mStatusIdx = masterHeaders.indexOf('Page Status');

const masterTools = [];
for (let r = 1; r < masterParsed.length; r++) {
  const row = masterParsed[r];
  if (!row || row.length < 5 || !row[mNameIdx]) continue;
  masterTools.push({
    rowNum: r,
    id: row[mIdIdx],
    name: row[mNameIdx],
    fileName: row[mFileIdx],
    liveUrl: row[mUrlIdx],
    cat: row[mCatIdx],
    subCat: row[mSubCatIdx],
    status: row[mStatusIdx],
    rawRow: row
  });
}
console.log(`\n=== MASTER TOOLS TOTAL: ${masterTools.length} ===`);

// Cross check:
// A. For page-14 to page-17:
// Find matching in master-tools-only.csv, and find matching in toolHtmlFiles
console.log('\n=== CROSS-CHECK PAGES 14-17 ===');
pageRows.forEach(p => {
  const expectedHtmlFromUrl = p.liveUrl.replace('https://www.convrank.com/', '') + '.html';
  const expectedHtmlFromFile = p.fileName.replace(/\.index$/, '.html');
  const diskMatch = toolHtmlFiles.find(h => h === expectedHtmlFromUrl || h === expectedHtmlFromFile || h.includes(p.fileName.replace('.index', '')));
  
  // Find in master-tools-only
  const masterMatchById = masterTools.find(m => m.id === p.id);
  const masterMatchByName = masterTools.find(m => m.name.toLowerCase() === p.name.toLowerCase());
  const masterMatchByUrl = masterTools.find(m => m.liveUrl.toLowerCase() === p.liveUrl.toLowerCase());

  console.log(`\nTool: "${p.name}" (${p.id}) from ${p.sourceFile}:`);
  console.log(`  Live URL in CSV: ${p.liveUrl}`);
  console.log(`  File Name in CSV: ${p.fileName}`);
  console.log(`  Disk HTML found: ${diskMatch ? diskMatch : 'MISSING'}`);
  console.log(`  Master Match: ID match: ${masterMatchById ? masterMatchById.id + ' (' + masterMatchById.name + ')' : 'none'} | Name match: ${masterMatchByName ? masterMatchByName.id + ' (' + masterMatchByName.name + ')' : 'none'} | URL match: ${masterMatchByUrl ? masterMatchByUrl.id + ' (' + masterMatchByUrl.liveUrl + ')' : 'none'}`);
});

// B. Check which master-tools-only are built on disk
console.log('\n=== CHECK ALL 125 MASTER TOOLS AGAINST WORKSPACE HTML FILES ===');
const builtMasterTools = [];
const missingMasterTools = [];

masterTools.forEach(m => {
  const slugFromUrl = m.liveUrl.replace('https://www.convrank.com/', '').replace(/\/$/, '');
  const slugFromFile = m.fileName.replace(/\.index$/, '');
  const diskMatch = toolHtmlFiles.find(h => {
    const base = h.replace(/\.html$/, '');
    return base === slugFromUrl || base === slugFromFile;
  });
  if (diskMatch) {
    builtMasterTools.push({ tool: m, file: diskMatch, slugFromUrl, slugFromFile });
  } else {
    missingMasterTools.push({ tool: m, slugFromUrl, slugFromFile });
  }
});

console.log(`Built Master Tools: ${builtMasterTools.length}`);
builtMasterTools.forEach(b => {
  console.log(`  [BUILT] ${b.tool.id}: "${b.tool.name}" -> ${b.file} (CSV Status: ${b.tool.status})`);
});
console.log(`\nMissing Master Tools: ${missingMasterTools.length}`);

// C. Check if any tool HTML file on disk is NOT in master-tools-only
console.log('\n=== CHECK DISK HTML FILES AGAINST MASTER TOOLS ===');
toolHtmlFiles.forEach(h => {
  const base = h.replace(/\.html$/, '');
  const match = masterTools.find(m => {
    const slugFromUrl = m.liveUrl.replace('https://www.convrank.com/', '').replace(/\/$/, '');
    const slugFromFile = m.fileName.replace(/\.index$/, '');
    return slugFromUrl === base || slugFromFile === base;
  });
  if (!match) {
    console.log(`  [ORPHAN/UNKNOWN ON DISK] ${h} does not match any tool in master-tools-only.csv!`);
  } else {
    console.log(`  [OK] ${h} matches ${match.id} ("${match.name}")`);
  }
});

// D. Inspect site-shell.js references
console.log('\n=== SITE-SHELL.JS INSPECTION ===');
const siteShell = fs.readFileSync('site-shell.js', 'utf8');
// Check if any tool URLs or tool names appear in site-shell.js
const toolUrlsInShell = [];
masterTools.forEach(m => {
  const slug = m.liveUrl.replace('https://www.convrank.com/', '').replace(/\/$/, '');
  if (siteShell.includes(slug)) {
    toolUrlsInShell.push({ id: m.id, name: m.name, slug });
  }
});
console.log(`Tool slugs mentioned in site-shell.js: ${toolUrlsInShell.length}`);
toolUrlsInShell.forEach(t => console.log(`  Found: ${t.id} - ${t.slug}`));


