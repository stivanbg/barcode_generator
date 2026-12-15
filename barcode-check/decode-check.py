# decode-check.py — reference-decode every fixture PNG with zxing-cpp
# and require an exact text match against the encoded input.
import json, sys
import zxingcpp
from PIL import Image

cases = json.load(open("expected.json"))
fails, passed = [], 0
for c in cases:
    img = Image.open(c["file"])
    results = zxingcpp.read_barcodes(img)
    hits = [r.text for r in results if r.format == zxingcpp.BarcodeFormat.Code128]
    if hits and all(h == c["text"] for h in hits) and len(hits) == 1:
        passed += 1
    else:
        fails.append({"file": c["file"], "expected": c["text"], "got": hits})

print(f"passed {passed}/{len(cases)}")
if fails:
    print("FAILURES:")
    for f in fails:
        print(" ", f)
    sys.exit(1)
print("ALL BARCODES DECODE CORRECTLY")
