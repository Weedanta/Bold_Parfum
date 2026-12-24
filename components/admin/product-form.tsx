"use client";

import { useState } from "react";

import { simpanVarian, type ActionState } from "@/app/admin/actions";
import {
  ChipInput,
  Choice,
  Field,
  PriceInput,
  Switch,
  TextArea,
  TextInput,
} from "@/components/admin/form-fields";
import { LookFields } from "@/components/admin/look-fields";
import { NotesEditor } from "@/components/admin/notes-editor";
import { SECTIONS, type SectionId } from "@/components/admin/sections";
import { useSave, useUnsavedGuard } from "@/components/admin/use-save";
import { Button } from "@/components/ui/button";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  SILLAGES,
  SIZES,
  STOCKS,
  STOCK_LABELS,
  TRAITS,
  TRAIT_LABELS,
  VIBES,
  VIBE_LABELS,
  type Category,
  type Note,
  type Sillage,
  type Size,
  type Stock,
  type Vibe,
  type Weights,
} from "@/lib/products";

/** Baris apa adanya dari database, termasuk kolom yang tidak dipakai situs publik. */
export type AdminProduct = {
  slug: string;
  code: string;
  name: string;
  subtitle: string;
  category: Category;
  family: string;
  vibes: Vibe[];
  juice: string;
  atmosphere_label: string;
  atmosphere_from: string;
  atmosphere_to: string;
  story: string;
  longevity_min: number;
  longevity_max: number;
  sillage: Sillage;
  occasions: string[];
  badges: string[];
  notes: Note[];
  sizes: { ml: Size; price: number }[];
  traits: Weights;
  featured_for: Category | null;
  sort_order: number;
  is_published: boolean;
  stock_status: Stock;
};

const STRENGTHS = [
  { value: "0", label: "Tidak" },
  { value: "1", label: "Sedikit" },
  { value: "2", label: "Cukup" },
  { value: "3", label: "Kuat" },
];

/**
 * Form edit varian, urut dari yang paling sering diubah.
 *
 * `photos` disisipkan sebagai anak karena galeri menyimpan sendiri tiap
 * tindakannya, terpisah dari tombol Simpan.
 */
