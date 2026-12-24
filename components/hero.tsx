import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";

/**
 * Foto sampul. Ditulis tetap karena dipotong khusus untuk bidang setinggi layar,
 * tapi tautannya disaring ke katalog: varian yang ditarik admin tidak pernah
 * menyisakan tautan mati di sini.
 */
const PANELS = [
  { slug: "crown", name: "Crown", image: "/hero/crown.webp" },
  { slug: "midnight-tide", name: "Midnight Tide", image: "/hero/midnight-tide.webp" },
  { slug: "midnight-siren", name: "Midnight Siren", image: "/hero/midnight-siren.webp" },
];

export function Hero({ available, offer }: { available: string[]; offer: string }) {
  const listed = PANELS.filter((panel) => available.includes(panel.slug));
  const panels = listed.length > 0 ? listed : [];

  return (
    <section className="relative -mt-16 h-[92svh] max-h-[62rem] min-h-[36rem] overflow-hidden">
      <div className="flex h-full gap-1">
        {panels.map((panel, index) => (
          <Link
            key={panel.slug}
            href={`/koleksi/${panel.slug}`}
            className={cn(
              "relative min-w-0 flex-1 overflow-hidden transition-[flex-grow] duration-500 ease-out focus-visible:-outline-offset-4 lg:hover:grow-[1.35]",
              index > 0 && "hidden md:block",
            )}
          >
            <Image
              src={panel.image}
              alt={`Botol parfum ${panel.name}`}
              fill
              sizes="(min-width: 1024px) 45vw, (min-width: 768px) 34vw, 100vw"
              preload={index === 0}
              className="object-cover object-[50%_30%]"
            />
            <span className="absolute top-20 left-4 text-sm font-semibold md:left-5">
              {panel.name}
            </span>
          </Link>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black via-black/70 to-transparent pt-40 pb-8 md:pb-12">
        <div className="shell">
          <h1 className="font-display text-hero">{site.tagline}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-5 md:mt-6">
            <div className="pointer-events-auto flex flex-wrap gap-2.5">
              <Button asChild size="lg">
                <Link href="/kuis">Cari aromaku</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-black/40">
                <Link href="/koleksi">Lihat koleksi</Link>
              </Button>
            </div>
            <p className="max-w-sm text-sm leading-relaxed">{offer}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
