import { notFound } from "next/navigation";

import { getCatalog, getProductBySlug } from "@/lib/catalog";
import { lowestPrice } from "@/lib/products";
import { formatIDR } from "@/lib/utils";
import { OG_CONTENT_TYPE, OG_SIZE, productOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Kartu varian parfum The Bold";

export async function generateStaticParams() {
  return (await getCatalog()).map((product) => ({ slug: product.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return productOgImage({
    product,
    caption: `Parfum ${product.category}`,
    detail: `${product.family}. Mulai ${formatIDR(lowestPrice(product))}`,
  });
}