export function ProductForm({
  product,
  photos,
}: {
  product: AdminProduct;
  photos: React.ReactNode;
}) {
  const [dirty, setDirty] = useState(false);
  const markDirty = () => setDirty(true);

  async function save(previous: ActionState, form: FormData) {
    const result = await simpanVarian(previous, form);
    if (result.error) setDirty(true);
    return result;
  }

  const { formRef, state, pending, onSubmit } = useSave(save);
  useUnsavedGuard(dirty);

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        // Dilepas sekarang, bukan setelah tersimpan: ketikan yang masuk selagi
        // menyimpan harus tetap terhitung sebagai perubahan baru.
        setDirty(false);
        onSubmit(event);
      }}
      onChange={(event) => {
        // Pemilih berkas di galeri tidak punya `name` dan tidak ikut form ini.
        if ((event.target as unknown as HTMLInputElement).name) markDirty();
      }}
      className="flex flex-col gap-5"
    >
      <input type="hidden" name="slug" value={product.slug} />
      {/* Dua kolom lama yang tidak lagi tampil di situs. Dikirim apa adanya supaya
          menyimpan form ini tidak menghapus isinya. */}
      <input type="hidden" name="atmosphere_label" value={product.atmosphere_label} />
      <input type="hidden" name="atmosphere_from" value={product.atmosphere_from} />

      <Section id="jual">
        <Switch name="is_published" label="Tampil di situs" defaultChecked={product.is_published} />
        <Choice
          name="stock_status"
          legend="Stok"
          options={STOCKS.map((stock) => ({ value: stock, label: STOCK_LABELS[stock] }))}
          defaultValue={product.stock_status}
          hint="Stok kosong tetap dipajang tapi tidak bisa dibeli. Preorder tetap bisa dipesan."
        />
        <div className="grid gap-5 sm:grid-cols-2">
          {SIZES.map((ml) => (
            <PriceInput
              key={ml}
              ml={ml}
              defaultValue={product.sizes.find((size) => size.ml === ml)?.price}
            />
          ))}
        </div>
      </Section>

      <Section id="foto" intro="Langsung tersimpan begitu dipilih, tanpa menekan Simpan.">
        {photos}
      </Section>

      <Section id="info">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nama">
            <TextInput name="name" defaultValue={product.name} required />
          </Field>
          <Field label="Kalimat pendek" hint="Tampil tepat di bawah nama.">
            <TextInput name="subtitle" defaultValue={product.subtitle} />
          </Field>
        </div>
        <Choice
          name="category"
          legend="Untuk"
          options={CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] }))}
          defaultValue={product.category}
        />
        <Field label="Cerita" hint="Dua sampai empat kalimat tentang wangi dan suasananya.">
          <TextArea name="story" defaultValue={product.story} />
        </Field>
        <ChipInput
          name="occasions"
          label="Cocok untuk"
          placeholder="Misalnya Kantor, lalu Enter"
          defaultValue={product.occasions}
          onEdit={markDirty}
        />
        <ChipInput
          name="badges"
          label="Label"
          placeholder="Misalnya Best Seller, lalu Enter"
          hint="Tampil di halaman varian. Boleh kosong."
          defaultValue={product.badges}
          suggestions={["Best Seller", "Signature", "Night Out"]}
          onEdit={markDirty}
        />
      </Section>

      <Section id="wangi">
        <Field label="Jenis wangi" hint="Misalnya Fresh Spicy Amber. Tampil di kartu koleksi.">
          <TextInput name="family" defaultValue={product.family} />
        </Field>

        <fieldset>
          <legend className="text-sm font-semibold">Karakter</legend>
          <p className="text-caption text-muted">
            Varian ini muncul saat pembeli memilih karakter tersebut di halaman Koleksi.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {VIBES.map((vibe) => (
              <label
                key={vibe}
                className="flex min-h-11 items-center gap-2.5 rounded-md border border-line px-3.5 text-sm hover:border-ink has-[:checked]:border-ink has-[:checked]:font-semibold"
              >
                <input
                  type="checkbox"
                  name="vibes"
                  value={vibe}
                  defaultChecked={product.vibes.includes(vibe)}
                  className="size-4 accent-ink"
                />
                {VIBE_LABELS[vibe]}
              </label>
            ))}
          </div>
        </fieldset>

        <NotesEditor notes={product.notes} onEdit={markDirty} />

        <fieldset>
          <legend className="text-sm font-semibold">Tahan di kulit</legend>
          <div className="mt-1.5 flex items-center gap-2.5 text-sm">
            <TextInput
              name="longevity_min"
              type="number"
              min={1}
              aria-label="Paling singkat, jam"
              defaultValue={product.longevity_min}
              className="w-20"
            />
            sampai
            <TextInput
              name="longevity_max"
              type="number"
              min={1}
              aria-label="Paling lama, jam"
              defaultValue={product.longevity_max}
              className="w-20"
            />
            jam
          </div>
        </fieldset>

        <Choice
          name="sillage"
          legend="Kekuatan wangi"
          options={SILLAGES.map((value) => ({ value, label: value }))}
          defaultValue={product.sillage}
          hint="Lembut tercium dari dekat, sedang saat berpapasan, kuat sampai seisi ruangan."
        />
      </Section>

      <Section
        id="kuis"
        intro="Kuis memilih varian yang sifatnya paling mirip jawaban pembeli. Kalau semuanya Tidak, varian ini tidak pernah disarankan."
      >
        <div className="grid gap-x-8 gap-y-5 md:grid-cols-2">
          {TRAITS.map((trait) => (
            <Choice
              key={trait}
              name={`trait_${trait}`}
              legend={TRAIT_LABELS[trait]}
              options={STRENGTHS}
              defaultValue={String(product.traits[trait] ?? 0)}
            />
          ))}
        </div>
      </Section>

      <Section id="tampilan">
        <LookFields
          name={product.name}
          slug={product.slug}
          juice={product.juice}
          background={product.atmosphere_to}
        />
        <Choice
          name="featured_for"
          legend="Pilihan bulan ini"
          options={[
            { value: "", label: "Tidak" },
            ...CATEGORIES.map((value) => ({
              value: value as string,
              label: `Di deretan ${CATEGORY_LABELS[value].toLowerCase()}`,
            })),
          ]}
          defaultValue={product.featured_for ?? ""}
          hint="Tampil paling depan di beranda. Satu varian per deretan, yang lama otomatis diganti."
        />
        <Field label="Urutan di koleksi" hint="Angka kecil tampil lebih dulu.">
          <TextInput
            name="sort_order"
            type="number"
            defaultValue={product.sort_order}
            className="max-w-28"
          />
        </Field>
      </Section>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-end gap-x-4 gap-y-2 border-t border-line bg-panel px-4 py-3 sm:mx-0 sm:rounded-lg sm:border">
        <p aria-live="polite" className="mr-auto text-sm">
          {pending ? (
            <span className="text-muted">Menyimpan…</span>
          ) : state.error ? (
            <span className="font-semibold text-danger">{state.error}</span>
          ) : dirty ? (
            <span className="text-warn">Ada perubahan yang belum disimpan</span>
          ) : state.ok ? (
            <span className="text-ok">{state.ok}</span>
          ) : (
            <span className="text-muted">Belum ada perubahan</span>
          )}
        </p>
        <Button type="submit" disabled={pending}>
          Simpan
        </Button>
      </div>
    </form>
  );
}

function Section({
  id,
  intro,
  children,
}: {
  id: SectionId;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-judul`}
      className="scroll-mt-16 rounded-lg border border-line bg-panel p-4 sm:p-6 lg:scroll-mt-6"
    >
      <h2 id={`${id}-judul`} className="text-lg font-bold">
        {SECTIONS.find((section) => section.id === id)?.label}
      </h2>
      {intro ? <p className="mt-1 max-w-prose text-sm text-muted">{intro}</p> : null}
      <div className="mt-5 flex flex-col gap-6">{children}</div>
    </section>
  );
}
