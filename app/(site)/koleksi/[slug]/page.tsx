import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatIDR } from "@/lib/utils";
import { deepTint } from "@/lib/color";
import { site } from "@/lib/site";
import {
  CATEGORY_LABELS,
  lowestPrice,
  type Product,
  type Stock,
} from "@/lib/products";
import { getCatalog, getProductBySlug } from "@/lib/catalog";
import { Badge } from "@/components/ui/badge";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchase } from "@/components/product-purchase";
import { ProductFacts } from "@/components/product-facts";
import { ScentTimeline } from "@/components/scent-timeline";
import { ProductCard, ProductGrid } from "@/components/product-card";

const SCHEMA_STOCK: Record<Stock, string> = {
  tersedia: "https://schema.org/InStock",
  preorder: "https://schema.org/PreOrder",
  kosong: "https://schema.org/OutOfStock",
};

/** Varian lain di kategori yang sama, yang karakternya paling mirip di depan. */
function similarTo(product: Product, catalog: Product[]) {
  const shared = (other: Product) =>
    other.vibes.filter((vibe) => product.vibes.includes(vibe)).length;
  return catalog
    .filter((other) => other.slug !== product.slug && other.category === product.category)
    .sort((one, two) => shared(two) - shared(one))
    .slice(0, 4);
}

/**
 * Varian yang ada saat build sudah jadi halaman statis. Slug di luar itu (varian
 * baru dari admin, atau salah ketik) sengaja menunggu server: dengan begitu slug
 * yang tidak ada benar-benar dijawab 404, bukan 200 dengan isi kosong.
 */
export const instant = false;

export async function generateStaticParams() {
  return (await getCatalog()).map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  const title = `${product.name}, ${product.subtitle}`;
  const description = `${product.story} Keluarga aroma ${product.family}, tahan ${product.longevity[0]}-${product.longevity[1]} jam. Mulai ${formatIDR(lowestPrice(product))}.`;

  return {
    title,
    description,
    alternates: { canonical: `/koleksi/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${title} | ${site.name}`,
      description,
      url: `/koleksi/${product.slug}`,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const product = catalog.find((item) => item.slug === slug);
  if (!product) notFound();

  const similar = similarTo(product, catalog);

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.story,
    sku: product.code,
    brand: { "@type": "Brand", name: site.name },
    category: product.family,
    ...(product.photoUrl ? { image: new URL(product.photoUrl, site.url).toString() } : {}),
    offers: product.sizes.map((size) => ({
      "@type": "Offer",
      name: `${product.name} ${size.ml} ml`,
      price: size.price,
      priceCurrency: "IDR",
      availability: SCHEMA_STOCK[product.stock],
      url: `${site.url}/koleksi/${product.slug}`,
    })),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: site.url },
      { "@type": "ListItem", position: 2, name: "Koleksi", item: `${site.url}/koleksi` },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${site.url}/koleksi/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([productLd, breadcrumbLd]) }}
      />

      {/* Warna halaman diambil dari foto variannya dan naik sampai ke balik header. */}
      <div
        className="-mt-16 pt-16"
        style={{
          backgroundImage: `linear-gradient(to bottom, ${deepTint(product.atmosphere.to)}, var(--color-ground) min(100%, 70rem))`,
        }}
      >
        <div className="shell pt-3 md:pt-5">
          <nav aria-label="Lokasi halaman" className="text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li>
                <Link
                  href="/koleksi"
                  className="link inline-flex min-h-11 items-center hover:text-ink"
                >
                  Koleksi
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/koleksi?kategori=${product.category}`}
                  className="link inline-flex min-h-11 items-center hover:text-ink"
                >
                  {CATEGORY_LABELS[product.category]}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-ink">
                {product.name}
              </li>
            </ol>
          </nav>

          <div className="mt-2 grid gap-8 lg:grid-cols-12 lg:gap-x-12">
            <div className="min-w-0 lg:col-span-7">
              <ProductGallery product={product} />
            </div>

            {/* Kolom beli menempel selama foto digulir, jadi harga dan tombolnya
                selalu terlihat saat orang masih menimbang. */}
            <div className="lg:sticky lg:top-20 lg:col-span-5 lg:self-start">
              <h1 className="font-display text-title lg:text-[clamp(2.75rem,4.6vw,4.5rem)] lg:leading-none">
                {product.name}
              </h1>
              <p className="mt-2 text-lg text-muted">{product.subtitle}</p>
              {product.badges.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {product.badges.map((badge) => (
                    <li key={badge}>
                      <Badge className="bg-ink/15">{badge}</Badge>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-6">
                <ProductPurchase product={product} />
              </div>
              <p className="mt-8 leading-relaxed">{product.story}</p>
              <ProductFacts product={product} className="mt-6" />
            </div>
          </div>
        </div>
      </div>

      <section aria-labelledby="kurva" className="shell pt-20 md:pt-32">
        <h2 id="kurva" className="font-display text-title text-balance">
          Wangi {product.name} dari jam ke jam
        </h2>
        <ScentTimeline product={product} className="mt-8 md:mt-10" />
      </section>

      {similar.length > 0 ? (
        <section aria-labelledby="mirip" className="shell pt-20 md:pt-32">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 id="mirip" className="font-display text-title">
              Yang mirip {product.name}
            </h2>
            <Link
              href={`/koleksi?kategori=${product.category}`}
              className="link inline-flex min-h-11 items-center text-sm font-semibold"
            >
              Semua parfum {product.category}
            </Link>
          </div>
          <ProductGrid className="mt-5 md:mt-7">
            {similar.map((item, index) => (
              <li key={item.slug} className={index === 3 ? "md:max-lg:hidden" : undefined}>
                <ProductCard product={item} />
              </li>
            ))}
          </ProductGrid>
        </section>
      ) : null}
    </>
  );
}
