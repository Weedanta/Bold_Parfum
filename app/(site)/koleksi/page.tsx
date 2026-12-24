import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { pageOpenGraph } from "@/lib/page-open-graph";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  VIBES,
  VIBE_LABELS,
  type Category,
  type Product,
  type Vibe,
} from "@/lib/products";
import { getCatalog } from "@/lib/catalog";
import { ProductCard, ProductGrid } from "@/components/product-card";
import { Button } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const count = (await getCatalog()).length;
  const description = `Semua ${count} parfum The Bold untuk pria dan wanita. Saring menurut karakter wangi: fresh, woody, manis, floral, atau malam.`;

  return {
    title: "Koleksi",
    description,
    alternates: { canonical: "/koleksi" },
    openGraph: pageOpenGraph({ title: "Koleksi", description, url: "/koleksi" }),
  };
}

type Search = { kategori?: string; vibe?: string };

function buildHref(category: Category | undefined, vibe: Vibe | undefined) {
  const params = new URLSearchParams();
  if (category) params.set("kategori", category);
  if (vibe) params.set("vibe", vibe);
  const query = params.toString();
  return query ? `/koleksi?${query}` : "/koleksi";
}

export default async function CollectionPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const catalog = await getCatalog();

  return (
    <div className="shell pt-8 md:pt-12">
      <h1 className="font-display text-title">Koleksi</h1>

      {/* Judul sama untuk semua kunjungan, jadi ia ikut cangkang statis. Saringan
          dan grid bergantung pada searchParams, jadi keduanya distream terpisah. */}
      <Suspense fallback={<ResultsSkeleton />}>
        <FilteredResults searchParams={searchParams} catalog={catalog} />
      </Suspense>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mt-6 h-11 w-64 rounded-md bg-panel" />
      <div className="mt-3 h-11 w-full max-w-lg rounded-md bg-panel" />
      <ProductGrid className="mt-14">
        {Array.from({ length: 8 }, (_, index) => (
          <li key={index} className="aspect-3/4 bg-panel" />
        ))}
      </ProductGrid>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <nav
      aria-label={`Saring menurut ${label.toLowerCase()}`}
      className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4"
    >
      <span className="text-sm text-muted sm:w-16">{label}</span>
      <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {children}
      </ul>
    </nav>
  );
}

function FilterOption({
  href,
  active,
  count,
  children,
}: {
  href: string;
  active: boolean;
  count: number;
  children: ReactNode;
}) {
  return (
    <li className="shrink-0">
      <Link
        href={href}
        scroll={false}
        aria-current={active ? "true" : undefined}
        className={cn(
          "flex min-h-11 items-center gap-1.5 rounded-md border px-4 text-sm font-semibold",
          active
            ? "border-ink bg-ink text-ground"
            : "border-line hover:border-ink",
          count === 0 && !active && "text-faint",
        )}
      >
        {children}
        <span className={cn("font-normal tabular-nums", active ? "opacity-70" : "text-faint")}>
          {count}
        </span>
      </Link>
    </li>
  );
}

async function FilteredResults({
  searchParams,
  catalog,
}: {
  searchParams: Promise<Search>;
  catalog: Product[];
}) {
  const search = await searchParams;
  const category = CATEGORIES.find((item) => item === search.kategori);
  const vibe = VIBES.find((item) => item === search.vibe);

  const matching = (wantedCategory?: Category, wantedVibe?: Vibe) =>
    catalog.filter(
      (product) =>
        (!wantedCategory || product.category === wantedCategory) &&
        (!wantedVibe || product.vibes.includes(wantedVibe)),
    );
  const visible = matching(category, vibe);

  return (
    <>
      {/* Saringan berupa tautan, bukan tombol: alamatnya bisa dibagikan, dan
          tombol kembali browser melepas saringan terakhir. */}
      <div className="mt-6 grid gap-4 sm:gap-3">
        <FilterGroup label="Untuk">
          <FilterOption
            href={buildHref(undefined, vibe)}
            active={!category}
            count={matching(undefined, vibe).length}
          >
            Semua
          </FilterOption>
          {CATEGORIES.map((item) => (
            <FilterOption
              key={item}
              href={buildHref(item, vibe)}
              active={category === item}
              count={matching(item, vibe).length}
            >
              {CATEGORY_LABELS[item]}
            </FilterOption>
          ))}
        </FilterGroup>

        <FilterGroup label="Karakter">
          <FilterOption
            href={buildHref(category, undefined)}
            active={!vibe}
            count={matching(category).length}
          >
            Semua
          </FilterOption>
          {VIBES.map((item) => (
            <FilterOption
              key={item}
              href={buildHref(category, item)}
              active={vibe === item}
              count={matching(category, item).length}
            >
              {VIBE_LABELS[item]}
            </FilterOption>
          ))}
        </FilterGroup>
      </div>

      <p aria-live="polite" className="mt-8 text-sm text-muted">
        {visible.length} varian
        {category || vibe ? (
          <>
            {" "}
            dari {catalog.length}.{" "}
            <Link href="/koleksi" scroll={false} className="link text-ink">
              Hapus saringan
            </Link>
          </>
        ) : null}
      </p>

      {visible.length > 0 ? (
        <ProductGrid className="mt-4">
          {visible.map((product, index) => (
            <li key={product.slug}>
              <ProductCard product={product} preload={index < 2} />
            </li>
          ))}
        </ProductGrid>
      ) : (
        <div className="py-20 md:py-28">
          <p className="max-w-lg font-display text-heading">
            Belum ada parfum {category} dengan karakter {vibe ? VIBE_LABELS[vibe].toLowerCase() : "ini"}
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {vibe ? (
              <Button asChild>
                <Link href={buildHref(undefined, vibe)} scroll={false}>
                  Lihat semua yang {VIBE_LABELS[vibe].toLowerCase()}
                </Link>
              </Button>
            ) : null}
            <Button asChild variant="outline">
              <Link href="/koleksi" scroll={false}>
                Tampilkan semua varian
              </Link>
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
