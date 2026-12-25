import Link from "next/link";

const steps = [
  {
    title: "Pilih varian dan ukuran",
    body: "Semua varian ada dalam 10 ml dan 60 ml. Mau lebih dari satu? Kumpulkan dulu di keranjang.",
  },
  {
    title: "Kirim pesanan lewat WhatsApp",
    body: "Daftar pesananmu sudah tertulis di kolom chat. Kamu tinggal menekan kirim.",
  },
  {
    title: "Admin konfirmasi, lalu bayar",
    body: "Admin membalas dengan ketersediaan, ongkos kirim, dan cara pembayarannya.",
  },
];

export function HowToOrder({ id }: { id?: string }) {
  return (
    <section id={id} aria-labelledby="cara-pesan-judul" className="shell scroll-mt-20">
      <h2 id="cara-pesan-judul" className="font-display text-title">
        Cara pesan
      </h2>
      <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
        {steps.map((step, index) => (
          <li key={step.title} className="flex gap-4 md:block">
            <span aria-hidden="true" className="font-display text-5xl leading-none md:text-6xl">
              {index + 1}
            </span>
            <div className="md:mt-4">
              <h3 className="font-semibold">{step.title}</h3>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-sm text-muted">
        Segel belum dibuka? Varian bisa ditukar dalam 7 hari sejak diterima.{" "}
        <Link href="/tentang#pengembalian" className="link text-ink">
          Baca syaratnya
        </Link>
        . Mau datang sendiri?{" "}
        <Link href="/tentang#beli-langsung" className="link text-ink">
          Lihat tempat jualan kami
        </Link>
      </p>
    </section>
  );
}
