/**
 * Memindahkan galeri bawaan dari public/products ke bucket product-photos.
 *
 * Jalankan: npm run upload:photos
 *
 * OPSIONAL. Seed mencatat galeri bawaan sebagai `/products/<berkas>`, yaitu aset
 * statis yang ikut ter-deploy bersama situs, dan itu sudah berjalan. Skrip ini
 * hanya untuk yang ingin seluruh media berada di Supabase Storage, misalnya
 * supaya folder public/products bisa dibuang dari repo.
 *
 * Butuh SUPABASE_SERVICE_ROLE_KEY di .env.local (Dashboard > Project Settings >
 * API Keys > secret). Kunci itu melewati RLS, jadi hanya dipakai di sini, di
 * mesin sendiri, tidak pernah oleh situs. Jangan diberi awalan NEXT_PUBLIC_.
 *
 * Aman dijalankan berulang: berkas yang sudah ada ditimpa dengan isi yang sama,
 * dan baris yang path-nya sudah dipindah tidak cocok lagi dengan path lama.
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import { createClient } from "@supabase/supabase-js";

import { SEED_MEDIA } from "@/lib/seed/products.seed";
import { PHOTO_BUCKET } from "@/lib/supabase/server";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local lebih dulu.",
  );
  process.exit(1);
}

const CONTENT_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let moved = 0;
let failed = 0;

for (const [slug, files] of Object.entries(SEED_MEDIA)) {
  for (const file of files) {
    const localPath = `/products/${file}`;
    const objectPath = `${slug}/${file}`;
    const body = readFileSync(path.join(process.cwd(), "public", "products", file));

    const { error: uploadError } = await supabase.storage.from(PHOTO_BUCKET).upload(objectPath, body, {
      upsert: true,
      contentType: CONTENT_TYPES[path.extname(file).toLowerCase()],
    });
    if (uploadError) {
      console.error(`✗ ${file}: ${uploadError.message}`);
      failed += 1;
      continue;
    }

    const { error } = await supabase
      .from("product_media")
      .update({ path: objectPath })
      .eq("path", localPath);
    if (error) {
      console.error(`✗ ${file} terunggah tapi gagal dicatat: ${error.message}`);
      failed += 1;
      continue;
    }

    console.log(`✓ ${objectPath}`);
    moved += 1;
  }
}

console.log(`\n${moved} berkas dipindah, ${failed} gagal.`);
console.log("Katalog situs memakai cache: simpan satu varian di panel admin untuk menyegarkannya.");
if (failed > 0) process.exit(1);
