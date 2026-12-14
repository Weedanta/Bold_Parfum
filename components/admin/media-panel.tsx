"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";

import {
  geserMedia,
  hapusMedia,
  unggahMedia,
  type ActionState,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export type AdminMedia = {
  id: string;
  kind: "image" | "video";
  url: string;
};

/**
 * Galeri foto dan video satu varian.
 *
 * Media teratas adalah foto utama: dipakai kartu koleksi, hasil kuis, dan gambar
 * share. Urutan diatur dengan tombol naik/turun, bukan seret-lepas, supaya tetap
 * bisa dipakai dengan jari di ponsel dan dengan keyboard.
 *
 * Batas ukuran diperiksa di tiga lapis: `accept` di input menyaring pemilih
 * berkas, Server Action menolak berkas yang lolos (foto 2 MB, video 10 MB), dan
 * bucket Supabase menolak yang lolos keduanya.
 */
export function MediaPanel({ slug, media }: { slug: string; media: AdminMedia[] }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, startUpload] = useTransition();
  const [uploadState, setUploadState] = useState<ActionState>({});
  const [progress, setProgress] = useState<string>();

  const [moveState, move, moving] = useActionState<ActionState, FormData>(geserMedia, {});
  const [removeState, remove, removing] = useActionState<ActionState, FormData>(hapusMedia, {});

  const busy = uploading || moving || removing;
  const error = uploadState.error ?? moveState.error ?? removeState.error;
  const ok = uploadState.ok ?? removeState.ok ?? moveState.ok;

  function upload() {
    const files = Array.from(fileInput.current?.files ?? []);
    if (files.length === 0) {
      setUploadState({ error: "Pilih dulu berkasnya." });
      return;
    }

    startUpload(async () => {
      const errors: string[] = [];
      let added = 0;

      // Satu per satu, berurutan: urutan di galeri mengikuti urutan pilihan, dan
      // tiap permintaan tetap kecil.
      for (const [index, file] of files.entries()) {
        setProgress(`Mengunggah ${index + 1} dari ${files.length}…`);
        const form = new FormData();
        form.set("slug", slug);
        form.set("media", file);
        const result = await unggahMedia({}, form);
        if (result.error) errors.push(result.error);
        else added += 1;
      }

      setProgress(undefined);
      if (fileInput.current) fileInput.current.value = "";
      setUploadState(
        errors.length > 0
          ? { error: errors.join(" ") }
          : { ok: `${added} berkas ditambahkan ke galeri.` },
      );
      router.refresh();
    });
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="text-base text-ink">Galeri</h2>
      <p className="mt-1 text-caption text-faint">
        Media teratas jadi foto utama di kartu koleksi dan hasil kuis.
      </p>

      {media.length === 0 ? (
        <p className="mt-4 rounded-xl border border-line bg-obsidian p-4 text-center text-caption text-muted">
          Belum ada foto. Situs menampilkan siluet botol.
        </p>
      ) : (
        <ol className="mt-4 flex flex-col gap-2">
          {media.map((item, index) => (
            <li
              key={item.id}
              className="flex items-center gap-2 rounded-xl border border-line bg-obsidian p-2"
            >
              <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-surface">
                {item.kind === "video" ? (
                  <video src={item.url} muted playsInline className="size-full object-cover" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- pratinjau kecil, sumbernya bisa aset lokal atau bucket
                  <img src={item.url} alt="" className="size-full object-cover" />
                )}
              </div>

              <span className="min-w-0 flex-1 text-caption text-muted">
                {index === 0 ? "Utama" : item.kind === "video" ? "Video" : `Foto ${index + 1}`}
              </span>

              <form action={move}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="direction" value="up" />
                <IconButton label="Geser ke atas" disabled={busy || index === 0}>
                  <ArrowUp className="size-4" />
                </IconButton>
              </form>
              <form action={move}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="direction" value="down" />
                <IconButton label="Geser ke bawah" disabled={busy || index === media.length - 1}>
                  <ArrowDown className="size-4" />
                </IconButton>
              </form>
              <form
                action={remove}
                onSubmit={(event) => {
                  if (!window.confirm("Hapus media ini dari galeri?")) event.preventDefault();
                }}
              >
                <input type="hidden" name="id" value={item.id} />
                <IconButton label="Hapus" disabled={busy} danger>
                  <Trash2 className="size-4" />
                </IconButton>
              </form>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-5 flex flex-col gap-3">
        <input
          ref={fileInput}
          type="file"
          multiple
          accept="image/webp,image/jpeg,image/png,video/mp4,video/webm"
          aria-label="Pilih foto atau video"
          className="text-sm text-muted file:mr-3 file:cursor-pointer file:rounded-full file:border file:border-line file:bg-obsidian file:px-4 file:py-2 file:text-sm file:text-ink"
        />
        <p className="text-caption text-faint">
          Foto maksimal 2 MB (WebP, JPEG, PNG). Video maksimal 10 MB (MP4, WebM). Bisa pilih
          beberapa sekaligus.
        </p>
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={upload}>
          {progress ?? "Tambah ke galeri"}
        </Button>
      </div>

      {error ? (
        <p role="alert" className="mt-4 text-sm text-red-300">
          {error}
        </p>
      ) : ok ? (
        <p role="status" className="mt-4 text-sm text-gold-bright">
          {ok}
        </p>
      ) : null}
    </section>
  );
}

function IconButton({
  label,
  disabled,
  danger,
  children,
}: {
  label: string;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      aria-label={label}
      title={label}
      disabled={disabled}
      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors disabled:opacity-30 ${
        danger ? "hover:border-red-300/50 hover:text-red-300" : "hover:border-ink/30 hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
