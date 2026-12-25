import assert from "node:assert/strict";
import { test } from "node:test";

// publicPhotoUrl membaca env saat dipanggil, jadi cukup diisi sebelum uji jalan.
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://contohproyek.supabase.co";

import { rowToProduct, seedCatalog, type ProductRow } from "@/lib/catalog-mapper";

/** Baris sintetis, bukan salinan data katalog sebenarnya. */
function row(overrides: Partial<ProductRow> = {}): ProductRow {
  return {
    slug: "contoh",
    code: "TB-99",
    name: "Contoh",
    subtitle: "Varian uji",
    category: "pria",
    family: "Fresh Spicy",
    juice: "#c98a3c",
    atmosphere_label: "ruang uji",
    atmosphere_from: "#c98a3c",
    atmosphere_to: "#3a2410",
    story: "Cerita contoh.",
    longevity_min: 6,
    longevity_max: 8,
    sillage: "Sedang",
    featured_for: null,
    stock_status: "tersedia",
    product_notes: [{ position: 0, name: "Bergamot", layer: "top", onset: 0, peak: 10, fade: 45 }],
    product_sizes: [{ ml: 10, price: 40000 }],
    product_vibes: [{ vibe: "fresh" }, { vibe: "woody" }],
    product_occasions: [{ position: 0, label: "Harian" }],
    product_badges: [],
    product_traits: [],
    product_media: [],
    ...overrides,
  };
}

test("memetakan baris utuh ke bentuk Product", () => {
  const product = rowToProduct(row());

  assert.equal(product.slug, "contoh");
  assert.deepEqual(product.longevity, [6, 8]);
  assert.deepEqual(product.atmosphere, {
    label: "ruang uji",
    from: "#c98a3c",
    to: "#3a2410",
  });
  assert.deepEqual(product.vibes, ["fresh", "woody"]);
  assert.deepEqual(product.occasions, ["Harian"]);
  assert.equal(product.notes.length, 1);
  assert.equal(product.photoUrl, null);
  assert.equal(product.featuredFor, null);
});

/**
 * PostgREST tidak menjamin urutan baris tersemat, sedangkan urutan note ikut
 * menentukan bacaan halaman produk. Kolom position yang menjaganya.
 */
test("note dan label diurutkan berdasarkan position, bukan urutan datang", () => {
  const product = rowToProduct(
    row({
      product_notes: [
        { position: 2, name: "Cedarwood", layer: "base", onset: 90, peak: 240, fade: 720 },
        { position: 0, name: "Bergamot", layer: "top", onset: 0, peak: 10, fade: 45 },
        { position: 1, name: "Lavender", layer: "heart", onset: 20, peak: 80, fade: 220 },
      ],
      product_occasions: [
        { position: 1, label: "Acara formal" },
        { position: 0, label: "Kantor" },
      ],
      product_badges: [
        { position: 1, label: "Signature" },
        { position: 0, label: "Best Seller" },
      ],
    }),
  );

  assert.deepEqual(
    product.notes.map((note) => note.name),
    ["Bergamot", "Lavender", "Cedarwood"],
  );
  assert.deepEqual(product.occasions, ["Kantor", "Acara formal"]);
  assert.deepEqual(product.badges, ["Best Seller", "Signature"]);
});

test("media diurutkan per position dan foto pertama jadi foto utama", () => {
  const product = rowToProduct(
    row({
      product_media: [
        { position: 2, kind: "image", path: "contoh/c.webp" },
        { position: 0, kind: "video", path: "contoh/a.mp4" },
        { position: 1, kind: "image", path: "contoh/b.webp" },
      ],
    }),
  );
  const base = "https://contohproyek.supabase.co/storage/v1/object/public/product-photos/";
  assert.deepEqual(product.media, [
    { type: "video", src: `${base}contoh/a.mp4` },
    { type: "image", src: `${base}contoh/b.webp` },
    { type: "image", src: `${base}contoh/c.webp` },
  ]);
  // Video tidak bisa jadi sampul kartu, jadi foto utama adalah gambar pertama.
  assert.equal(product.photoUrl, `${base}contoh/b.webp`);
  assert.equal(rowToProduct(row({ product_media: null })).photoUrl, null);
});

test("path media berawalan garis miring dibaca sebagai aset statis situs", () => {
  const product = rowToProduct(
    row({ product_media: [{ position: 0, kind: "image", path: "/products/contoh.webp" }] }),
  );
  assert.equal(product.photoUrl, "/products/contoh.webp");
});

