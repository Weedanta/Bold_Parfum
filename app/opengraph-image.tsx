import { OG_CONTENT_TYPE, OG_SIZE, siteOgImage } from "@/lib/og";
import { site } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = `${site.name}, ${site.tagline}`;

/** Kartu share bawaan, untuk beranda dan halaman tanpa kartu sendiri. */
export default function Image() {
  return siteOgImage([
    "/hero/crown.webp",
    "/hero/midnight-tide.webp",
    "/hero/midnight-siren.webp",
  ]);
}
