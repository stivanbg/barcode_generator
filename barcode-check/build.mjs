// build.mjs — assemble the final self-contained HTML:
// template.html + patterns.js + core.js (verified bytes) → ../barcode-labels.html
import { readFileSync, writeFileSync } from 'node:fs';

const template = readFileSync('template.html', 'utf8');
const core = readFileSync('core-bundled.js', 'utf8'); // patterns.js + core.js, exactly what passed decoding

if (!template.includes('/*__CODE128_CORE__*/')) throw new Error('placeholder missing in template');
const out = template.replace('/*__CODE128_CORE__*/', () => core);

// Sanity: the shipped script must define encodeCode128 and round-trip one value.
const m = out.match(/<script>\s*([\s\S]*?)\s*<\/script>/);
(0, eval)(m[1]);
const t = globalThis.encodeCode128('AST-2026-0001');
if (!t.ok || t.codes[0] !== 104) throw new Error('shipped encoder smoke test failed');

writeFileSync('../barcode-labels.html', out);
console.log('OK: ../barcode-labels.html written,', out.length, 'bytes; encoder smoke test passed (START_B)');
