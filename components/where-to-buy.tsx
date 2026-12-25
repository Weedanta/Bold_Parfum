import { MessageCircle } from "lucide-react";

import { site, socialLinks } from "@/lib/site";
import { whatsappGeneralLink } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";

/** Tempat jualan langsung, kontak, dan akun sosial. Isinya diatur di lib/site.ts. */
export function WhereToBuy({ id }: { id: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-judul`} className="shell scroll-mt-20">
      <h2 id={`${id}-judul`} className="font-display text-title">
        Beli langsung
      </h2>
      <div className="mt-8 grid gap-10 md:grid-cols-3">
        {site.places.map((place) => (
          <div key={place.name}>
            <h3 className="font-display text-heading">{place.name}</h3>
            <p className="mt-1.5 text-muted">{place.detail}</p>
          </div>
        ))}
        <div>
          <h3 className="font-display text-heading">Online</h3>
          <ul className="mt-1.5 text-muted">
            {socialLinks.map((link) => (
              <li key={link.label}>
                {link.label}{" "}
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link inline-flex min-h-11 items-center text-ink md:min-h-8"
                >
                  {link.handle}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Button asChild variant="outline">
          <a href={whatsappGeneralLink()} target="_blank" rel="noopener noreferrer">
            <MessageCircle />
            Hubungi {site.contact.name}
          </a>
        </Button>
        <p className="max-w-md text-sm leading-relaxed text-muted">
          Sebelum datang, tanyakan dulu jadwal dan stoknya ke{" "}
          <span className="whitespace-nowrap">{site.contact.phone}</span>.
        </p>
      </div>
    </section>
  );
}
