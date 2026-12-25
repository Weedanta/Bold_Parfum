"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { site, socialLinks } from "@/lib/site";
import { whatsappGeneralLink } from "@/lib/whatsapp";
import { useCart } from "@/components/cart-provider";
import { CartSheet } from "@/components/cart-sheet";
import { Emblem } from "@/components/emblem";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const nav = [
  { label: "Koleksi", href: "/koleksi" },
  { label: "Kuis aroma", href: "/kuis" },
  { label: "Tentang", href: "/tentang" },
];

const mobileNav = [
  { label: "Semua koleksi", href: "/koleksi" },
  { label: "Parfum pria", href: "/koleksi?kategori=pria" },
  { label: "Parfum wanita", href: "/koleksi?kategori=wanita" },
  { label: "Kuis aroma", href: "/kuis" },
  { label: "Tentang & bantuan", href: "/tentang" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const cart = useCart();
  const [scrolled, setScrolled] = useState(false);

  // PRD 5.2: halaman kuis bersih tanpa navigasi, cukup jalan keluar.
  const isQuiz = pathname === "/kuis";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-200",
        // Di puncak halaman header tembus pandang supaya foto dan warna varian
        // naik sampai tepi layar. Begitu digulir ia jadi hitam pekat.
        scrolled ? "bg-ground" : "bg-transparent",
      )}
    >
      <div className="shell grid h-16 grid-cols-[1fr_auto] items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="flex items-center gap-2.5 justify-self-start font-display text-2xl">
          <Emblem size={44} className="self-center" />
          {site.name}
        </Link>

        {isQuiz ? (
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2 justify-self-end text-sm font-semibold text-muted hover:text-ink md:col-start-3"
          >
            Keluar kuis <X className="size-4" />
          </Link>
        ) : (
          <>
            <nav aria-label="Navigasi utama" className="hidden md:block">
              <ul className="flex items-center gap-8">
                {nav.map((item) => {
                  const active = pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-11 items-center border-b-2 text-sm font-semibold",
                          active ? "border-ink" : "border-transparent hover:border-ink/50",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="-mr-2 flex items-center justify-self-end">
              <button
                type="button"
                onClick={cart.open}
                className="flex min-h-11 items-center gap-2 rounded-md px-2.5 text-sm font-semibold hover:bg-ink/10"
                aria-label={`Buka keranjang, ${cart.count} botol`}
              >
                <span className="hidden md:inline">Keranjang</span>
                <span className="relative">
                  <ShoppingBag className="size-5" />
                  {cart.count > 0 ? (
                    <span className="absolute -top-2 -right-2.5 flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-ink px-1 text-[0.6875rem] font-bold text-ground tabular-nums">
                      {cart.count}
                    </span>
                  ) : null}
                </span>
              </button>
              <MobileMenu />
            </div>
          </>
        )}
      </div>

      <CartSheet />
    </header>
  );
}

function MobileMenu() {
  const help = [{ label: "Tanya lewat WhatsApp", href: whatsappGeneralLink() }, ...socialLinks];

  return (
    <Sheet>
      <SheetTrigger
        aria-label="Buka menu"
        className="ml-1 flex size-11 items-center justify-center rounded-md hover:bg-ink/10 md:hidden"
      >
        <Menu className="size-6" />
      </SheetTrigger>
      <SheetContent aria-describedby={undefined}>
        <SheetTitle className="flex h-16 items-center px-5 text-sm font-semibold text-muted">
          Menu
        </SheetTitle>
        <nav aria-label="Navigasi utama" className="px-5">
          <ul>
            {mobileNav.map((item) => (
              <li key={item.href} className="border-b border-line">
                <SheetClose asChild>
                  <Link
                    href={item.href}
                    className="flex min-h-15 items-center font-display text-2xl"
                  >
                    {item.label}
                  </Link>
                </SheetClose>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="mt-auto px-5 pb-8">
          {help.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link inline-flex min-h-11 items-center text-sm font-semibold"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
