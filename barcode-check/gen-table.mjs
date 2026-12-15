// gen-table.mjs — derive the Code 128 width-pattern table from JsBarcode's
// canonical BARS array (github.com/lindell/JsBarcode, MIT), with invariant
// checks, then cross-check every pattern against Wikipedia's table.
import { readFileSync, writeFileSync } from 'node:fs';

const src = readFileSync('jsbarcode-constants.js', 'utf8');
const m = src.match(/export const BARS = \[([\s\S]*?)\];/);
if (!m) throw new Error('BARS array not found in source');
const nums = m[1].split(',').map(s => parseInt(s.trim(), 10)).filter(n => Number.isFinite(n));
if (nums.length !== 107) throw new Error(`expected 107 patterns, got ${nums.length}`);

// Run-length encode each pattern into bar/space widths (bar first).
// The entries are decimal literals whose digits are the module bits —
// use the digit string, not toString(2).
const widths = nums.map((n, i) => {
  const bits = String(n);
  const want = i === 106 ? 13 : 11; // stop pattern carries the 2-module termination bar
  if (bits.length !== want) throw new Error(`pattern ${i}: ${bits.length} bits, want ${want}`);
  let out = '';
  let run = 1;
  for (let k = 1; k <= bits.length; k++) {
    if (k < bits.length && bits[k] === bits[k - 1]) run++;
    else { out += run; run = 1; }
  }
  return out;
});

// Invariants: 106 unique data/start patterns, each summing to 11 modules.
const uniq = new Set(widths.slice(0, 106));
if (uniq.size !== 106) throw new Error('duplicate patterns in table');
for (let i = 0; i < 106; i++) {
  const s = [...widths[i]].reduce((a, c) => a + Number(c), 0);
  if (s !== 11) throw new Error(`pattern ${i} ("${widths[i]}") sums to ${s}, not 11`);
}
const stop = widths[106];
if (stop !== '2331112') throw new Error(`unexpected stop pattern: ${stop}`);

// Cross-check against Wikipedia (all 106 + the stop's first six widths).
const wiki = new Set(readFileSync('wiki-patterns.txt', 'utf8').trim().split('\n'));
let missing = [];
for (const w of widths.slice(0, 106)) if (!wiki.has(w)) missing.push(w);
if (!wiki.has(stop.slice(0, 6))) missing.push(stop + ' (stop prefix)');
if (missing.length) throw new Error('patterns NOT found on Wikipedia: ' + missing.join(', '));
const extras = [...wiki].filter(w => !new Set(widths).has(w));
console.log(`OK: 106 unique patterns (all on Wikipedia too) + stop ${stop}`);
console.log(`Wikipedia extras not in our table (expected: examples/derived codes): ${extras.join(', ')}`);

// Emit the table as a classic script snippet for inlining into the HTML.
const body = widths.slice(0, 106).map((w, i) =>
  `  "${w}",${i % 6 === 5 ? '' : ''}`).join('\n');
writeFileSync('patterns.js',
  `// Code 128 symbol patterns — run-length bar/space widths (bar first),\n` +
  `// derived from JsBarcode's canonical BARS table (MIT) and cross-checked\n` +
  `// against Wikipedia. Indices 0–102: data symbols; 103–105: START A/B/C;\n` +
  `// 106: STOP (13 modules, includes the 2-module termination bar).\n` +
  `const PATTERNS = [\n${body}\n  "2331112" // 106 STOP\n];\n`);
console.log('patterns.js written');
