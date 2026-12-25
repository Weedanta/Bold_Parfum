import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

/**
 * Semua ikon dibuat scripts/build-logo.py dari logo asli.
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
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Kuis aroma", short_name: "Kuis", url: "/kuis" },
      { name: "Koleksi parfum", short_name: "Koleksi", url: "/koleksi" },
    ],
  };
}