test("bobot kuis terbaca, sifat asing dan bobot nol dibuang", () => {
  const product = rowToProduct(
    row({
      product_traits: [
        { trait: "bold", weight: 3 },
        { trait: "entahapa", weight: 2 },
        { trait: "sweet", weight: 0 },
      ],
    }),
  );
  assert.deepEqual(product.traits, { bold: 3 });
});

test("katalog cadangan membawa galeri lokal dan bobot kuis", () => {
  const crown = seedCatalog().find((product) => product.slug === "crown")!;
  assert.equal(crown.photoUrl, "/products/crown.webp");
  assert.equal(crown.media.length, 3);
  assert.deepEqual(crown.traits, { elegant: 3, bold: 3, woody: 2 });
});

test("vibe yang tidak dikenal dibuang, sisanya tetap terbaca", () => {
  const product = rowToProduct(
    row({ product_vibes: [{ vibe: "fresh" }, { vibe: "entahapa" }, { vibe: "dark" }] }),
  );
  assert.deepEqual(product.vibes, ["fresh", "dark"]);
});

test("lapisan note yang tidak dikenal membuang note itu saja", () => {
  const product = rowToProduct(
    row({
      product_notes: [
        { position: 0, name: "Bergamot", layer: "top", onset: 0, peak: 10, fade: 45 },
        { position: 1, name: "Lapisan asing", layer: "middle", onset: 0, peak: 10, fade: 45 },
      ],
    }),
  );

  assert.deepEqual(
    product.notes.map((note) => note.name),
    ["Bergamot"],
  );
});

test("tabel anak yang kosong jadi larik kosong", () => {
  const product = rowToProduct(
    row({
      product_vibes: null,
      product_occasions: null,
      product_badges: null,
      product_notes: null,
    }),
  );
  assert.deepEqual(product.vibes, []);
  assert.deepEqual(product.occasions, []);
  assert.deepEqual(product.badges, []);
  assert.deepEqual(product.notes, []);
});

test("ukuran di luar 10 dan 60 ml diabaikan, sisanya urut menaik", () => {
  const product = rowToProduct(
    row({
      product_sizes: [
        { ml: 60, price: 135000 },
        { ml: 100, price: 399000 },
        { ml: 10, price: 40000 },
      ],
    }),
  );

  assert.deepEqual(product.sizes, [
    { ml: 10, price: 40000 },
    { ml: 60, price: 135000 },
  ]);
});

test("varian yang ukurannya belum dikenal memakai harga resmi", () => {
  const lama = [
    { ml: 30, price: 149000 },
    { ml: 50, price: 219000 },
  ];
  for (const product_sizes of [lama, [], null]) {
    assert.deepEqual(rowToProduct(row({ product_sizes })).sizes, [
      { ml: 10, price: 40000 },
      { ml: 60, price: 135000 },
    ]);
  }
});

test("kategori tidak dikenal melempar error yang menyebut slug", () => {
  assert.throws(() => rowToProduct(row({ slug: "rusak", category: "unisex" })), /rusak/);
});

test("stock_status terbaca apa adanya", () => {
  assert.equal(rowToProduct(row()).stock, "tersedia");
  assert.equal(rowToProduct(row({ stock_status: "kosong" })).stock, "kosong");
  assert.equal(rowToProduct(row({ stock_status: "preorder" })).stock, "preorder");
});

/**
 * Beda dari vibe yang tidak dikenal, yang cukup dibuang. Status tidak punya
 * nilai aman untuk ditebak: menganggapnya tersedia bisa menjual barang yang
 * habis, menganggapnya kosong bisa mematikan varian yang sehat. Lebih baik
 * berhenti keras dan terlihat.
 */
test("stock_status tidak dikenal melempar error yang menyebut slug", () => {
  assert.throws(() => rowToProduct(row({ slug: "rusak", stock_status: "entahapa" })), /rusak/);
});

test("featured_for terbaca sebagai kategori", () => {
  assert.equal(rowToProduct(row({ featured_for: "wanita" })).featuredFor, "wanita");
  assert.equal(rowToProduct(row({ featured_for: "entahapa" })).featuredFor, null);
});

test("seedCatalog menghasilkan 15 varian utuh dengan unggulan, foto lokal, dan stok tersedia", () => {
  const catalog = seedCatalog();

  assert.equal(catalog.length, 15);
  assert.ok(catalog.every((product) => product.stock === "tersedia"));
  assert.ok(catalog.every((product) => product.photoUrl === `/products/${product.slug}.webp`));
  assert.equal(catalog.find((product) => product.slug === "crown")?.featuredFor, "pria");
  assert.equal(catalog.find((product) => product.slug === "reve")?.featuredFor, "wanita");
  assert.equal(catalog.filter((product) => product.featuredFor !== null).length, 2);
});
