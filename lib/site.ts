/**
 * Konfigurasi situs.
 *
 * `url` dipakai untuk kartu saat link dibagikan, sitemap, dan pesan WhatsApp,
 * jadi harus alamat yang benar-benar bisa dibuka. Setelah punya domain sendiri,
 * isi `NEXT_PUBLIC_SITE_URL` di Vercel lalu deploy ulang.
 */
export const site = {
  name: "The Bold",
  tagline: "Define Your Presence",
  description:
    "Temukan parfum The Bold yang cocok lewat empat pertanyaan singkat. Lihat wangi tiap varian dari semprotan pertama sampai jam terakhir, lalu pesan lewat WhatsApp.",

  url: process.env.NEXT_PUBLIC_SITE_URL || "https://bold-parfum.vercel.app",

  /** Format internasional tanpa tanda plus, dipakai wa.me */
  whatsappNumber: "6285969009330",

  /** Orang dan nomor yang sama dengan WhatsApp di atas, ditulis untuk dibaca. */
  contact: { name: "Bagus Andhika", phone: "0859-6900-9330" },

  /** Tempat jualan langsung, tampil di halaman Tentang. */
  places: [
    { name: "Car Free Day", detail: "Cari stan kami di area CFD." },
    { name: "Sambangan", detail: "Gang Durian." },
  ],

  /**
   * Username tanpa "@". Yang kosong otomatis tidak tampil di menu, footer, dan
   * data terstruktur. Username TikTok-nya memang tanpa huruf "e" di akhir.
   */
  social: {
    instagram: "thebold_fragranceofficial",
    tiktok: "the.bold.fragranc",
  },

  locale: "id_ID",
} as const;

/** Hanya akun yang username-nya sudah diisi. */
export const socialLinks = [
  { label: "Instagram", base: "https://www.instagram.com/", user: site.social.instagram as string },
  { label: "TikTok", base: "https://www.tiktok.com/@", user: site.social.tiktok as string },
]
  .filter(({ user }) => user !== "")
  .map(({ label, base, user }) => ({ label, handle: `@${user}`, href: base + user }));
