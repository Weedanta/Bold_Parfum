"use client";

import { Button } from "@/components/ui/button";

/** Galat saat membaca katalog. Pesan aslinya tetap ditulis untuk dilaporkan. */
export default function PanelError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div className="rounded-lg border border-line bg-panel p-6 sm:p-8">
      <h1 className="text-xl font-bold">Halaman ini gagal dimuat</h1>
      <p className="mt-2 text-sm text-muted">
        Biasanya karena koneksi ke database terputus sebentar. Datamu tidak berubah.
      </p>
      <p className="mt-3 text-caption text-faint">{error.digest ?? error.message}</p>
      <Button onClick={() => retry()} className="mt-5">
        Coba lagi
      </Button>
    </div>
  );
}
