import { brandFonts } from "@/lib/og";
import { renderImage } from "@/lib/render-image";

/**
 * Huruf "B" putih di atas hitam, dipakai semua ikon (favicon, apple touch icon,
 * ikon PWA). `maskable` memberi ruang aman di tiap sisi supaya huruf tidak
 * terpotong saat sistem operasi membulatkan ikon.
 */
export async function brandIcon(px: number, opts: { rounded?: boolean; maskable?: boolean } = {}) {
  return renderImage(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000000",
          color: "#ffffff",
          fontFamily: "Bodoni",
          fontSize: Math.round(px * (opts.maskable ? 0.55 : 0.78)),
          lineHeight: 1,
          borderRadius: opts.rounded ? Math.round(px * 0.18) : 0,
        }}
      >
        B
      </div>
    ),
    { width: px, height: px, fonts: await brandFonts() },
  );
}
