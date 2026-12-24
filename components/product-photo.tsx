import Image from "next/image";

import { cn } from "@/lib/utils";
import { deepTint } from "@/lib/color";
import { labelLetters } from "@/lib/label";
import type { Product } from "@/lib/products";
import { LabelMark } from "@/components/label-mark";

type Props = {
  product: Pick<Product, "slug" | "name" | "juice" | "atmosphere" | "photoUrl">;
  sizes: string;
  /** Muat paling awal. Hanya untuk foto terbesar di layar pertama. */
  preload?: boolean;
  /** Kosongkan bila nama varian sudah tertulis tepat di sebelahnya. */
  alt?: string;
  className?: string;
};

/**
 * Foto utama varian.
 *
 * Label tumpuknya selalu digambar di belakang foto. Ia terlihat selama foto
 * dimuat, dan menjadi gambar pengganti bagi varian yang belum punya foto.
 */
export function ProductPhoto({ product, sizes, preload, alt, className }: Props) {
  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ backgroundColor: deepTint(product.atmosphere.to) }}
    >
      <LabelMark
        letters={labelLetters(product.name, product.slug)}
        accent={product.juice}
        className="absolute inset-0 m-auto h-1/2 max-w-[60%] text-white/85"
      />
      {product.photoUrl ? (
        <Image
          src={product.photoUrl}
          alt={alt ?? `Botol parfum ${product.name}`}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover"
        />
      ) : null}
    </div>
  );
}
