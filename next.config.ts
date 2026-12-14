import type { NextConfig } from "next";

/**
 * Host Supabase diambil dari env supaya konfigurasi ini tidak mengunci satu
 * proyek. Kalau env belum diisi, remotePatterns dibiarkan kosong: build tetap
 * jalan, hanya foto dari Storage yang belum bisa dioptimalkan.
 */
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  // Mengaktifkan `use cache`, yang dipakai getCatalog() di lib/catalog.ts.
  // Tanpa ini katalog akan diquery ulang pada setiap render halaman.
  cacheComponents: true,

  experimental: {
    // Unggahan galeri admin lewat Server Action: foto sampai 2 MB, video sampai
    // 10 MB, satu berkas per permintaan. Bawaan Next hanya 1 MB, yang diam-diam
    // menolak hampir semua foto produk. Sisa 1 MB untuk overhead multipart.
    serverActions: { bodySizeLimit: "11mb" },
    // proxy.ts berjalan di /admin/*, jadi body yang sama ikut disangga di sana.
    proxyClientMaxBodySize: "11mb",
  },

  images: {
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/object/public/product-photos/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
