/**
 * Konfigurasi situs.
 *
 * PLACEHOLDER: `url` fallback masih nilai sementara bila `NEXT_PUBLIC_SITE_URL`
 * belum diisi. Ganti sebelum situs dipublikasikan. Lihat spec bagian 2.
 */
export const site = {
  name: "The Bold",
  tagline: "Define Your Presence",
  description:
    "Temukan parfum The Bold yang cocok lewat empat pertanyaan singkat. Lihat wangi tiap varian dari semprotan pertama sampai jam terakhir, lalu pesan lewat WhatsApp.",

  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://theboldparfum.com",

  /** Format internasional tanpa tanda plus, dipakai wa.me */
  whatsappNumber: "6285969009330",

  /**
   * Isi dengan alamat lengkap, misalnya "https://instagram.com/namaakun".
   *
   * Dikosongkan karena @theboldparfum tidak ditemukan di Instagram maupun TikTok
   * saat diperiksa. Yang kosong otomatis tidak tampil di menu, footer, dan data
   * terstruktur, jadi tidak ada tautan mati.
   */
  social: {
    instagram: "",
    tiktok: "",
  },

  locale: "id_ID",
} as const;

/** Hanya akun yang alamatnya sudah diisi. */
export const socialLinks = [
  { label: "Instagram", href: site.social.instagram as string },
  { label: "TikTok", href: site.social.tiktok as string },
].filter((link) => link.href !== "");
