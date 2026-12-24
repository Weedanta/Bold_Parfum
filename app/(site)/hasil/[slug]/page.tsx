import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RotateCcw } from "lucide-react";

import { deepTint } from "@/lib/color";
import { site } from "@/lib/site";
import { getCatalog, getProductBySlug } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { ProductFacts } from "@/components/product-facts";
import { ProductPhoto } from "@/components/product-photo";
import { ProductPurchase } from "@/components/product-purchase";
import { ScentTimeline } from "@/components/scent-timeline";
import { ShareResult } from "@/components/share-result";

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

  const title = `Aromaku ${product.name}`;
  const description = `${product.story} Coba kuisnya dan cari aromamu sendiri.`;

  return {
    title,
    description,
    alternates: { canonical: `/hasil/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${title} | ${site.name}`,
      description,
      url: `/hasil/${product.slug}`,
    },
  };
}

export default async function ResultPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const product = catalog.find((item) => item.slug === slug);
  if (!product) notFound();

  return (
    <>
      {/* Warna yang sama dengan layar jeda kuis, jadi perpindahannya tidak terputus. */}
      <section
        className="-mt-16 pt-16"
        style={{
          backgroundImage: `linear-gradient(to bottom, ${deepTint(product.atmosphere.to)} 40%, var(--color-ground))`,
        }}
      >
        <div className="shell grid gap-8 pt-6 md:pt-10 lg:grid-cols-12 lg:gap-x-12">
          {/* Di HP nama varian muncul sebelum foto: itu jawaban yang ditunggu. */}
          <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:self-end">
            <h1>
              <span className="block text-lg">Aroma yang cocok untukmu</span>{" "}
              <span className="mt-1 block font-display text-hero lg:text-[clamp(3.5rem,6.4vw,6.5rem)]">
                {product.name}
              </span>
            </h1>
            <p className="mt-3 text-lg text-muted">{product.subtitle}</p>
            <p className="mt-5 max-w-xl leading-relaxed">{product.story}</p>
          </div>

          <div className="lg:col-span-6 lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <ProductPhoto
              product={product}
              sizes="(min-width: 1024px) 48vw, 100vw"
              preload
              className="aspect-3/4 max-h-[80svh] w-full lg:max-h-none"
            />
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <ProductPurchase product={product} fromQuiz />
            <ProductFacts product={product} className="mt-8" />
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <ShareResult
                productName={product.name}
                url={`${site.url}/hasil/${product.slug}`}
              />
              <Button asChild variant="ghost">
                <Link href="/kuis">
                  <RotateCcw />
                  Ulangi kuis
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="kurva-hasil" className="shell pt-20 md:pt-32">
        <h2 id="kurva-hasil" className="font-display text-title text-balance">
          Wangi {product.name} dari jam ke jam
        </h2>
        <ScentTimeline product={product} className="mt-8 md:mt-10" />
      </section>

      <section className="shell pt-20 md:pt-28">
        <h2 className="font-display text-title">Mau bandingkan dulu?</h2>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Button asChild>
            <Link href={`/koleksi?kategori=${product.category}`}>
              Lihat semua parfum {product.category}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/koleksi/${product.slug}`}>Foto lain {product.name}</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
