import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { createSupabaseSessionClient, requireAdmin } from "@/lib/supabase/auth";
import { mediaUrl } from "@/lib/catalog-mapper";
import { TRAITS, type Trait, type Weights } from "@/lib/products";
import { ProductForm, type AdminProduct } from "@/components/admin/product-form";
import { MediaPanel, type AdminMedia } from "@/components/admin/media-panel";
import { DangerZone } from "@/components/admin/danger-zone";

/** Sama seperti /admin: rute di balik login, cangkang statis tidak berguna. */
export const instant = false;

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

  return (
    <div>
      <Link
        href="/admin"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" />
        Semua varian
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-faint">{product.code}</p>
          <h1 className="mt-2 font-display text-display font-light">{product.name}</h1>
        </div>
        <Link
          href={`/koleksi/${product.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm text-gold-bright"
        >
          <span className="link-sweep pb-0.5">Lihat di situs</span>
          <ArrowUpRight className="size-4" />
        </Link>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
        {/* Penghapusan berada di bawah form, bukan di dalamnya: form HTML tidak
            boleh bersarang, dan menaruhnya di kaki halaman membuat tombolnya jauh
            dari tombol simpan yang dipakai setiap hari. */}
        <div className="min-w-0">
          <ProductForm product={product} />
          <DangerZone slug={product.slug} name={product.name} />
        </div>

        <div className="lg:sticky lg:top-8 lg:mt-10">
          <MediaPanel slug={product.slug} media={media} />
        </div>
      </div>
    </div>
  );
}
