// Code 128 symbol patterns — run-length bar/space widths (bar first),
// derived from JsBarcode's canonical BARS table (MIT) and cross-checked
// against Wikipedia. Indices 0–102: data symbols; 103–105: START A/B/C;
// 106: STOP (13 modules, includes the 2-module termination bar).
const PATTERNS = [
  "212222",
  "222122",
  "222221",
  "121223",
  "121322",
  "131222",
  "122213",
  "122312",
  "132212",
  "221213",
  "221312",
  "231212",
  "112232",
  "122132",
  "122231",
  "113222",
  "123122",
  "123221",
  "223211",
  "221132",
  "221231",
  "213212",
  "223112",
  "312131",
  "311222",
  "321122",
  "321221",
  "312212",
  "322112",
  "322211",
  "212123",
  "212321",
  "232121",
  "111323",
  "131123",
  "131321",
  "112313",
  "132113",
  "132311",
  "211313",
  "231113",
  "231311",
  "112133",
  "112331",
  "132131",
  "113123",
  "113321",
  "133121",
  "313121",
  "211331",
  "231131",
  "213113",
  "213311",
  "213131",
  "311123",
  "311321",
  "331121",
  "312113",
  "312311",
  "332111",
  "314111",
  "221411",
  "431111",
  "111224",
  "111422",
  "121124",
  "121421",
  "141122",
  "141221",
  "112214",
  "112412",
  "122114",
  "122411",
  "142112",
  "142211",
  "241211",
  "221114",
  "413111",
  "241112",
  "134111",
  "111242",
  "121142",
  "121241",
  "114212",
  "124112",
  "124211",
  "411212",
  "421112",
  "421211",
  "212141",
  "214121",
  "412121",
  "111143",
  "111341",
  "131141",
  "114113",
  "114311",
  "411113",
  "411311",
  "113141",
  "114131",
  "311141",
  "411131",
  "211412",
  "211214",
  "211232",
  "2331112" // 106 STOP
];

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
