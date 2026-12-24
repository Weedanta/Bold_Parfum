import type { ReactElement } from "react";
import { ImageResponse } from "next/og";
import sharp from "sharp";

type Options = ConstructorParameters<typeof ImageResponse>[1];

const SVG_LOADER = { operation: ["VipsForeignLoadSvg"] };
let rendering = 0;

/**
 * ImageResponse yang tetap jalan setelah pengoptimal gambar Next aktif.
 *
 * next/og menggambar SVG lalu mengubahnya jadi PNG lewat sharp. Pengoptimal
 * gambar Next memakai sharp yang sama dan memblokir pembaca SVG untuk seluruh
 * proses, jadi setelah satu foto dioptimalkan semua ikon dan kartu share gagal
 * dengan "unsupported image format".
 *
 * Pembacanya dibuka hanya selama kartu dirender, lalu ditutup lagi, supaya
 * pengaman bawaan Next untuk gambar kiriman tetap berlaku.
 */
export async function renderImage(element: ReactElement, options: Options): Promise<Response> {
  rendering += 1;
  sharp.unblock(SVG_LOADER);
  try {
    const image = new ImageResponse(element, options);
    return new Response(await image.arrayBuffer(), { headers: image.headers });
  } finally {
    rendering -= 1;
    if (rendering === 0) sharp.block(SVG_LOADER);
  }
}
