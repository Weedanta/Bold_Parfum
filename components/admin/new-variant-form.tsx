"use client";

import { useState } from "react";

import { buatVarian } from "@/app/admin/actions";
import { Choice, Field, PriceInput, TextInput } from "@/components/admin/form-fields";
import { useSave } from "@/components/admin/use-save";
import { Button } from "@/components/ui/button";
import { toSlug } from "@/lib/admin-variant";
import { CATEGORIES, CATEGORY_LABELS, STANDARD_SIZES } from "@/lib/products";

/**
 * Form varian baru: hanya nama, untuk siapa, dan harga.
 *
 * Kode dan alamat halaman sudah terisi sendiri. Alamat ikut mengetik bersama nama
 * sampai admin menyuntingnya; setelah itu ia tidak ditimpa lagi.
 */
export function NewVariantForm({ code }: { code: string }) {
  const { formRef, state, pending, onSubmit } = useSave(buatVarian);
  const [name, setName] = useState("");
  const [customSlug, setCustomSlug] = useState<string>();
  const slug = customSlug ?? toSlug(name);

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className="mt-6 flex flex-col gap-6 rounded-lg border border-line bg-panel p-4 sm:p-6"
    >
      <Field label="Nama">
        <TextInput
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Misalnya Midnight Oud"
          autoComplete="off"
          required
        />
      </Field>

      <Choice
        name="category"
        legend="Untuk"
        options={CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] }))}
        defaultValue="pria"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        {STANDARD_SIZES.map(({ ml, price }) => (
          <PriceInput key={ml} ml={ml} defaultValue={price} />
        ))}
      </div>

      <div className="grid gap-5 border-t border-line pt-6 sm:grid-cols-2">
        <Field label="Kode" hint="Terisi otomatis, melanjutkan nomor terakhir.">
          <TextInput name="code" defaultValue={code} required />
        </Field>
        <Field label="Alamat halaman" hint={`/koleksi/${slug || "nama-varian"}`}>
          <TextInput
            name="slug"
            value={slug}
            onChange={(event) => setCustomSlug(event.target.value || undefined)}
            spellCheck={false}
            required
          />
        </Field>
      </div>

      {state.error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Membuat…" : "Buat varian"}
      </Button>
    </form>
  );
}
