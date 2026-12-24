import { cache } from "react";

import { missingParts } from "@/lib/admin-variant";
import { mediaUrl } from "@/lib/catalog-mapper";
import { createSupabaseSessionClient } from "@/lib/supabase/auth";
import type { Category, Stock } from "@/lib/products";

export type AdminVariant = {
  slug: string;
  code: string;
  name: string;
  category: Category;
  visible: boolean;
  featured: boolean;
  stock: Stock;
  /** Harga ukuran terkecil, angka yang sama dengan "Mulai" di kartu koleksi. */
  price: number | null;
  /** Foto utama, atau null kalau galerinya belum berisi foto. */
  photo: string | null;
  /** Bagian yang masih kosong, sekaligus tujuan tautannya di form edit. */
  missing: { label: string; section: string }[];
};

type Row = {
  slug: string;
  code: string;
  name: string;
  category: Category;
  family: string;
  story: string;
  is_published: boolean;
  featured_for: Category | null;
  stock_status: Stock;
  product_media: { position: number; kind: string; path: string }[] | null;
  product_sizes: { ml: number; price: number }[] | null;
  // PostgREST mengirim hitungan tersemat sebagai [{ count: n }].
  product_notes: { count: number }[] | null;
  product_traits: { count: number }[] | null;
};

/**
 * Daftar varian untuk panel admin.
 *
 * Dibaca lewat klien sesi, bukan getCatalog(), karena admin perlu melihat varian
 * yang disembunyikan juga, dan hasilnya tidak boleh ikut ter-cache bersama
 * katalog publik.
 *
 * Dibungkus cache() dari React supaya pemanggil dalam satu render berbagi satu
 * query. Cakupannya per permintaan, jadi tidak ada data admin yang tersimpan
 * lintas pengunjung.
 */
export const listVariants = cache(async (): Promise<AdminVariant[]> => {
  const supabase = await createSupabaseSessionClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `slug, code, name, category, family, story, is_published, featured_for, stock_status,
       product_media (position, kind, path), product_sizes (ml, price),
       product_notes (count), product_traits (count)`,
    )
    .order("sort_order", { ascending: true })
    .order("code", { ascending: true });

  if (error) throw new Error(`Gagal membaca katalog: ${error.message}`);
  return ((data ?? []) as unknown as Row[]).map(toVariant);
});

function toVariant(row: Row): AdminVariant {
  const cover = [...(row.product_media ?? [])]
    .sort((a, b) => a.position - b.position)
    .find((item) => item.kind === "image");
  const [smallest] = [...(row.product_sizes ?? [])].sort((a, b) => a.ml - b.ml);

  return {
    slug: row.slug,
    code: row.code,
    name: row.name,
    category: row.category,
    visible: row.is_published,
    featured: row.featured_for !== null,
    stock: row.stock_status,
    price: smallest?.price ?? null,
    photo: cover ? mediaUrl(cover.path) : null,
    missing: missingParts({
      hasPhoto: Boolean(cover),
      story: row.story,
      family: row.family,
      noteCount: row.product_notes?.[0]?.count ?? 0,
      traitCount: row.product_traits?.[0]?.count ?? 0,
    }),
  };
}
