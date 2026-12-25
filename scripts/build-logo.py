"""Membuat semua berkas logo dari satu gambar asli, assets/brand/logo.jpg.

Jalankan dari akar proyek kalau gambar logonya diganti:

    pip install pillow numpy contourpy
    python scripts/build-logo.py

Hasilnya:
  public/brand/emblem.webp   emblem tanpa latar, untuk header, footer, kartu share
  public/brand/icon-*.png    ikon saat situs dipasang di layar utama HP
  app/apple-icon.png         ikon layar utama iPhone
  app/icon.svg, favicon.ico  versi datar untuk tab browser, seperti di foto profil IG

Versi datar dipakai di ukuran 16 sampai 48 piksel karena kilau logamnya berubah
jadi bercak abu-abu di sana.
"""

from pathlib import Path

import numpy as np
from contourpy import contour_generator
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets" / "brand" / "logo.jpg"
BRAND = ROOT / "public" / "brand"
APP = ROOT / "app"

SCALE = 4
# Kotak di sekitar emblem pada gambar asli, dalam piksel.
BOX = (150, 295, 715, 850)
# Tiga titik di dalam BOX: bidang perak, lubang huruf, dan batang huruf B.
DISC, COUNTER, STEM = (300, 450), (370, 190), (325, 250)
DARK = 118


def spans(mask):
    """Mengisi tiap baris dari tepi kiri sampai kanan. Cukup karena emblemnya cembung."""
    filled = np.zeros_like(mask)
    for i, row in enumerate(mask):
        found = np.flatnonzero(row)
        if found.size:
            filled[i, found[0] : found[-1] + 1] = True
    return filled


def hull(mask):
    return spans(mask) & spans(mask.T).T


def region(mask, point):
    """Bagian mask yang tersambung dengan satu titik."""
    image = Image.fromarray((mask * 255).astype("uint8")).copy()
    ImageDraw.floodfill(image, point, 128)
    result = np.asarray(image) == 128
    assert result.any() and mask[point[1], point[0]], f"titik {point} meleset"
    return result


def smooth(mask, radius):
    image = Image.fromarray((mask * 255).astype("uint8"))
    return np.asarray(image.filter(ImageFilter.GaussianBlur(radius))) / 255


def simplify(points, tolerance):
    """Ramer-Douglas-Peucker."""
    if len(points) < 3:
        return points
    start, end = points[0], points[-1]
    line = end - start
    length = np.hypot(*line)
    offset = points - start
    distance = (
        np.abs(line[0] * offset[:, 1] - line[1] * offset[:, 0]) / length
        if length
        else np.hypot(*offset.T)
    )
    far = int(distance.argmax())
    if distance[far] <= tolerance:
        return np.array([start, end])
    return np.vstack(
        [simplify(points[: far + 1], tolerance)[:-1], simplify(points[far:], tolerance)]
    )


def outlines(mask, radius=3):
    lines = contour_generator(z=smooth(mask, radius)).lines(0.5)
    return [simplify(line, 0.35) for line in lines if len(line) > 60]


source = Image.open(SOURCE).convert("RGB")
big = source.resize((source.width * SCALE, source.height * SCALE), Image.LANCZOS)
big = big.crop(tuple(value * SCALE for value in BOX))
light = np.asarray(big.convert("L"))

# Emblem tanpa latar -----------------------------------------------------------
edge = smooth(hull(light < 120), 5) > 0.55
alpha = Image.fromarray((smooth(edge, 3) * 255).astype("uint8"))
emblem = big.convert("RGBA")
emblem.putalpha(alpha)
left, top, right, bottom = alpha.getbbox()
half = max(right - left, bottom - top) / 2 + SCALE
cx, cy = (left + right) / 2, (top + bottom) / 2
emblem = emblem.crop(tuple(int(v) for v in (cx - half, cy - half, cx + half, cy + half)))

BRAND.mkdir(parents=True, exist_ok=True)
emblem.resize((512, 512), Image.LANCZOS).save(BRAND / "emblem.webp", quality=88, method=6)


def app_icon(size, share):
    """Emblem di atas hitam, warna dasar situs. `share` = lebar emblem terhadap ikon."""
    icon = Image.new("RGB", (size, size), "black")
    width = round(size * share)
    mark = emblem.resize((width, width), Image.LANCZOS)
    icon.paste(mark, ((size - width) // 2,) * 2, mark)
    return icon


app_icon(192, 0.9).save(BRAND / "icon-192.png", optimize=True)
app_icon(512, 0.9).save(BRAND / "icon-512.png", optimize=True)
# Sistem memotong ikon ini jadi lingkaran, jadi isinya harus muat di 80% tengah.
app_icon(512, 0.7).save(BRAND / "icon-maskable-512.png", optimize=True)
app_icon(180, 0.9).save(APP / "apple-icon.png", optimize=True)

# Versi datar ------------------------------------------------------------------
flat = np.asarray(big.convert("L").resize((big.width // 2, big.height // 2), Image.LANCZOS))
at = lambda point: (point[0] * 2, point[1] * 2)
silver = region(flat >= DARK, at(DISC))
counter = region(flat >= DARK, at(COUNTER))
disc = hull(silver)
letter = region(disc & ~silver & ~counter, at(STEM))
body = hull(flat < 120)

shapes = [("#000", outlines(body)), ("#fff", outlines(disc)), ("#000", outlines(letter))]
everything = np.vstack(shapes[0][1])
low, high = everything.min(axis=0), everything.max(axis=0)
unit = 100 / (high - low).max()
shift = (100 - (high - low) * unit) / 2 - low * unit


def path(lines):
    parts = []
    for line in lines:
        points = np.round(line[:-1] * unit + shift, 2)
        parts.append("M" + "L".join(f"{x:g} {y:g}" for x, y in points) + "Z")
    return "".join(parts)


(APP / "icon.svg").write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
    + "".join(f'<path fill="{fill}" fill-rule="evenodd" d="{path(lines)}"/>' for fill, lines in shapes)
    + "</svg>\n",
    encoding="utf-8",
    newline="\n",
)

canvas = Image.new("RGBA", (1536, 1536), (0, 0, 0, 0))
draw = ImageDraw.Draw(canvas)
for fill, lines in shapes:
    # Garis terpanjang adalah tepi luar, sisanya lubang di dalam huruf.
    for index, line in enumerate(sorted(lines, key=len, reverse=True)):
        color = fill if index == 0 else "#fff"
        draw.polygon([tuple(p) for p in (line * unit + shift) * 15.36], fill=color)
canvas.resize((48, 48), Image.LANCZOS).save(APP / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

for file in [*sorted(BRAND.iterdir()), APP / "apple-icon.png", APP / "icon.svg", APP / "favicon.ico"]:
    print(f"{file.relative_to(ROOT)}  {file.stat().st_size / 1024:.1f} KB")
