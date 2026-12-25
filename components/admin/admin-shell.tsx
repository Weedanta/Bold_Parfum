"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";

import { keluar } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { Emblem } from "@/components/emblem";

const NAV = [
  { href: "/admin", label: "Varian" },
  { href: "/admin/baru", label: "Tambah varian" },
];

/**
 * Kerangka panel admin: satu bilah menu di atas, sama di ponsel dan komputer.
 *
 * Daftar varian tidak diulang di samping. Mencari dan memilih varian punya satu
 * tempat, yaitu halaman Varian, dan pindah ke varian sebelah ada di halaman edit.
 */
export function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <>
      <header className="border-b border-line bg-panel">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 px-4 sm:px-6">
          <Link href="/admin" className="flex items-center gap-2.5 py-2 font-display text-lg">
            <Emblem size={36} className="self-center" />
            The Bold <span className="font-sans text-sm text-muted">Admin</span>
          </Link>

          <nav
            aria-label="Menu admin"
            className="order-last -mx-2 flex w-full gap-1 sm:order-none sm:mx-0 sm:w-auto"
          >
            {NAV.map((item) => {
              const active =
                item.href === "/admin" ? pathname !== "/admin/baru" : pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center border-b-2 px-3 text-sm font-semibold transition-colors",
                    active
                      ? "border-ink text-ink"
                      : "border-transparent text-muted hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center gap-2 rounded-md px-3 text-sm text-muted hover:bg-raised hover:text-ink"
            >
              <ExternalLink className="size-4" aria-hidden />
              <span className="max-sm:sr-only">Buka situs</span>
            </a>
            <form action={keluar}>
              <button
                type="submit"
                title={`Keluar dari ${email}`}
                className="flex min-h-11 items-center gap-2 rounded-md px-3 text-sm text-muted hover:bg-raised hover:text-ink"
              >
                <LogOut className="size-4" aria-hidden />
                <span className="max-sm:sr-only">Keluar</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </>
  );
}
