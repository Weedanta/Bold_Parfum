import type { Metadata } from "next";
import Link from "next/link";

import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { LabelMark } from "@/components/label-mark";

export const metadata: Metadata = { title: "Halaman tidak ditemukan" };

export default function NotFound() {
  return (
    <main className="shell flex flex-1 flex-col justify-center py-16">
      <LabelMark letters="404" className="h-44 self-start" />
      <h1 className="mt-10 max-w-2xl font-display text-title text-balance">
        Halaman ini tidak ada
      </h1>
      <p className="mt-4 max-w-md leading-relaxed text-muted">
        Mungkin alamatnya salah ketik, atau variannya sudah tidak dijual di {site.name}.
      </p>
      <div className="mt-8 flex flex-wrap gap-2.5">
        <Button asChild>
          <Link href="/koleksi">Lihat koleksi</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Ke beranda</Link>
        </Button>
      </div>
    </main>
  );
}
