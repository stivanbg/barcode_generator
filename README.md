# 🏷️ Barcode Sheet — Code 128 labels & grids

> 🎯 **One self-contained HTML file.** Paste serial numbers → get print-ready
> Code 128 (ISO/IEC 15417) sheets. No install, no build, no network — open
> `barcode-labels.html` in any modern browser and print.

Made by the Borehamwood Team. 🇬🇧

---

## ✨ Features

- 🔢 **Code 128 encoder** — printable ASCII (32–126), auto Code Set B/C
  switching (pure-digit and 4+ digit runs encode at double density), Modulo-103
  checksum, single-path SVG bars so no hairline seams crack the pattern
- 📄 **Label layout** — one value per page, serial text sized to the full paper
  width, barcode sized to scan from a distance
- 🔲 **Barcode-grid layout** — bare barcodes tiled columns × rows to the sheet
  edge, max density, uniform cells sized to the longest value
- 🧈 **Spread to page** *(v4)* — keeps the packed grid density but evenly
  distributes rows/columns across the whole printable area
- 🏷️ **Serial text in grid** *(v3)* — each cell prints the value under its
  bars as ONE SVG with gray shading, so it survives "background graphics off"
  in the print dialog
- 📏 **Serial text size** *(v5)* — slider (1.5–6 mm) sets the serial font
  under each grid barcode; cells grow with it and the grid re-packs live
- ↕️ **Placement order** *(v5)* — fill the grid rows-first (left-to-right)
  or columns-first (top-to-bottom), picked on a visual icon selector
- 🎛️ **Per-layout presets** *(v5)* — page opens in label layout on A4
  landscape; switching to Barcode grid presets A4 portrait with Spread to
  page and Serial text ticked on (your other tweaks stick until you switch)
- 📝 **Captions** — `value<Tab>caption` (e.g. two columns pasted from Excel)
  or `value|caption` when typing by hand; the caption prints above the label
- 🔁 **Copies per value** — 1–99 copies of each barcode
- 📐 **Paper** — A4/A3, portrait & landscape; adjustable margin and sheet title
- 🎯 **ISO/IEC 15417 quiet zones** — 10 modules of white baked into every barcode
- 🖨️ **Print-perfect** — `@page` size/margins generated dynamically, only the
  paper prints, blank-page spill fixed via printable-box sizing
- ♿ **Live status readout** — counts, duplicates removed, warnings for
  auto-narrowed / too-long barcodes, per-line error list

## 🚀 Usage

1. 🖱️ Open `barcode-labels.html` in a browser (double-click — that's it)
2. 📋 Paste values, one per line; duplicates are always removed.
   `value<Tab>caption` adds a caption (label layout)
3. ⚙️ Pick a layout, paper and options — the preview updates live
4. 🖨️ Hit **Print sheet**; in the print dialog choose:
   margins **None** · scale **100%** · headers/footers **off**

## 🔢 Versioning

The page shows its version as a chip in the top-right corner (currently
**v6.0**). Bump the **minor** number on each refactor or tweak of
`barcode-labels.html`, and the **major** number on feature milestones.

## 📁 Repo layout

```
📦 barcode_generator
├─ 🏷️ barcode-labels.html   ← the app (this is the whole product)
├─ ✅ barcode-check/         ← encoder verification harness (see below)
│  ├─ gen-table.mjs          derive PATTERNS from JsBarcode BARS + Wikipedia cross-check
│  ├─ make-fixtures.mjs      render 84 fixture PNGs (dependency-free PNG writer)
│  ├─ decode-check.py        reference-decode every PNG with zxing-cpp
│  ├─ build.mjs              assemble template.html + verified core → ../barcode-labels.html
│  ├─ core.js / patterns.js  the encoder + pattern table under test
│  ├─ template.html          page shell with /*__CODE128_CORE__*/ placeholder
│  └─ png/ + expected.json   generated fixtures (reproducible via make-fixtures.mjs)
├─ 📄 LICENSE (MIT)
└─ 📖 README.md
```

## ✅ Verification harness

The barcode output isn't eyeballed — it's **machine-verified**. The same
encoder bytes that ship in the page are rasterized and decoded by a reference
scanner (zxing-cpp) with an exact-text requirement:

```bash
cd barcode-check
node gen-table.mjs       # 🧮 106 unique patterns, all cross-checked vs Wikipedia
node make-fixtures.mjs   # 🖼️ 84 fixture PNGs (24 fixed + 60 seeded-random cases)
python3 decode-check.py  # 🔍 "ALL BARCODES DECODE CORRECTLY" or exit 1
node build.mjs           # 🏗️ rebuild barcode-labels.html from template + verified core
```

📌 Requirements: Node.js; Python 3 with `pip install zxing-cpp pillow`.

⚠️ The shipped `barcode-labels.html` and the harness are kept in sync: if you
ever edit the encoder, edit `barcode-check/core.js` + `template.html`, re-run
the chain above, and commit the rebuilt page.

## 📄 License

[MIT](LICENSE) — free to use, modify and distribute.
