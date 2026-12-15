// ── Code 128 encoder (pure, DOM-free) ────────────────────────────────────
// Encodes printable ASCII (32–126) using Code Set B, switching to Set C
// for digit runs of 4+ to halve their width. Returns bar/space module
// widths suitable for rendering as vector SVG.
const START_B = 104;
const START_C = 105;
const CODE_B = 100;
const CODE_C = 99;
const STOP = 106;

function encodeCode128(text) {
  if (typeof text !== 'string' || !text.length) {
    return { ok: false, error: 'Empty value' };
  }
  for (const ch of text) {
    const c = ch.codePointAt(0);
    if (c < 32 || c > 126) {
      return { ok: false, error: 'Not encodable (ASCII 32–126 only): ' + JSON.stringify(ch) };
    }
  }
  const digitRun = (from) => {
    let j = from;
    while (j < text.length && text[j] >= '0' && text[j] <= '9') j++;
    return j - from;
  };
  const codes = [];
  let inC = false;
  let pos = 0;
  if (/^[0-9]+$/.test(text) && text.length >= 4) {
    codes.push(START_C); // pure-digit value: start directly in Set C
    inC = true;
  } else {
    codes.push(START_B);
  }
  while (pos < text.length) {
    if (inC) {
      const run = digitRun(pos);
      if (run >= 2) {
        codes.push(Number(text[pos]) * 10 + Number(text[pos + 1]));
        pos += 2;
      } else {
        codes.push(CODE_B); // lone digit: fall back to Set B
        inC = false;
      }
    } else {
      const run = digitRun(pos);
      if (run >= 4) { codes.push(CODE_C); inC = true; }
      else { codes.push(text.charCodeAt(pos) - 32); pos++; }
    }
  }
  // Checksum: start value plus each symbol weighted by its 1-based position.
  let sum = codes[0];
  for (let i = 1; i < codes.length; i++) sum += codes[i] * i;
  codes.push(sum % 103);
  // Module widths: each symbol's pattern, then the stop pattern.
  let widths = '';
  for (const c of codes) widths += PATTERNS[c];
  widths += PATTERNS[STOP];
  return { ok: true, codes, widths };
}
