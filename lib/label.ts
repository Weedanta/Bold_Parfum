/**
 * Susunan huruf pada label botol.
 *
 * Di botol aslinya nama varian tidak ditulis mendatar: hurufnya ditumpuk zigzag
 * dan saling mengunci, sebagian huruf dilepas (ÉCLAT jadi E-L-C-T), dan tepat
 * satu huruf diberi warna. Fungsi murni di sini menurunkan susunan itu, dipakai
 * komponen React maupun kartu OG.
 */

/** Huruf yang benar-benar tercetak di botol, dibaca dari foto produknya. */
const PRINTED: Record<string, string> = {
  eclat: "ELCT",
  ether: "ETR",
  reve: "RVE",
  twist: "TWST",
  ultra: "ULTR",
  visionary: "VS",
  voyage: "VY",
};

export type LabelLetter = { char: string; x: number; y: number; accent: boolean };

export const LABEL_FONT_SIZE = 100;
const COLUMN = 58;
const ROW = 46;

/** Varian baru tanpa susunan khusus: inisial tiap kata, atau huruf depannya. */
export function labelLetters(name: string, slug?: string): string {
  if (slug && PRINTED[slug]) return PRINTED[slug];
  const words = name
    .normalize("NFD")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .toUpperCase()
    .split(" ")
    .filter(Boolean);
  if (words.length > 1) return words.map((word) => word[0]).join("").slice(0, 4);
  return (words[0] ?? "B").slice(0, 5);
}

export function labelLayout(letters: string) {
  const chars = [...letters];
  const accentAt = chars.length > 2 ? Math.floor(chars.length / 2) : chars.length - 1;
  const items: LabelLetter[] = chars.map((char, index) => ({
    char,
    x: index % 2 === 1 ? COLUMN : 0,
    y: index * ROW,
    accent: index === accentAt,
  }));
  return {
    items,
    width: COLUMN + LABEL_FONT_SIZE,
    height: (chars.length - 1) * ROW + LABEL_FONT_SIZE * 0.8,
  };
}
