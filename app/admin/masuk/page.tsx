import Link from "next/link";
import { redirect } from "next/navigation";

import { getAdminSession } from "@/lib/supabase/auth";
import { LoginForm } from "@/components/admin/login-form";
import { Emblem } from "@/components/emblem";

/** Halaman ini membaca cookie sesi, jadi tidak ada yang bisa diprerender. */
export const instant = false;

export default async function LoginPage() {
  // Yang sudah masuk tidak perlu melihat form ini lagi.
  if (await getAdminSession()) redirect("/admin");

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-lg border border-line bg-panel p-6 sm:p-8">
        <p className="flex items-center gap-3 font-display text-xl">
          <Emblem size={56} className="self-center" />
          The Bold
        </p>
        <h1 className="mt-4 text-2xl font-bold">Masuk sebagai admin</h1>
        <p className="mt-1 text-sm text-muted">Untuk mengatur varian, harga, dan stok.</p>

        <LoginForm />
      </div>
      <Link
        href="/"
        className="mt-4 inline-flex min-h-11 items-center text-sm text-muted hover:text-ink"
      >
        Kembali ke situs
      </Link>
    </main>
  );
}
