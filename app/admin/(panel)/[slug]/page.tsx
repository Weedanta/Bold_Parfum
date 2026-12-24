import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";

import { createSupabaseSessionClient, requireAdmin } from "@/lib/supabase/auth";
import { mediaUrl } from "@/lib/catalog-mapper";
import { TRAITS, type Trait, type Weights } from "@/lib/products";
import { listVariants } from "@/app/admin/variants";
import { SECTIONS } from "@/components/admin/sections";
import { ProductForm, type AdminProduct } from "@/components/admin/product-form";
import { MediaPanel, type AdminMedia } from "@/components/admin/media-panel";
import { DangerZone } from "@/components/admin/danger-zone";
import { Badge } from "@/components/ui/badge";

/** Sama seperti /admin: rute di balik login, cangkang statis tidak berguna. */
export const instant = false;

const navLink =
  "inline-flex min-h-11 items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink";

const COLUMNS = `
  slug, code, name, subtitle, category, family, juice,
  atmosphere_label, atmosphere_from, atmosphere_to, story,
  longevity_min, longevity_max, sillage, featured_for,
  sort_order, is_published, stock_status,
  product_notes (position, name, layer, onset, peak, fade),
  product_sizes (ml, price),
  product_vibes (vibe),
  product_occasions (position, label),
  product_badges (position, label),
  product_traits (trait, weight),
  product_media (id, position, kind, path)
`;

type Positioned = { position: number };

/** PostgREST tidak menjamin urutan baris tersemat, jadi diurutkan di sini. */
function byPosition<T extends Positioned>(rows: T[] | null | undefined): T[] {
  return [...(rows ?? [])].sort((a, b) => a.position - b.position);
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireAdmin();
  const { slug } = await params;

  const supabase = await createSupabaseSessionClient();
  const { data, error } = await supabase
    .from("products")
    .select(COLUMNS)
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error(`Gagal membaca varian: ${error.message}`);
  if (!data) notFound();

  // Tabel anak diratakan di sini supaya ProductForm tetap menerima satu objek
  // datar. Bentuk tiap barisnya sudah dijaga enum dan CHECK constraint, jadi di
  // sini cukup diurutkan; validasi yang sebenarnya terjadi saat menyimpan.
  const row = data as unknown as Record<string, never> & {
    product_notes: (Positioned & AdminProduct["notes"][number])[];
    product_sizes: AdminProduct["sizes"];
    product_vibes: { vibe: AdminProduct["vibes"][number] }[];
    product_occasions: (Positioned & { label: string })[];
    product_badges: (Positioned & { label: string })[];
    product_traits: { trait: string; weight: number }[] | null;
    product_media: (Positioned & { id: string; kind: AdminMedia["kind"]; path: string })[] | null;
  };

  const traits: Weights = {};
  for (const entry of row.product_traits ?? []) {
    if (TRAITS.includes(entry.trait as Trait)) traits[entry.trait as Trait] = entry.weight;
  }

  const media: AdminMedia[] = byPosition(row.product_media).map((item) => ({
    id: item.id,
    kind: item.kind,
    url: mediaUrl(item.path),
  }));

  const product: AdminProduct = {
    ...(data as unknown as AdminProduct),
    notes: byPosition(row.product_notes).map(({ name, layer, onset, peak, fade }) => ({
      name,
      layer,
      onset,
      peak,
      fade,
    })),
    sizes: [...(row.product_sizes ?? [])].sort((a, b) => a.ml - b.ml),
    vibes: (row.product_vibes ?? []).map((entry) => entry.vibe),
    occasions: byPosition(row.product_occasions).map((entry) => entry.label),
    badges: byPosition(row.product_badges).map((entry) => entry.label),
    traits,
  };

  const variants = await listVariants();
  const position = variants.findIndex((variant) => variant.slug === slug);
  const current = variants[position];
  const previous = variants[position - 1];
  const next = variants[position + 1];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <Link href="/admin" className={navLink}>
          <ArrowLeft className="size-4" aria-hidden />
          Semua varian
        </Link>
        <nav aria-label="Varian sebelah" className="flex gap-5">
          {previous ? (
            <Link href={`/admin/${previous.slug}`} className={navLink}>
              <ChevronLeft className="size-4" aria-hidden />
              {previous.name}
            </Link>
          ) : null}
          {next ? (
            <Link href={`/admin/${next.slug}`} className={navLink}>
              {next.name}
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          ) : null}
        </nav>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-2xl font-bold">{product.name}</h1>
        <span className="text-sm text-muted">{product.code}</span>
        {product.is_published ? (
          <a
            href={`/koleksi/${product.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="link inline-flex min-h-11 items-center gap-1.5 text-sm sm:ml-auto"
          >
            Lihat di situs
            <ExternalLink className="size-4" aria-hidden />
          </a>
        ) : (
          <Badge variant="warn" className="sm:ml-auto">
            Disembunyikan dari situs
          </Badge>
        )}
      </div>

      {current && current.missing.length > 0 ? (
        <p className="mt-3 rounded-md bg-warn/10 px-4 py-3 text-sm">
          Belum lengkap. Isi{" "}
          {current.missing.map((part, index) => (
            <Fragment key={part.section}>
              {index > 0 ? ", " : null}
              <a href={`#${part.section}`} className="link font-semibold">
                {part.label}
              </a>
            </Fragment>
          ))}
          .
        </p>
      ) : null}

      <div className="mt-5 grid gap-x-8 gap-y-4 lg:grid-cols-[11rem_minmax(0,1fr)] lg:items-start">
        <nav
          aria-label="Bagian form"
          className="no-scrollbar sticky top-0 z-20 -mx-4 overflow-x-auto border-b border-line bg-ground px-4 sm:-mx-6 sm:px-6 lg:top-6 lg:mx-0 lg:border-0 lg:px-0"
        >
          <ul className="flex lg:flex-col">
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="flex min-h-11 items-center rounded-md px-3 text-sm whitespace-nowrap text-muted hover:bg-raised hover:text-ink lg:min-h-10"
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* `key` membuat form lahir baru saat pindah varian, supaya isian varian
            sebelumnya tidak terbawa. */}
        <div key={product.slug} className="min-w-0">
          <ProductForm
            product={product}
            photos={<MediaPanel slug={product.slug} media={media} />}
          />
          <DangerZone slug={product.slug} name={product.name} />
        </div>
      </div>
    </>
  );
}
