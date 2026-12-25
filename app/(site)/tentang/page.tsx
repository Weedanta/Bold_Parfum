import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { pageOpenGraph } from "@/lib/page-open-graph";
import { faq } from "@/lib/faq";
import { getCatalog } from "@/lib/catalog";
import { whatsappGeneralLink } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { FaqAccordion } from "@/components/faq-accordion";
import { HowToOrder } from "@/components/how-to-order";
import { WhereToBuy } from "@/components/where-to-buy";

export const metadata: Metadata = {
  title: "Tentang The Bold",
  description:
    "Cerita di balik nama The Bold: meracik parfum kualitas dunia dengan karakter yang disesuaikan untuk individu yang berani tampil beda.",
  alternates: { canonical: "/tentang" },
  openGraph: pageOpenGraph({
    title: "Tentang",
    description:
      "Cerita di balik nama The Bold dan komitmen kami pada kualitas setara parfum kelas dunia.",
    url: "/tentang",
  }),
};

export default async function AboutPage() {
  const variantCount = (await getCatalog()).length;

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />

      <header className="shell pt-8 md:pt-16">
        <h1 className="max-w-5xl font-display text-title text-balance lg:text-[clamp(3rem,5.6vw,5.75rem)] lg:leading-[1.02]">
          Nama ini tentang orang yang memakainya
        </h1>
      </header>

      <section className="shell grid gap-10 pt-10 md:grid-cols-2 md:gap-14 md:pt-16">
        <div className="relative aspect-4/5 bg-panel">
          <Image
            src="/products/crown-2.webp"
            alt="Botol Crown di atas batu hitam bersama jeruk, lada, dan es"
            fill
            sizes="(min-width: 768px) 48vw, 100vw"
            preload
            className="object-cover"
          />
        </div>
        <div className="space-y-5 self-center text-lg leading-relaxed text-muted">
          <p className="text-ink">
            Kebanyakan orang memakai parfum yang dipilihkan iklan. Wanginya aman, tapi tidak
            meninggalkan kesan apa pun.
          </p>
          <p>
            Kami meracik {variantCount} varian dengan karakter yang tegas. Tujuannya bukan
            supaya semua orang suka semuanya, tapi supaya satu di antaranya terasa milikmu.
          </p>
          <p>
            Wangi tidak bisa dicium lewat layar, jadi tiap varian kami lengkapi grafik: apa
            yang tercium saat baru disemprot, kapan berganti, dan apa yang tersisa di jam
            terakhir.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-3">
            <Button asChild>
              <Link href="/kuis">Cari aromaku</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/koleksi">Lihat koleksi</Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="pt-20 md:pt-32">
        <HowToOrder id="cara-pesan" />
      </div>

      <div className="pt-20 md:pt-28">
        <WhereToBuy id="beli-langsung" />
      </div>

      <section
        id="pengembalian"
        aria-labelledby="pengembalian-judul"
        className="shell scroll-mt-20 pt-20 md:pt-28"
      >
        <h2 id="pengembalian-judul" className="font-display text-title">
          Tukar varian
        </h2>
        <ul className="mt-6 max-w-2xl list-disc space-y-2 pl-5 leading-relaxed text-muted">
          <li>Bisa ditukar dengan varian lain dalam 7 hari sejak paket diterima.</li>
          <li>Segel botol harus belum dibuka.</li>
          <li>Botol yang sudah dibuka tidak bisa ditukar karena alasan kebersihan.</li>
        </ul>
      </section>

      <section
        id="faq"
        aria-labelledby="faq-judul"
        className="shell grid scroll-mt-20 gap-8 pt-20 md:pt-28 lg:grid-cols-12"
      >
        <div className="lg:col-span-4">
          <h2 id="faq-judul" className="font-display text-title">
            Pertanyaan umum
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Tidak menemukan jawabannya?{" "}
            <a
              href={whatsappGeneralLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="link text-ink"
            >
              Tanya lewat WhatsApp
            </a>
          </p>
        </div>
        <div className="lg:col-span-8">
          <FaqAccordion items={faq} />
        </div>
      </section>
    </>
  );
}
