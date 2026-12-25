import Link from "next/link";
import { cacheLife } from "next/cache";
import { MessageCircle } from "lucide-react";

import { site, socialLinks } from "@/lib/site";
import { whatsappGeneralLink } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { Emblem } from "@/components/emblem";

const groups = [
  {
    label: "Belanja",
    links: [
      { label: "Semua koleksi", href: "/koleksi" },
      { label: "Parfum pria", href: "/koleksi?kategori=pria" },
      { label: "Parfum wanita", href: "/koleksi?kategori=wanita" },
      { label: "Kuis aroma", href: "/kuis" },
    ],
  },
  {
    label: "Bantuan",
    links: [
      { label: "Cara pesan", href: "/tentang#cara-pesan" },
      { label: "Beli langsung", href: "/tentang#beli-langsung" },
      { label: "Tukar varian", href: "/tentang#pengembalian" },
      { label: "Pertanyaan umum", href: "/tentang#faq" },
      { label: "Tentang The Bold", href: "/tentang" },
    ],
  },
];

/**
 * Tahun hak cipta dibaca di dalam `use cache` berumur harian: dengan Cache
 * Components, `new Date()` tidak boleh dibaca saat prerender di luar cache.
 */
export async function SiteFooter() {
  "use cache";
  cacheLife("days");

  return (
    <footer className="mt-24 bg-panel md:mt-32">
      <div className="shell grid gap-12 py-14 md:grid-cols-12 md:py-20">
        <div className="flex flex-col gap-6 sm:flex-row sm:gap-8 md:col-span-6">
          <Emblem size={152} className="-ml-1" />
          <div>
            <p className="font-display text-heading">Ragu pilih yang mana?</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              Tanya soal wangi, ukuran, atau pesananmu ke {site.contact.name},{" "}
              <span className="whitespace-nowrap">{site.contact.phone}</span>.
            </p>
            <Button asChild variant="outline" className="mt-5">
              <a href={whatsappGeneralLink()} target="_blank" rel="noopener noreferrer">
                <MessageCircle />
                Tanya lewat WhatsApp
              </a>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 md:col-span-5 md:col-start-8">
          {groups.map((group) => (
            <nav key={group.label} aria-label={group.label}>
              <p className="text-sm font-semibold">{group.label}</p>
              <ul className="mt-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-10 items-center text-sm text-muted hover:text-ink hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line py-6 text-caption text-faint">
        <p>
          &copy; {new Date().getFullYear()} {site.name}
        </p>
        {socialLinks.length > 0 ? (
          <ul className="flex gap-6">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className="link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </footer>
  );
}
