import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { requireAdmin } from "@/lib/supabase/auth";
import { listVariants } from "@/app/admin/variants";
import { NewVariantForm } from "@/components/admin/new-variant-form";
import { nextCode } from "@/lib/admin-variant";

/** Sama seperti rute panel lain: di balik login, cangkang statis tidak berguna. */
export const instant = false;

export default async function NewVariantPage() {
  await requireAdmin();
  const variants = await listVariants();

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/admin"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Semua varian
      </Link>
      <h1 className="mt-2 text-2xl font-bold">Tambah varian</h1>
      <p className="mt-1 text-sm text-muted">
        Foto, cerita, dan wangi diisi setelah ini. Varian belum tampil di situs sampai kamu
        menyalakannya.
      </p>

      <NewVariantForm code={nextCode(variants.map((variant) => variant.code))} />
    </div>
  );
}
