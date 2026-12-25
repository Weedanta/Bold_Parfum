"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { CATALOG_TAG } from "@/lib/catalog";
import { createSupabaseSessionClient, requireAdmin } from "@/lib/supabase/auth";
import { PHOTO_BUCKET } from "@/lib/supabase/server";
import { parseRupiah } from "@/lib/admin-variant";
import {
  CATEGORIES,
  LAYERS,
  LAYER_LABELS,
  SILLAGES,
  SIZES,
  STOCKS,
  TRAITS,
  type Layer,
  type Size,
  type Stock,
  type Weights,
} from "@/lib/products";

/**
 * Aksi panel admin.
 *
 * Semuanya berjalan lewat klien sesi, yang memakai kunci publishable. Jadi setiap
 * tulisan tetap diperiksa RLS: requireAdmin() di sini hanya memberi pesan yang
 * enak dibaca, sedangkan penolakan sebenarnya terjadi di database.
 *
 * Validasi di bawah sengaja mencerminkan CHECK constraint di migrasi 0001. Yang
 * lolos dari sini tetap dijaga database; yang tertahan di sini hanya supaya
 * pesannya dalam bahasa manusia, bukan pesan constraint Postgres.
 */

/** `field` adalah nama kolom yang salah, supaya form bisa membawa admin ke sana. */
export type ActionState = { error?: string; ok?: string; field?: string };

const HEX = /^#[0-9a-fA-F]{6}$/;
/** Cerminan constraint products_slug_format di migrasi 0001. */
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const MAX_VIDEO_BYTES = 10 * 1024 * 1024;
const PHOTO_TYPES = ["image/webp", "image/jpeg", "image/png"];
const VIDEO_TYPES = ["video/mp4", "video/webm"];
const EXTENSIONS: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

