import Link from "next/link";
import { Plus } from "lucide-react";

import { requireAdmin } from "@/lib/supabase/auth";
import { listVariants } from "@/app/admin/variants";
import { VariantList } from "@/components/admin/variant-list";
import { Button } from "@/components/ui/button";

/** Rute di balik login yang membaca cookie sesi; cangkang statis tidak berguna. */
export const instant = false;

export default async function AdminHome() {
  await requireAdmin();
  const variants = await listVariants();
  const visible = variants.filter((variant) => variant.visible).length;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Varian</h1>
          <p className="mt-1 text-sm text-muted">
            {visible} dari {variants.length} varian tampil di situs.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/baru">
            <Plus aria-hidden />
            Tambah varian
          </Link>
        </Button>
      </div>

      {variants.length === 0 ? (
        <p className="mt-6 rounded-lg border border-line bg-panel p-8 text-center text-sm">
          Belum ada varian. Mulai dengan menambah yang pertama.
        </p>
      ) : (
        <VariantList variants={variants} />
      )}
    </>
  );
}
