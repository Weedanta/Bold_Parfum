import Image from "next/image";

import { cn } from "@/lib/utils";
import { deepTint } from "@/lib/color";
import { getProductGallery, type Product } from "@/lib/products";
import { ProductPhoto } from "@/components/product-photo";

/**
 * Seluruh foto varian, tanpa JavaScript.
 *
 * Di HP berupa deretan yang digeser; foto berikutnya sengaja mengintip di tepi
 * supaya terbaca bisa digeser. Di desktop semuanya terbentang sekaligus, jadi
 * tidak ada foto yang tersembunyi di balik tombol panah.
 */
export function ProductGallery({ product }: { product: Product }) {
  const media = getProductGallery(product);

  if (media.length <= 1 && media[0]?.type !== "video") {
    return (
      <ProductPhoto
        product={product}
        sizes="(min-width: 1024px) 58vw, 100vw"
        preload
        className="aspect-3/4 w-full lg:aspect-4/5"
      />
    );
  }

  const odd = media.length % 2 === 1;

  return (
    <ul
      tabIndex={0}
      aria-label={`Foto ${product.name}, ${media.length} gambar`}
      className="no-scrollbar -mx-[clamp(1rem,4vw,3rem)] flex snap-x snap-mandatory gap-2 overflow-x-auto px-[clamp(1rem,4vw,3rem)] [scroll-padding-inline:clamp(1rem,4vw,3rem)] lg:mx-0 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0"
    >
      {media.map((item, index) => {
        const wide = odd && index === 0;
        return (
          <li
            key={item.src}
            className={cn(
              "relative aspect-3/4 w-[86%] shrink-0 snap-start overflow-hidden sm:w-[58%] lg:w-auto",
              wide && "lg:col-span-2 lg:aspect-square",
            )}
            style={{ backgroundColor: deepTint(product.atmosphere.to) }}
          >
            {item.type === "video" ? (
              <video
                src={item.src}
                controls
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={`Video ${product.name}`}
                className="size-full object-cover"
              />
            ) : (
              <Image
                src={item.src}
                alt={`Botol parfum ${product.name}, foto ${index + 1} dari ${media.length}`}
                fill
                sizes={
                  wide
                    ? "(min-width: 1024px) 58vw, (min-width: 640px) 58vw, 86vw"
                    : "(min-width: 1024px) 29vw, (min-width: 640px) 58vw, 86vw"
                }
                preload={index === 0}
                // Bidang persegi memotong atas bawah; digeser naik supaya tutup botol utuh.
                className={cn("object-cover", wide && "lg:object-[50%_32%]")}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
