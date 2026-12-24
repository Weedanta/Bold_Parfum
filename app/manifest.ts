import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

/**
 * Ikon manifest dilayani lewat rute di app/pwa-icon/[size], karena konvensi
 * icon.tsx hanya menghasilkan satu tag link dan tidak bisa menandai purpose.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name}, ${site.tagline}`,
    short_name: site.name,
    description: site.description,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "id",
    dir: "ltr",
    background_color: "#000000",
    theme_color: "#000000",
    categories: ["shopping", "lifestyle"],
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/maskable-512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Kuis aroma", short_name: "Kuis", url: "/kuis" },
      { name: "Koleksi parfum", short_name: "Koleksi", url: "/koleksi" },
    ],
  };
}
