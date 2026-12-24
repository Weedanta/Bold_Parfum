import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import "./globals.css";
import { site } from "@/lib/site";

/**
 * Didone, sekeluarga dengan huruf pada label botol. Sumbu `opsz` membuat garis
 * halusnya menipis di judul besar dan menebal di ukuran kecil, jadi tetap anggun
 * tanpa hilang di layar ponsel.
 *
 * Kedua huruf disimpan di repo (subset latin dari Google Fonts, lisensi OFL),
 * supaya build tidak gagal saat Google Fonts tidak terjangkau.
 */
const bodoni = localFont({
  src: "../assets/fonts/BodoniModa-Variable.woff2",
  weight: "400 900",
  variable: "--font-bodoni",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const jost = localFont({
  src: "../assets/fonts/Jost-Variable.woff2",
  weight: "100 900",
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}, ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  category: "shopping",
  // Nomor di teks (harga, ml, jam) jangan diubah browser seluler jadi tautan telepon.
  formatDetection: { telephone: false, email: false, address: false },
  appleWebApp: { capable: true, title: site.name, statusBarStyle: "black-translucent" },
  // Isi lewat env setelah situs didaftarkan di Search Console.
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
  keywords: [
    "parfum premium",
    "parfum pria",
    "parfum wanita",
    "rekomendasi parfum",
    "kuis parfum",
    "signature scent",
    "The Bold",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: site.url,
    siteName: site.name,
    title: `${site.name}, ${site.tagline}`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name}, ${site.tagline}`,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
  colorScheme: "dark",
};

/**
 * Cangkang paling luar, sengaja tipis.
 *
 * Yang tersisa di sini hanya yang benar-benar berlaku untuk semua rute: tag html
 * dan body, font, dan metadata dasar. Kerangka situs (header, footer, keranjang)
 * pindah ke app/(site)/layout.tsx, sedangkan panel admin punya kerangkanya
 * sendiri di app/admin/. Keduanya rute yang berbeda sifatnya: satu etalase
 * publik, satu ruang kerja di balik login, dan tidak ada gunanya memaksa
 * keduanya berbagi navigasi.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${bodoni.variable} ${jost.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        {children}
      </body>
    </html>
  );
}