function text(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

function integer(form: FormData, name: string) {
  const value = Number(text(form, name));
  return Number.isFinite(value) ? Math.trunc(value) : Number.NaN;
}

/** "Kantor, Acara formal" jadi ["Kantor", "Acara formal"]. Entri kosong dibuang. */
function list(form: FormData, name: string) {
  return text(form, name)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Bahan wangi dikirim sebagai lima larik sejajar, bukan satu blob JSON, supaya form
 * tetap berupa field HTML biasa dan tiap barisnya bisa divalidasi sendiri.
 */
function parseNotes(form: FormData) {
  const names = form.getAll("note_name").map(String);
  const layers = form.getAll("note_layer").map(String);
  const onsets = form.getAll("note_onset").map(String);
  const peaks = form.getAll("note_peak").map(String);
  const fades = form.getAll("note_fade").map(String);

  const notes: { name: string; layer: Layer; onset: number; peak: number; fade: number }[] = [];

  for (let index = 0; index < names.length; index += 1) {
    const name = names[index]?.trim();
    if (!name) continue; // baris yang dikosongkan dianggap dihapus

    const layer = layers[index];
    if (!LAYERS.includes(layer as Layer)) {
      return { error: `Bahan "${name}" harus masuk ${Object.values(LAYER_LABELS).join(", ")}.` } as const;
    }

    const onset = Number(onsets[index]);
    const peak = Number(peaks[index]);
    const fade = Number(fades[index]);
    if (![onset, peak, fade].every((value) => Number.isFinite(value) && value >= 0)) {
      return { error: `Waktu bahan "${name}" harus berupa angka menit, minimal 0.` } as const;
    }
    if (!(onset <= peak && peak <= fade)) {
      return {
        error: `Waktu bahan "${name}" belum berurutan. Mulai tercium (${onset}) tidak boleh setelah paling kuat (${peak}), dan paling kuat tidak boleh setelah hilang (${fade}).`,
      } as const;
    }

    notes.push({ name, layer: layer as Layer, onset, peak, fade });
  }

  return { notes } as const;
}

/** Bobot kuis dari field `trait_<sifat>`. Nol atau kosong berarti sifat itu tidak dicatat. */
function parseTraits(form: FormData): Weights {
  const traits: Weights = {};
  for (const trait of TRAITS) {
    const weight = integer(form, `trait_${trait}`);
    if (weight >= 1 && weight <= 3) traits[trait] = weight;
  }
  return traits;
}

function parseSizes(form: FormData) {
  const sizes: { ml: Size; price: number }[] = [];

  for (const ml of SIZES) {
    const price = parseRupiah(text(form, `price_${ml}`));
    if (!price) continue; // dikosongkan = ukuran tidak dijual
    // "135" hampir pasti maksudnya 135.000, dan salah harga langsung terlihat pembeli.
    if (price < 1000) {
      return {
        error: `Harga ${ml} ml baru Rp ${price}. Tulis lengkap, misalnya 135.000.`,
        field: `price_${ml}`,
      } as const;
    }
    sizes.push({ ml, price });
  }

  if (sizes.length === 0) {
    return { error: "Isi harga minimal satu ukuran.", field: `price_${SIZES[0]}` } as const;
  }
  return { sizes } as const;
}

export async function simpanVarian(
  _prevState: ActionState,
  form: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const slug = text(form, "slug");
  if (!slug) return { error: "Varian tidak dikenali." };

  const name = text(form, "name");
  if (!name) return { error: "Nama varian belum diisi.", field: "name" };

  const category = text(form, "category");
  if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    return { error: "Pilih varian ini untuk pria atau wanita.", field: "category" };
  }

  const sillage = text(form, "sillage");
  if (!SILLAGES.includes(sillage as (typeof SILLAGES)[number])) {
    return { error: "Pilih kekuatan wangi: Lembut, Sedang, atau Kuat.", field: "sillage" };
  }

  for (const field of ["juice", "atmosphere_from", "atmosphere_to"]) {
    if (!HEX.test(text(form, field))) {
      return { error: "Kode warna harus # diikuti 6 angka atau huruf, misalnya #c98a3c.", field };
    }
  }

  const longevityMin = integer(form, "longevity_min");
  const longevityMax = integer(form, "longevity_max");
  if (!(longevityMin > 0) || !(longevityMax >= longevityMin)) {
    return {
      error: "Lama wangi minimal 1 jam, dan angka kedua tidak boleh lebih kecil dari angka pertama.",
      field: "longevity_min",
    };
  }

  const stock = text(form, "stock_status");
  if (!STOCKS.includes(stock as Stock)) {
    return { error: "Pilih status stok varian ini.", field: "stock_status" };
  }

  const sizesResult = parseSizes(form);
  if ("error" in sizesResult) return sizesResult;

  const notesResult = parseNotes(form);
  if ("error" in notesResult) return { error: notesResult.error, field: "note_name" };

  const featuredForRaw = text(form, "featured_for");
  const featuredFor = CATEGORIES.includes(featuredForRaw as (typeof CATEGORIES)[number])
    ? featuredForRaw
    : null;

  const sortOrder = integer(form, "sort_order");
  const supabase = await createSupabaseSessionClient();

  // Satu penyimpanan menyentuh tujuh tabel. Lewat RPC, semuanya berada dalam satu
  // transaksi: kalau ada yang gagal, tidak ada varian yang tertinggal dengan note
  // baru tapi ukuran lama. Pelepasan varian unggulan sebelumnya juga ikut di
  // dalam fungsi itu, jadi tidak ada celah antara dua panggilan terpisah.
  const { error } = await supabase.rpc("simpan_varian", {
    p_slug: slug,
    p_fields: {
      name,
      subtitle: text(form, "subtitle"),
      family: text(form, "family"),
      story: text(form, "story"),
      category,
      sillage,
      juice: text(form, "juice"),
      atmosphere_label: text(form, "atmosphere_label"),
      atmosphere_from: text(form, "atmosphere_from"),
      atmosphere_to: text(form, "atmosphere_to"),
      longevity_min: longevityMin,
      longevity_max: longevityMax,
      featured_for: featuredFor,
      sort_order: Number.isNaN(sortOrder) ? 0 : sortOrder,
      is_published: form.get("is_published") === "on",
      stock_status: stock,
    },
    p_notes: notesResult.notes,
    p_sizes: sizesResult.sizes,
    p_vibes: form.getAll("vibes").map(String),
    p_occasions: list(form, "occasions"),
    p_badges: list(form, "badges"),
    p_traits: parseTraits(form),
  });

  if (error) return { error: `Gagal menyimpan: ${error.message}` };

  updateTag(CATALOG_TAG);
  return { ok: `${name} tersimpan.` };
}

/**
 * Mengubah stok atau status tampil langsung dari daftar varian.
 *
 * Dua hal ini yang paling sering berubah, jadi tidak perlu membuka form lengkap.
 * `select` di ujung query membedakan "tersimpan" dari "tidak ada baris yang
 * berubah": RLS menolak dengan nol baris, bukan dengan pesan galat.
 */
async function ubahKolom(
  slug: string,
  patch: { stock_status: Stock } | { is_published: boolean },
): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createSupabaseSessionClient();
  const { data, error } = await supabase
    .from("products")
    .update(patch)
    .eq("slug", slug)
    .select("slug")
    .maybeSingle();

  if (error) return { error: `Gagal menyimpan: ${error.message}` };
  if (!data) return { error: "Varian ini tidak ditemukan. Muat ulang halaman." };

  updateTag(CATALOG_TAG);
  return {};
}

