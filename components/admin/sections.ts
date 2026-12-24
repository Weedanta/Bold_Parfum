/** Bagian form edit. Modul biasa, karena dibaca halaman server dan form client. */
export const SECTIONS = [
  { id: "jual", label: "Harga dan stok" },
  { id: "foto", label: "Foto" },
  { id: "info", label: "Nama dan cerita" },
  { id: "wangi", label: "Wangi" },
  { id: "kuis", label: "Kecocokan kuis" },
  { id: "tampilan", label: "Warna dan urutan" },
  { id: "hapus", label: "Hapus varian" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
