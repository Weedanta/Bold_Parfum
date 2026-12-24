"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Trash2, Upload } from "lucide-react";

import { geserMedia, hapusMedia, unggahMedia, type ActionState } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

export type AdminMedia = {
  id: string;
  kind: "image" | "video";
  url: string;
};

const ACCEPT = "image/webp,image/jpeg,image/png,video/mp4,video/webm";
/** Di bawah batas 2 MB milik server, menyisakan ruang untuk hasil kompresi. */
const SHRINK_ABOVE = 1.8 * 1024 * 1024;
const MAX_EDGE = 2000;

/**
 * Foto dari ponsel biasanya di atas 2 MB. Daripada ditolak, ia dikecilkan dulu di
 * browser. Kalau browser tidak bisa membacanya, berkas asli dikirim apa adanya
 * dan server yang menjelaskan masalahnya.
 */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size <= SHRINK_ABOVE) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.85),
    );
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name, { type: blob.type });
  } catch {
    return file;
  }
}

/**
 * Foto dan video satu varian. Tiap tindakan langsung tersimpan, terpisah dari
 * tombol Simpan di form.
 *
 * Urutan diatur dengan tombol, bukan seret-lepas, supaya bisa dipakai dengan jari
 * di ponsel dan dengan keyboard.
 */
export function MediaPanel({ slug, media }: { slug: string; media: AdminMedia[] }) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [progress, setProgress] = useState<string>();
  const [notice, setNotice] = useState<ActionState>({});
  const [dragging, setDragging] = useState(false);

  // Kartu koleksi memakai gambar pertama; video tidak bisa jadi sampul.
  const coverId = media.find((item) => item.kind === "image")?.id;

  function upload(files: File[]) {
    if (files.length === 0 || busy) return;
    setNotice({});
    startTransition(async () => {
      const errors: string[] = [];
      let added = 0;

      // Satu per satu, berurutan: urutan galeri mengikuti urutan pilihan, dan tiap
      // permintaan tetap di bawah batas ukuran Server Action.
      for (const [index, file] of files.entries()) {
        setProgress(`Mengunggah ${index + 1} dari ${files.length}…`);
        try {
          const form = new FormData();
          form.set("slug", slug);
          form.set("media", await shrink(file));
          const result = await unggahMedia({}, form);
          if (result.error) errors.push(result.error);
          else added += 1;
        } catch {
          errors.push(`${file.name}: gagal terkirim. Periksa koneksi, lalu coba lagi.`);
        }
      }

      setProgress(undefined);
      setNotice({
        ok: added > 0 ? `${added} berkas ditambahkan.` : undefined,
        error: errors.length > 0 ? errors.join(" ") : undefined,
      });
      router.refresh();
    });
  }

  function run(action: typeof geserMedia, fields: Record<string, string>) {
    setNotice({});
    startTransition(async () => {
      const form = new FormData();
      for (const [key, value] of Object.entries(fields)) form.set(key, value);
      setNotice(await action({}, form));
    });
  }

  return (
    <div>
      {media.length > 0 ? (
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {media.map((item, index) => {
            const label = `${item.kind === "video" ? "video" : "foto"} ${index + 1}`;
            const isCover = item.id === coverId;
            return (
              <li key={item.id} className="overflow-hidden rounded-md border border-line">
                <div className="relative aspect-4/5 bg-raised">
                  {item.kind === "video" ? (
                    <video
                      src={item.url}
                      muted
                      playsInline
                      controls
                      preload="metadata"
                      className="size-full object-cover"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- pratinjau panel, sumbernya bisa aset lokal atau bucket
                    <img
                      src={item.url}
                      alt={`Pratinjau ${label}`}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  )}
                </div>

                <div className="flex min-h-11 items-center px-3 text-sm">
                  {isCover ? (
                    <span className="font-semibold">Foto utama</span>
                  ) : item.kind === "image" ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => run(geserMedia, { id: item.id, direction: "first" })}
                      className="link min-h-11 disabled:opacity-50"
                    >
                      Jadikan utama
                    </button>
                  ) : (
                    <span className="text-muted">Video</span>
                  )}
                </div>

                <div className="flex border-t border-line">
                  <IconButton
                    label={`Geser ${label} ke depan`}
                    disabled={busy || index === 0}
                    onClick={() => run(geserMedia, { id: item.id, direction: "up" })}
                  >
                    <ArrowLeft className="size-4" />
                  </IconButton>
                  <IconButton
                    label={`Geser ${label} ke belakang`}
                    disabled={busy || index === media.length - 1}
                    onClick={() => run(geserMedia, { id: item.id, direction: "down" })}
                  >
                    <ArrowRight className="size-4" />
                  </IconButton>
                  <IconButton
                    label={`Hapus ${label}`}
                    disabled={busy}
                    className="hover:text-danger"
                    onClick={() => {
                      if (window.confirm(`Hapus ${label}? Tidak bisa dibatalkan.`)) {
                        run(hapusMedia, { id: item.id });
                      }
                    }}
                  >
                    <Trash2 className="size-4" />
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ol>
      ) : null}

      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          upload(Array.from(event.dataTransfer.files));
        }}
        className={cn(
          "flex min-h-28 flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-line p-5 text-center text-sm transition-colors hover:border-ink has-[:focus-visible]:border-ink",
          media.length > 0 && "mt-3",
          dragging && "border-ink bg-raised",
          busy && "opacity-60",
        )}
      >
        <Upload className="size-5" aria-hidden />
        <span className="font-semibold">
          {progress ?? (busy ? "Menyimpan…" : "Pilih atau tarik foto ke sini")}
        </span>
        <span className="text-caption text-muted">
          Foto WebP, JPEG, atau PNG. Video MP4 atau WebM sampai 10 MB.
        </span>
        <input
          type="file"
          multiple
          accept={ACCEPT}
          disabled={busy}
          onChange={(event) => {
            upload(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
          className="sr-only"
        />
      </label>

      <div aria-live="polite" className="text-sm">
        {notice.error ? <p className="mt-3 text-danger">{notice.error}</p> : null}
        {notice.ok ? <p className="mt-3 text-ok">{notice.ok}</p> : null}
      </div>
    </div>
  );
}

function IconButton({
  label,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "type"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "flex min-h-11 flex-1 items-center justify-center text-muted hover:bg-raised hover:text-ink disabled:opacity-30",
        className,
      )}
      {...props}
    />
  );
}
