import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const files = fs.readdirSync(rootDir).filter((f) => f.startsWith('cfg_') && f.endsWith('.json')).sort();
const rows = [];
for (const f of files) {
  const buf = fs.readFileSync(path.join(rootDir, f));
  let n = 0;
  let keys = [];
  try {
    const d = JSON.parse(buf.toString('utf8'));
    n = Array.isArray(d) ? d.length : Object.keys(d).length;
    if (Array.isArray(d) && d[0] && typeof d[0] === 'object') keys = Object.keys(d[0]).slice(0, 8);
  } catch { n = -1; }
  rows.push({ file: f, rows: n, kb: Math.round(buf.length / 1024), keys: keys.join(',') });
}
console.log('file,rows,kb,keys');
for (const r of rows) console.log(`${r.file},${r.rows},${r.kb},"${r.keys}"`);
console.log(`\nTOTAL files=${rows.length} sizeKB=${rows.reduce((a, r) => a + r.kb, 0)}`);
