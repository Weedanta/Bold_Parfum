/** Kecerahan relatif WCAG dari warna #rrggbb, 0 (hitam) sampai 1 (putih). */
function luminance([r, g, b]: number[]) {
  const [lr, lg, lb] = [r, g, b].map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

/** Batas atas supaya teks abu-abu (`--color-muted`) tetap di atas 7:1. */
const MAX_LUMINANCE = 0.035;

/**
 * Warna latar halaman varian, dijamin cukup gelap untuk teks putih.
 *
 * Warnanya dipilih bebas di panel admin, dan varian baru lahir dengan warna
 * bawaan yang terang. Yang sudah gelap dikembalikan apa adanya; yang terlalu
 * terang digelapkan tanpa mengubah rona.
 */
export function deepTint(hex: string): string {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!match) return "#121212";
  let rgb = match.slice(1).map((part) => Number.parseInt(part, 16));
  if (luminance(rgb) <= MAX_LUMINANCE) return hex.toLowerCase();
  while (luminance(rgb) > MAX_LUMINANCE) rgb = rgb.map((value) => value * 0.92);
  return `#${rgb.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;
}
