import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function VariantNotFound() {
  return (
    <div className="rounded-lg border border-line bg-panel p-6 sm:p-8">
      <h1 className="text-xl font-bold">Varian ini tidak ada</h1>
      <p className="mt-2 text-sm text-muted">Mungkin sudah dihapus, atau alamatnya salah ketik.</p>
      <Button asChild className="mt-5">
        <Link href="/admin">Lihat semua varian</Link>
      </Button>
    </div>
  );
}
