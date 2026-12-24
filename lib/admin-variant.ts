/**
 * Bagian panel admin yang murni logika, dipisah supaya bisa diuji tanpa Next
 * maupun Supabase.
 */

export type Completeness = {
  hasPhoto: boolean;
  story: string;
  family: string;
  noteCount: number;
  traitCount: number;
};

/** Yang belum diisi, beserta bagian form tempat mengisinya. */
export function missingParts(variant: Completeness) {
  return [
    variant.hasPhoto ? null : { label: "foto", section: "foto" },
    variant.story.trim() && variant.family.trim()
      ? null
      : { label: "cerita dan jenis wangi", section: "info" },
    variant.noteCount > 0 ? null : { label: "bahan wangi", section: "wangi" },
    variant.traitCount > 0 ? null : { label: "kecocokan kuis", section: "kuis" },
  ].filter((part) => part !== null);
}

/** Kode berikutnya setelah yang terbesar: TB-01, TB-15 menjadi TB-16. */
export function nextCode(codes: string[]) {
  const numbers = codes.map((code) => Number(/(\d+)\s*$/.exec(code)?.[1] ?? 0));
  return `TB-${String(Math.max(0, ...numbers) + 1).padStart(2, "0")}`;
}

/** "Rêve d'Or" menjadi "reve-d-or", dipakai sebagai alamat halaman varian. */
export function toSlug(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** "Rp 149.000" atau "149000" menjadi 149000. Kosong berarti tidak dijual. */
export function parseRupiah(value: string): number | null {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : null;
}