export async function ubahStok(slug: string, stock: Stock): Promise<ActionState> {
  if (!STOCKS.includes(stock)) return { error: "Status stok tidak dikenal." };
  return ubahKolom(slug, { stock_status: stock });
}

export async function ubahTampil(slug: string, visible: boolean): Promise<ActionState> {
  return ubahKolom(slug, { is_published: visible === true });
}

/**
 * Membuat varian baru sebagai draf.
 *
 * Hanya empat hal yang diminta di sini; dua puluh field sisanya diisi nilai
 * bawaan oleh fungsi buat_varian di database, dan varian lahir dalam keadaan
 * disembunyikan. Melengkapinya adalah pekerjaan form edit, bukan syarat sebelum
 * varian boleh ada.
 */
export async function buatVarian(
  _prevState: ActionState,
  form: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const name = text(form, "name");
  if (!name) return { error: "Nama varian belum diisi.", field: "name" };

  const code = text(form, "code");
  if (!code) return { error: "Kode varian belum diisi, misalnya TB-16.", field: "code" };

  const slug = text(form, "slug");
  if (!SLUG.test(slug)) {
    return {
      error: "Alamat halaman hanya boleh huruf kecil, angka, dan tanda hubung. Misalnya midnight-oud.",
      field: "slug",
    };
  }

  const category = text(form, "category");
  if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    return { error: "Pilih varian ini untuk pria atau wanita.", field: "category" };
  }

  const sizesResult = parseSizes(form);
  if ("error" in sizesResult) return sizesResult;

  const supabase = await createSupabaseSessionClient();

  const { error } = await supabase.rpc("buat_varian", {
    p_slug: slug,
    p_code: code,
    p_name: name,
    p_category: category,
    p_sizes: sizesResult.sizes,
  });

  // 23505 adalah pelanggaran unique. Dua kolom yang mungkin bentrok hanya slug
  // dan code, dan keduanya diketik sendiri oleh admin, jadi pesannya menyebut
  // keduanya alih-alih menerjemahkan nama constraint Postgres.
  if (error) {
    if (error.code === "23505") {
      return {
        error: `Alamat "${slug}" atau kode "${code}" sudah dipakai varian lain. Ganti salah satunya.`,
        field: "slug",
      };
    }
    return { error: `Gagal membuat varian: ${error.message}` };
  }

  updateTag(CATALOG_TAG);
  redirect(`/admin/${slug}`);
}

