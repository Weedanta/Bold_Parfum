import Image from "next/image";
import Link from "next/link";

import { formatIDR } from "@/lib/utils";
import { lowestPrice, type Category, type Product } from "@/lib/products";
import { getCatalog } from "@/lib/catalog";
import { Hero } from "@/components/hero";
import { HowToOrder } from "@/components/how-to-order";
import { ProductCard, ProductGrid } from "@/components/product-card";
import { QuizStarter } from "@/components/quiz/quiz-starter";

const ROWS: { category: Category; title: string }[] = [
  { category: "pria", title: "Untuk pria" },
  { category: "wanita", title: "Untuk wanita" },
];

/** Empat varian per kategori, pilihan bulan ini dari panel admin di urutan pertama. */
function pickRow(products: Product[], category: Category) {
  const own = products.filter((product) => product.category === category);
  const featured = own.filter((product) => product.featuredFor === category);
  const rest = own.filter((product) => product.featuredFor !== category);
  return { items: [...featured, ...rest].slice(0, 4), total: own.length };
}

export default async function HomePage() {
  const products = await getCatalog();

  if (products.length === 0) {
    throw new Error(
      "Katalog Supabase kosong. Jalankan supabase/seed.sql, atau pastikan ada varian dengan is_published = true.",
    );
  }

  const cheapest = Math.min(...products.map(lowestPrice));
  const wear = [
    Math.min(...products.map((product) => product.longevity[0])),
    Math.max(...products.map((product) => product.longevity[1])),
  ];

  return (
    <>
      <Hero
        available={products.map((product) => product.slug)}
        offer={`${products.length} parfum untuk pria dan wanita, mulai ${formatIDR(cheapest)}.`}
      />

      {ROWS.map(({ category, title }) => {
        const row = pickRow(products, category);
        if (row.items.length === 0) return null;
        return (
          <section
            key={category}
            aria-labelledby={`baris-${category}`}
            className="shell pt-16 md:pt-24"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <h2 id={`baris-${category}`} className="font-display text-title">
                {title}
              </h2>
              <Link
                href={`/koleksi?kategori=${category}`}
                className="link inline-flex min-h-11 items-center text-sm font-semibold"
              >
                Lihat semua {row.total} varian
              </Link>
            </div>
            <ProductGrid className="mt-5 md:mt-7">
              {row.items.map((product, index) => (
                // Tiga kolom di tablet: kartu keempat disembunyikan supaya
                // barisnya tidak menyisakan satu kartu sendirian.
                <li key={product.slug} className={index === 3 ? "md:max-lg:hidden" : undefined}>
                  <ProductCard product={product} highlight={product.featuredFor === category} />
                </li>
              ))}
            </ProductGrid>
          </section>
        );
      })}

      <section aria-labelledby="ajakan-kuis" className="mt-20 bg-white text-black md:mt-32">
        <div className="shell grid gap-8 py-14 md:grid-cols-12 md:items-end md:py-20">
          <div className="md:col-span-7">
            <h2 id="ajakan-kuis" className="font-display text-title text-balance">
              Belum tahu wangi yang cocok? Jawab empat pertanyaan.
            </h2>
            <p className="mt-4 max-w-lg leading-relaxed text-black/70">
              Soal keseharianmu, bukan soal istilah parfum. Kami pilihkan satu dari{" "}
              {products.length} varian.
            </p>
          </div>
          <div className="[--color-ground:#fff] [--color-ink:#000] md:col-span-5 md:justify-self-end">
            <QuizStarter />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="kesan"
        className="grid bg-panel md:grid-cols-2 md:items-center"
      >
        <div className="relative aspect-4/5 md:aspect-auto md:h-full md:min-h-[44rem]">
          <Image
            src="/products/midnight-tide-3.webp"
            alt="Seorang pria bersandar di balkon kota malam hari, botol Midnight Tide di meja di sampingnya"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="px-[clamp(1rem,4vw,3rem)] py-14 md:max-w-xl md:py-20 lg:px-16">
          <h2 id="kesan" className="font-display text-title text-balance">
            Dipakai pagi, masih terasa malam
          </h2>
          <p className="mt-5 leading-relaxed text-muted">
            Varian The Bold bertahan {wear[0]} sampai {wear[1]} jam di kulit. Di halaman tiap
            varian ada grafik wanginya dari jam ke jam, jadi kamu tahu apa yang tercium saat
            baru disemprot dan apa yang tersisa saat pulang.
          </p>
          <p className="mt-5 leading-relaxed text-muted">
            Botol 30 ml muat di tas kerja. Botol 50 ml untuk dipakai setiap hari.
          </p>
          <Link
            href="/tentang"
            className="link mt-6 inline-flex min-h-11 items-center text-sm font-semibold"
          >
            Tentang The Bold
          </Link>
        </div>
      </section>

      <div className="pt-20 md:pt-28">
        <HowToOrder />
      </div>
    </>
  );
}
