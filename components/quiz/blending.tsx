import type { CatalogEntry } from "@/lib/products";
import { deepTint } from "@/lib/color";
import { labelLetters } from "@/lib/label";
import { LabelMark } from "@/components/label-mark";

/** Durasi jeda. PRD 5.2 meminta sekitar 2 detik sebelum hasil muncul. */
export const BLEND_DURATION_MS = 2000;

/**
 * Jeda sebelum hasil. Huruf label varian pemenang jatuh satu per satu ke
 * tempatnya, persis susunan di botolnya, di atas warna variannya. Halaman hasil
 * dibuka dengan warna yang sama, jadi keduanya terbaca sebagai satu gerakan.
 */
export function Blending({ product }: { product: CatalogEntry }) {
  return (
    <div
      className="-mt-16 flex min-h-svh flex-col items-center justify-center gap-10 px-6 text-center"
      style={{ backgroundColor: deepTint(product.atmosphere.to) }}
    >
      <LabelMark
        animated
        letters={labelLetters(product.name, product.slug)}
        accent={product.juice}
        className="h-[min(46svh,24rem)] max-w-[min(100%,20rem)]"
      />
      <p role="status" className="font-semibold">
        Menyusun aromamu…
      </p>
    </div>
  );
}
