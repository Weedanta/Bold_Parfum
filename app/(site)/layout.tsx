import { getCatalogEntries } from "@/lib/catalog";
import { site, socialLinks } from "@/lib/site";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CatalogProvider } from "@/components/catalog-provider";
import { CartProvider } from "@/components/cart-provider";

/** JSON-LD tingkat situs. Rute lain menambah Product, Breadcrumb, dan FAQ sendiri. */
const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  alternateName: "The Bold Fragrance",
  url: site.url,
  logo: `${site.url}/brand/icon-512.png`,
  description: site.description,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    name: site.contact.name,
    telephone: `+${site.whatsappNumber}`,
    availableLanguage: "id",
  },
  ...(socialLinks.length > 0 ? { sameAs: socialLinks.map((link) => link.href) } : {}),
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: site.url,
  inLanguage: "id-ID",
};

/**
 * Kerangka situs publik.
 *
 * Grup (site) tidak muncul di URL: /koleksi tetap /koleksi. Gunanya hanya memberi
 * batas, supaya header, footer, dan keranjang berhenti di rute
 * etalase dan tidak ikut terbawa ke /admin.
 *
 * Katalog dibaca sekali di sini, bukan di tiap halaman: keranjang di header ada
 * di semua rute publik, jadi daftar ringkasnya memang harus tersedia di mana
 * saja. Pembacaannya sendiri di-cache di getCatalog(), jadi ini tidak menambah
 * query per navigasi.
 */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const catalog = await getCatalogEntries();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([organizationLd, websiteLd]) }}
      />
      <CatalogProvider catalog={catalog}>
        <CartProvider>
          <a
            href="#isi"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-white focus:px-4 focus:py-3 focus:text-black"
          >
            Langsung ke isi
          </a>
          <SiteHeader />
          <main id="isi" className="flex-1">{children}</main>
          <SiteFooter />
        </CartProvider>
      </CatalogProvider>
    </>
  );
}
