import Link from "next/link";

import { cn, formatIDR } from "@/lib/utils";
import { lowestPrice, type Product } from "@/lib/products";
import { ProductPhoto } from "@/components/product-photo";
import { StockBadge } from "@/components/stock-badge";
import { Badge } from "@/components/ui/badge";

type Props = {
  product: Product;
  className?: string;
  /** Tandai sebagai pilihan bulan ini. Hanya dipakai di beranda. */
  highlight?: boolean;
  preload?: boolean;
};

export function ProductCard({ product, className, highlight, preload }: Props) {
  return (
    <article className={cn("group relative", className)}>
      <ProductPhoto
        product={product}
        alt=""
        sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
        preload={preload}
        className="aspect-3/4"
      />

      <div className="pointer-events-none absolute top-2 left-2 flex flex-wrap gap-1.5 md:top-3 md:left-3">
        <StockBadge stock={product.stock} />
        {highlight ? <Badge variant="solid">Pilihan bulan ini</Badge> : null}
      </div>

      <div className="pt-3 pr-2">
        <h3 className="font-display text-lg leading-tight md:text-xl">
          <Link
            href={`/koleksi/${product.slug}`}
            className="underline-offset-4 group-hover:underline after:absolute after:inset-0"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">{product.family}</p>
        <p className="mt-1.5 text-sm font-semibold tabular-nums">
          <span className="font-normal text-muted">Mulai </span>
          {formatIDR(lowestPrice(product))}
        </p>
      </div>
    </article>
  );
}

/** Grid rapat seperti umpan foto: sela tipis, foto yang memisahkan varian. */
export function ProductGrid({ children, className }: React.ComponentProps<"ul">) {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-3 md:gap-x-3 md:gap-y-12 lg:grid-cols-4",
        className,
      )}
    >
      {children}
    </ul>
  );
}