/**
 * Menghapus satu varian beserta note, harga, vibe, dan fotonya.
 *
 * Nama pembanding dibaca ulang dari database, bukan diambil dari form. Form bisa
 * dikirim tanpa lewat halaman ini, dan kalau nama yang dibandingkan ikut datang
 * dari pengirimnya, konfirmasi mengetik nama tidak membuktikan apa pun.
 */
export async function hapusVarian(
  _prevState: ActionState,
  form: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const slug = text(form, "slug");
  const confirmation = text(form, "confirm");

  const supabase = await createSupabaseSessionClient();

  const { data, error: readError } = await supabase
    .from("products")
    .select("name, product_media (path)")
    .eq("slug", slug)
    .maybeSingle();

  if (readError) return { error: `Gagal membaca varian: ${readError.message}` };
  if (!data) return { error: "Varian tidak ditemukan." };

  if (confirmation !== data.name) {
    return { error: `Ketik persis "${data.name}" untuk menghapus varian ini.` };
  }

  // Barisnya dihapus lebih dulu. Tabel anak ikut lewat ON DELETE CASCADE, dan
  // foto di Storage menyusul: objek yatim di bucket tidak merusak apa pun,
  // sedangkan baris yang menunjuk foto terhapus akan merusak halaman.
  const { error } = await supabase.from("products").delete().eq("slug", slug);
  if (error) return { error: `Gagal menghapus: ${error.message}` };

  const stored = storedPaths((data.product_media ?? []).map((item) => item.path));
  if (stored.length > 0) await supabase.storage.from(PHOTO_BUCKET).remove(stored);

  updateTag(CATALOG_TAG);
  redirect("/admin");
}

/**
 * Path yang berupa objek bucket. Path berawalan "/" adalah aset bawaan di folder
 * public situs: tidak ada di bucket, jadi tidak ada yang perlu dihapus di sana.
 */
function storedPaths(paths: string[]) {
  return paths.filter((path) => !path.startsWith("/"));
}

async function productIdOf(
  supabase: Awaited<ReturnType<typeof createSupabaseSessionClient>>,
  slug: string,
) {
  const { data } = await supabase.from("products").select("id").eq("slug", slug).maybeSingle();
  return data?.id as string | undefined;
}

/**
 * Menambahkan satu foto atau video ke ujung galeri varian.
 *
 * Satu berkas per panggilan, bukan sekaligus. Panel mengirim berkas pilihan satu
 * per satu, jadi tiap permintaan tetap di bawah batas ukuran Server Action dan
 * satu berkas yang ditolak tidak menggagalkan yang lain.
 */
