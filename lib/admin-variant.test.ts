import assert from "node:assert/strict";
import { test } from "node:test";

import { missingParts, nextCode, parseRupiah, toSlug } from "@/lib/admin-variant";
import { deepTint } from "@/lib/color";
import { labelLayout, labelLetters } from "@/lib/label";
import { seedProducts } from "@/lib/seed/products.seed";

test("varian lengkap tidak punya kekurangan", () => {
  const full = { hasPhoto: true, story: "a", family: "b", noteCount: 3, traitCount: 2 };
  assert.deepEqual(missingParts(full), []);
});

test("draf baru menyebut semua bagian yang kosong", () => {
  const draft = { hasPhoto: false, story: " ", family: "", noteCount: 0, traitCount: 0 };
  assert.deepEqual(
    missingParts(draft).map((part) => part.section),
    ["foto", "info", "wangi", "kuis"],
  );
});

test("kode berikutnya melanjutkan nomor terbesar, bukan jumlah varian", () => {
  assert.equal(nextCode(["TB-01", "TB-15", "TB-03"]), "TB-16");
  assert.equal(nextCode([]), "TB-01");
});

test("alamat halaman membuang aksen dan tanda baca", () => {
  assert.equal(toSlug("Rêve d'Or"), "reve-d-or");
  assert.equal(toSlug("  Midnight Oud! "), "midnight-oud");
});

test("harga dibaca dengan atau tanpa titik", () => {
  assert.equal(parseRupiah("Rp 149.000"), 149000);
  assert.equal(parseRupiah("149000"), 149000);
  assert.equal(parseRupiah(""), null);
});

test("latar yang sudah gelap tidak berubah, yang terang digelapkan", () => {
  for (const product of seedProducts) {
    assert.equal(deepTint(product.atmosphere.to), product.atmosphere.to.toLowerCase());
  }
  assert.notEqual(deepTint("#c5a880"), "#c5a880");
  assert.equal(deepTint("bukan warna"), "#121212");
});

test("susunan huruf label mengikuti botol, varian baru memakai inisial", () => {
  assert.equal(labelLetters("Éclat", "eclat"), "ELCT");
  assert.equal(labelLetters("Midnight Tide", "midnight-tide"), "MT");
  assert.equal(labelLetters("Rosé"), "ROSE");
  assert.equal(labelLayout("CROWN").items.filter((item) => item.accent).length, 1);
});
