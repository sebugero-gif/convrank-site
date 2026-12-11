const fs = require('fs');
const content = fs.readFileSync('page-6.csv', 'utf8');

function parseCSV(text) {
  let rows = [];
  let row = [];
  let inQuotes = false;
  let field = '';
  for (let i = 0; i < text.length; i++) {
    let c = text[i];
    let next = text[i+1];
    if (c === '"' && inQuotes && next === '"') {
      field += '"';
      i++;
    } else if (c === '"') {
      inQuotes = !inQuotes;
    } else if (c === ',' && !inQuotes) {
      row.push(field);
      field = '';
    } else if ((c === '\r' || c === '\n') && !inQuotes) {
      if (c === '\r' && next === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += c;
    }
  }
  if (field || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const rows = parseCSV(content);
const headers = rows[0];
const r1 = rows[1];
headers.forEach((h, idx) => {
  console.log(`[${idx}] ${h}: ${r1[idx] ? r1[idx].substring(0, 60) : 'undefined'} (len: ${r1[idx] ? r1[idx].length : 0})`);
});