export async function unggahMedia(
  _prevState: ActionState,
  form: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const slug = text(form, "slug");
  const file = form.get("media");

  if (!(file instanceof File) || file.size === 0) {
    return { error: "Pilih dulu berkasnya." };
  }

  const isVideo = VIDEO_TYPES.includes(file.type);
  if (!isVideo && !PHOTO_TYPES.includes(file.type)) {
    return { error: `${file.name}: format harus WebP, JPEG, PNG, MP4, atau WebM.` };
  }

  const limit = isVideo ? MAX_VIDEO_BYTES : MAX_PHOTO_BYTES;
  if (file.size > limit) {
    const mb = (file.size / 1024 / 1024).toFixed(1);
    return {
      error: `${file.name} ${mb} MB, melebihi batas ${isVideo ? "10 MB untuk video" : "2 MB untuk foto"}.`,
    };
  }

  const supabase = await createSupabaseSessionClient();
  const productId = await productIdOf(supabase, slug);
  if (!productId) return { error: "Varian tidak ditemukan." };

  // Nama acak, bukan nama berkas asli: dua unggahan bernama sama tidak boleh
  // saling menimpa, dan nama asli bisa memuat karakter yang tidak aman di URL.
  const path = `${slug}/${crypto.randomUUID()}.${EXTENSIONS[file.type]}`;

  const { error: uploadError } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(path, file, { contentType: file.type });
  if (uploadError) return { error: `Gagal mengunggah ${file.name}: ${uploadError.message}` };

  const { data: last } = await supabase
    .from("product_media")
    .select("position")
    .eq("product_id", productId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("product_media").insert({
    product_id: productId,
    position: (last?.position ?? -1) + 1,
    kind: isVideo ? "video" : "image",
    path,
  });

  if (error) {
    // Objek yang tidak tercatat dibuang lagi supaya bucket tidak menumpuk sampah.
    await supabase.storage.from(PHOTO_BUCKET).remove([path]);
    return { error: `${file.name} terunggah tapi gagal dicatat: ${error.message}` };
  }

  updateTag(CATALOG_TAG);
  return { ok: `${file.name} ditambahkan.` };
}

export async function hapusMedia(
  _prevState: ActionState,
  form: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const id = text(form, "id");
  const supabase = await createSupabaseSessionClient();

  // Barisnya dihapus lebih dulu, objeknya menyusul. Objek yatim di bucket tidak
  // merusak apa pun; baris yang menunjuk objek terhapus akan merusak galeri.
  const { data, error } = await supabase
    .from("product_media")
    .delete()
    .eq("id", id)
    .select("path")
    .maybeSingle();

  if (error) return { error: `Gagal menghapus: ${error.message}` };
  if (!data) return { error: "Foto ini sudah tidak ada. Muat ulang halaman." };

  const stored = storedPaths([data.path]);
  if (stored.length > 0) await supabase.storage.from(PHOTO_BUCKET).remove(stored);

  updateTag(CATALOG_TAG);
  return { ok: "Foto dihapus." };
}

/**
 * Memindahkan satu media: selangkah ke depan, selangkah ke belakang, atau
 * langsung ke urutan pertama (`first`) supaya jadi foto utama.
 *
 * Seluruh galeri dinomori ulang 0, 1, 2, ... setiap kali, jadi celah atau posisi
 * kembar dari unggahan lama ikut rapi dengan sendirinya.
 */
export async function geserMedia(
  _prevState: ActionState,
  form: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const id = text(form, "id");
  const direction = text(form, "direction");
  const supabase = await createSupabaseSessionClient();

  const { data: target } = await supabase
    .from("product_media")
    .select("product_id")
    .eq("id", id)
    .maybeSingle();
  if (!target) return { error: "Foto ini sudah tidak ada. Muat ulang halaman." };

  const { data: rows, error } = await supabase
    .from("product_media")
    .select("id, position")
    .eq("product_id", target.product_id)
    .order("position", { ascending: true });
  if (error || !rows) return { error: `Gagal membaca galeri: ${error?.message}` };

  const order = rows.map((row) => row.id as string);
  const from = order.indexOf(id);
  const to = direction === "first" ? 0 : from + (direction === "up" ? -1 : 1);
  if (from < 0 || to < 0 || to >= order.length || to === from) return {};
  order.splice(to, 0, ...order.splice(from, 1));

  for (const [position, mediaId] of order.entries()) {
    const current = rows.find((row) => row.id === mediaId);
    if (current?.position === position) continue;
    const { error: updateError } = await supabase
      .from("product_media")
      .update({ position })
      .eq("id", mediaId);
    if (updateError) return { error: `Gagal mengubah urutan: ${updateError.message}` };
  }

  updateTag(CATALOG_TAG);
  return { ok: "Urutan foto diperbarui." };
}

export async function masuk(_prevState: ActionState, form: FormData): Promise<ActionState> {
  const email = text(form, "email");
  const password = String(form.get("password") ?? "");

  if (!email || !password) return { error: "Email dan kata sandi harus diisi." };

  const supabase = await createSupabaseSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  // Pesannya sengaja tidak membedakan email tidak terdaftar dari kata sandi
  // salah, supaya halaman ini tidak bisa dipakai menebak alamat email yang ada.
  if (error) return { error: "Email atau kata sandi salah." };

  redirect("/admin");
}

export async function keluar() {
  const supabase = await createSupabaseSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/masuk");
}
