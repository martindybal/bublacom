"""Rebuild web fonts from the original Inter and Poppins files, not from an existing subset.

Run only when changing typefaces or adding new scripts to the site.
The original fonts are in public/fonts in commit 4a80124.

    python -m pip install "fonttools[woff]==4.69.1"
    python scripts/subset-fonts.py path/to/original/public/fonts
"""

import argparse
from html import unescape
from io import BytesIO
from pathlib import Path
from unicodedata import normalize

from fontTools import subset
from fontTools.ttLib import TTFont


ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "public" / "fonts"


def characters():
    # Include letters beyond today's text so future edits to the Czech site,
    # customer names and prices don't require regenerating the fonts.
    codepoints = {
        *range(0x20, 0x180),  # Basic Latin, Latin-1 and Latin Extended-A
        *range(0x218, 0x21C), 0x2BB, 0x2BC, 0x2C6, 0x2DA, 0x2DC,
        *range(0x1E80, 0x1E86), 0x1E9E, 0x1EF2, 0x1EF3,
        *range(0x2000, 0x2070),  # Punctuation and spaces
        *range(0x20A0, 0x20D0),  # Currency
        0x2122, 0x2126, *range(0x2190, 0x219A),
        0x2212, 0x2215, 0x2260, 0x2264, 0x2265,
    }
    for path in (ROOT / "src").rglob("*"):
        if path.suffix in {".astro", ".json", ".ts", ".js", ".css"}:
            codepoints.update(map(ord, unescape(path.read_text(encoding="utf-8"))))
    text = "".join(map(chr, sorted(codepoints)))
    text += text.upper() + text.lower()
    return set(map(ord, text + normalize("NFD", text)))


def build_font(source, required):
    font = TTFont(source, recalcTimestamp=False)
    supported = required.intersection(font.getBestCmap())
    options = subset.Options()
    # Keep embedded copyright and OFL license information.
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14, 16, 17]
    options.drop_tables.append("FFTM")
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=supported)
    subsetter.subset(font)
    buf = BytesIO()
    font.save(buf)
    # Validate the resulting WOFF2 before replacing its published copy.
    check = TTFont(BytesIO(buf.getvalue()))
    if supported.difference(check.getBestCmap()):
        raise ValueError(f"{source.name}: missing characters")
    return buf.getvalue()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path)
    args = parser.parse_args()
    if args.originals.resolve() == DEST:
        parser.error("Pass a separate directory containing the original fonts")
    required = characters()
    for family in ("inter", "poppins"):
        for path in sorted((DEST / family).glob("*.woff2")):
            original = args.originals / family / path.name
            data = build_font(original, required)
            path.write_bytes(data)
            print(f"{path.name}: {original.stat().st_size} -> {len(data)} bytes")
