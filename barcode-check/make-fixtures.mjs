// make-fixtures.mjs — build the shipping core (patterns + encoder), then
// rasterize a battery of barcodes to PNG for decoding by the reference
// scanner (zxing-cpp). A minimal grayscale PNG writer, no dependencies.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import zlib from 'node:zlib';

const patterns = readFileSync('patterns.js', 'utf8');
const core = readFileSync('core.js', 'utf8');
writeFileSync('core-bundled.js', patterns + '\n' + core); // ← exact bytes shipped in the HTML

(0, eval)(readFileSync('core-bundled.js', 'utf8')); // indirect eval → globalThis

// Seeded RNG so the battery is reproducible.
let seed = 0x5eed;
const rand = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = (s) => s[Math.floor(rand() * s.length)];

const FIXED = [
  'A', '1', '12', '123', '1234', '12345', '1234567890', '0', '9',
  '0000000000', '2026-12-07', 'SN-0042/rev B', 'HELLO WORLD', 'aB3x9*@',
  'Item 128 (Box 4)', 'ZZ:99:AA:01', 'xYz-4567-qWeR', '  M3  ', 'UPPER lower 42',
  '50/50=100%', 'ID#2026!A?', 'c:d;e<f>g', 'Wikipedia', 'ABC-000-XYZ',
];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 -./:#@%&*+=?';
const RANDOM = [];
for (let i = 0; i < 60; i++) {
  const len = 1 + Math.floor(rand() * 38);
  let s = '';
  for (let k = 0; k < len; k++) s += pick(ALPHABET);
  RANDOM.push(s);
}
const CASES = [...FIXED, ...RANDOM];

// ── Minimal grayscale PNG writer ─────────────────────────────────────────
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};
function writePNG(path, w, h, px) { // px: Uint8Array of 0..255 gray values
  const raw = Buffer.alloc(h * (w + 1));
  for (let y = 0; y < h; y++) {
    raw[y * (w + 1)] = 0; // filter: none
    Buffer.from(px.buffer, px.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 0; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  writeFileSync(path, Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]));
}

// Rasterize: 2 px per module, 60 px tall, 10-module quiet zone each side.
const QUIET = 10, SCALE = 2, HEIGHT = 60;
mkdirSync('png', { recursive: true });
const expected = [];
CASES.forEach((text, i) => {
  const r = globalThis.encodeCode128(text);
  if (!r.ok) throw new Error(`encoder rejected ${JSON.stringify(text)}: ${r.error}`);
  let bits = '';
  [...r.widths].forEach((w, wi) => { bits += (wi % 2 ? '0' : '1').repeat(Number(w)); });
  const wMods = bits.length + QUIET * 2;
  const W = wMods * SCALE, px = new Uint8Array(W * HEIGHT).fill(255);
  for (let y = 0; y < HEIGHT; y++) {
    for (let m = 0; m < bits.length; m++) {
      if (bits[m] === '1') {
        for (let sx = 0; sx < SCALE; sx++) {
          const x = (QUIET + m) * SCALE + sx;
          px[y * W + x] = 0;
        }
      }
    }
  }
  const name = `t${String(i).padStart(3, '0')}.png`;
  writePNG(`png/${name}`, W, HEIGHT, px);
  expected.push({ file: `png/${name}`, text, widths: r.widths });
});
writeFileSync('expected.json', JSON.stringify(expected, null, 1));
const modules = expected.map(e => e.widths.length).reduce((a, b) => a + b, 0);
console.log(`OK: ${expected.length} PNGs written (total ${modules} modules)`);
