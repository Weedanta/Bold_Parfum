import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

import { deepTint } from "@/lib/color";
import { LABEL_FONT_SIZE, labelLayout, labelLetters } from "@/lib/label";
import type { Product } from "@/lib/products";
import { renderImage } from "@/lib/render-image";
import { site } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };
/** JPEG, karena WhatsApp melewatkan foto di atas 600 KB dan versi PNG-nya sampai 1 MB. */
export const OG_CONTENT_TYPE = "image/jpeg";

const PHOTO_WIDTH = 520;
const EMBLEM_SIZE = 128;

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

/** Logo tanpa latar. PNG, karena JPEG tidak mengenal bagian yang tembus pandang. */
async function embedEmblem(size: number) {
  const png = await sharp(
    await readFile(path.join(process.cwd(), "public", "brand", "emblem.webp")),
  )
    .resize(size, size)
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

async function renderCard(...args: Parameters<typeof renderImage>) {
  const png = await renderImage(...args);
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer()))
    .jpeg({ quality: 84, chromaSubsampling: "4:4:4" })
    .toBuffer();
  const headers = new Headers(png.headers);
  headers.set("content-type", OG_CONTENT_TYPE);
  return new Response(new Uint8Array(jpeg), { headers });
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
  const [fonts, emblem, photo] = await Promise.all([
    brandFonts(),
    embedEmblem(EMBLEM_SIZE),
    product.photoUrl ? embedPhoto(product.photoUrl, PHOTO_WIDTH, OG_SIZE.height) : null,
  ]);

  return renderCard(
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
          <div style={{ display: "flex", alignItems: "center", fontSize: 44 }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- dirender Satori, bukan browser */}
            <img src={emblem} width={EMBLEM_SIZE} height={EMBLEM_SIZE} />
            <div style={{ display: "flex", marginLeft: 22 }}>{site.name}</div>
          </div>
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

/**
 * Kartu share bawaan: logo di antara dua foto. Logonya di tengah supaya tetap
 * utuh saat WhatsApp memotong pratinjaunya jadi kotak kecil.
 */
export async function siteOgImage(leftPhoto: string, rightPhoto: string) {
  const width = 350;
  const emblemSize = 300;
  const [fonts, emblem, left, right] = await Promise.all([
    brandFonts(),
    embedEmblem(emblemSize),
    embedPhoto(leftPhoto, width, OG_SIZE.height),
    embedPhoto(rightPhoto, width, OG_SIZE.height),
  ]);
  const side = (photo: string | null) => (
    <div style={{ display: "flex", width, height: OG_SIZE.height }}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- dirender Satori, bukan browser
        <img src={photo} width={width} height={OG_SIZE.height} />
      ) : null}
    </div>
  );

  return renderCard(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#000000",
          color: "#ffffff",
          fontFamily: "Bodoni",
        }}
      >
        {side(left)}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- dirender Satori, bukan browser */}
          <img src={emblem} width={emblemSize} height={emblemSize} />
          <div style={{ display: "flex", marginTop: 30, fontSize: 84, lineHeight: 1 }}>
            {site.name}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 20,
              fontFamily: "Jost",
              fontSize: 34,
              color: "#d6d6d6",
            }}
          >
            {site.tagline}
          </div>
        </div>
        {side(right)}
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
