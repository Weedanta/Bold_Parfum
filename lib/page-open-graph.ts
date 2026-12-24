import type { Metadata } from "next";

import { site } from "@/lib/site";

/**
 * Data kartu share untuk halaman yang tidak punya `opengraph-image` sendiri.
 *
 * Next mengganti seluruh `openGraph` milik layout begitu halaman mengisi
 * `openGraph`, termasuk fotonya. Karena itu foto bawaan ditulis lagi di sini.
 */
export function pageOpenGraph(page: {
  title: string;
  description: string;
  url: string;
}): Metadata["openGraph"] {
  return {
    type: "website",
    locale: site.locale,
    siteName: site.name,
    ...page,
    title: `${page.title} | ${site.name}`,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${site.name}, ${site.tagline}`,
      },
    ],
  };
}
