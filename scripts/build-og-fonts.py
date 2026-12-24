"""Membuat ulang font untuk kartu share dan ikon.

Satori (mesin di balik next/og) hanya membaca TTF/OTF statis, sedangkan situs
memakai woff2 dari next/font. Skrip ini mengambil sumber yang sama dari Google
Fonts. Jalankan hanya kalau huruf di app/layout.tsx berubah.

    pip install fonttools
    python scripts/build-og-fonts.py
"""

import urllib.request
from pathlib import Path

from fontTools import subset, ttLib
from fontTools.varLib import instancer

OUT = Path(__file__).resolve().parent.parent / "assets" / "fonts"
SOURCE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
DISPLAY_URL = SOURCE + "bodonimoda/BodoniModa%5Bopsz%2Cwght%5D.ttf"
BODY_URL = SOURCE + "jost/Jost%5Bwght%5D.ttf"

# Latin dasar, Latin-1, dan tanda baca.
UNICODES = [*range(0x20, 0x7F), *range(0xA0, 0x180), 0x2013, 0x2014, 0x2019, 0x201C, 0x201D, 0x2026]


def save(font: ttLib.TTFont, name: str) -> None:
    options = subset.Options(layout_features=["kern", "liga", "ccmp", "locl", "mark"])
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=UNICODES)
    subsetter.subset(font)
    font.save(OUT / name)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    source = OUT / "source.ttf"

    urllib.request.urlretrieve(DISPLAY_URL, source)
    display = ttLib.TTFont(source)
    # opsz 28: garis halus masih terlihat setelah kartu dikecilkan di WhatsApp.
    instancer.instantiateVariableFont(display, {"opsz": 28, "wght": 500}, inplace=True)
    save(display, "BodoniModa-Medium.ttf")

    urllib.request.urlretrieve(BODY_URL, source)
    body = ttLib.TTFont(source)
    instancer.instantiateVariableFont(body, {"wght": 400}, inplace=True)
    save(body, "Jost-Regular.ttf")

    source.unlink()
    print("assets/fonts diperbarui")


if __name__ == "__main__":
    main()
