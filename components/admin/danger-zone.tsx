"use client";

import { useState } from "react";

import { hapusVarian } from "@/app/admin/actions";
import { Field, TextInput } from "@/components/admin/form-fields";
import { useSave } from "@/components/admin/use-save";
import { Button } from "@/components/ui/button";

/**
 * Penghapusan varian.
 *
 * Tombolnya baru hidup setelah nama varian diketik persis. Server memeriksa ulang
 * nama yang sama terhadap database; yang di sini hanya mencegah salah klik,
 * karena tidak ada tombol batal setelahnya.
 */
export function DangerZone({ slug, name }: { slug: string; name: string }) {
  const { formRef, state, pending, onSubmit } = useSave(hapusVarian);
  const [confirm, setConfirm] = useState("");

  return (
    <section
      id="hapus"
      aria-labelledby="hapus-judul"
      className="mt-5 scroll-mt-16 rounded-lg border border-danger/40 bg-panel p-4 sm:p-6 lg:scroll-mt-6"
    >
      <h2 id="hapus-judul" className="text-lg font-bold">
        Hapus varian
      </h2>
      <p className="mt-1 max-w-prose text-sm text-muted">
        Harga, cerita, bahan wangi, dan semua foto {name} ikut terhapus dan tidak bisa
        dikembalikan. Kalau hanya ingin menyembunyikannya, matikan{" "}
        <a href="#jual" className="link text-ink">
          Tampil di situs
        </a>
        .
      </p>

      <form ref={formRef} onSubmit={onSubmit} className="mt-5 flex flex-wrap items-end gap-3">
        <input type="hidden" name="slug" value={slug} />
        <Field label={`Ketik ${name} untuk menghapus`} className="w-64 max-w-full">
          <TextInput
            name="confirm"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
        <Button type="submit" variant="danger" disabled={confirm.trim() !== name || pending}>
          {pending ? "Menghapus…" : "Hapus permanen"}
        </Button>
        {state.error ? (
          <p role="alert" className="w-full text-sm text-danger">
            {state.error}
          </p>
        ) : null}
      </form>
    </section>
  );
}
