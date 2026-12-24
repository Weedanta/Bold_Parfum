import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

import { deepTint } from "@/lib/color";
import { LABEL_FONT_SIZE, labelLayout, labelLetters } from "@/lib/label";
import type { Product } from "@/lib/products";
import { renderImage } from "@/lib/render-image";
import { site } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const PHOTO_WIDTH = 520;

/** Satori hanya membaca TTF statis. Cara membuatnya ada di scripts/build-og-fonts.py. */
export async function brandFonts() {
  const dir = path.join(process.cwd(), "assets", "fonts");
  const [display, body] = await Promise.all([
    readFile(path.join(dir, "BodoniModa-Medium.ttf")),
    readFile(path.join(dir, "Jost-Regular.ttf")),
  ]);
  return [
    { name: "Bodoni", data: display, style: "normal" as const, weight: 400 as const },
    { name: "Jost", data: body, style: "normal" as const, weight: 500 as const },
  ];
}

/**
 * Foto sebagai JPEG tersemat, karena Satori tidak membaca WebP. Path berawalan
 * "/" ada di folder public, sisanya URL bucket. Null kalau fotonya tidak bisa
 * dibaca: kartu tetap jadi, hanya tanpa foto.
 */
async function embedPhoto(src: string, width: number, height: number) {
  try {
    const source = src.startsWith("/")
      ? await readFile(path.join(process.cwd(), "public", src))
      : Buffer.from(await (await fetch(src)).arrayBuffer());
    const jpeg = await sharp(source)
      .resize(width, height, { fit: "cover" })
      .jpeg({ quality: 86 })
      .toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Tumpukan huruf label. Satori tidak mengenal teks di dalam SVG, jadi memakai div. */
function LabelLetters({ product, height }: { product: Product; height: number }) {
  const layout = labelLayout(labelLetters(product.name, product.slug));
  const scale = height / layout.height;
  return (
    <div style={{ display: "flex", position: "relative", width: layout.width * scale, height }}>
      {layout.items.map((letter, index) => (
        <div
          key={index}
          style={{
            position: "absolute",
            left: letter.x * scale,
            top: letter.y * scale,
            fontSize: LABEL_FONT_SIZE * scale,
            lineHeight: 0.8,
            color: letter.accent ? product.juice : "#ffffff",
          }}
        >
          {letter.char}
        </div>
      ))}
    </div>
  );
}

/** Kartu share halaman varian dan hasil kuis: foto botol di kanan, nama di kiri. */
export async function productOgImage({
  product,
  caption,
  detail,
}: {
  product: Product;
  caption: string;
  detail: string;
}) {
  const [fonts, photo] = await Promise.all([
    brandFonts(),
    product.photoUrl ? embedPhoto(product.photoUrl, PHOTO_WIDTH, OG_SIZE.height) : null,
  ]);

  return renderImage(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: deepTint(product.atmosphere.to),
          color: "#ffffff",
          fontFamily: "Bodoni",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px 40px 56px 64px",
          }}
        >
          <div style={{ display: "flex", fontSize: 36 }}>{site.name}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontFamily: "Jost", fontSize: 30, color: "#d6d6d6" }}>
              {caption}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 14,
                // Nama dua kata seperti Midnight Tide harus tetap muat satu kolom.
                fontSize: product.name.length > 8 ? 88 : 116,
                lineHeight: 1,
              }}
            >
              {product.name}
            </div>
            <div style={{ display: "flex", marginTop: 26, fontFamily: "Jost", fontSize: 28 }}>
              {detail}
            </div>
          </div>
        </div>
        <div
          style={{
            width: PHOTO_WIDTH,
            height: OG_SIZE.height,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- dirender Satori, bukan browser
            <img src={photo} width={PHOTO_WIDTH} height={OG_SIZE.height} />
          ) : (
            <LabelLetters product={product} height={420} />
          )}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}

/** Kartu share bawaan: tiga foto dan kalimat yang sama dengan hero beranda. */
export async function siteOgImage(photos: string[]) {
  const width = OG_SIZE.width / photos.length;
  const [fonts, ...images] = await Promise.all([
    brandFonts(),
    ...photos.map((src) => embedPhoto(src, width, OG_SIZE.height)),
  ]);

  return renderImage(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#000000",
          color: "#ffffff",
          fontFamily: "Bodoni",
        }}
      >
        {images.map((image, index) =>
          image ? (
            // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- dirender Satori, bukan browser
            <img key={index} src={image} width={width} height={OG_SIZE.height} />
          ) : null,
        )}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: OG_SIZE.width,
            height: OG_SIZE.height,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "0 56px 48px",
            backgroundImage: "linear-gradient(to top, #000000 12%, transparent 62%)",
          }}
        >
          <div style={{ display: "flex", fontSize: 40 }}>{site.name}</div>
          <div style={{ display: "flex", marginTop: 10, fontSize: 92, lineHeight: 1 }}>
            {site.tagline}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
