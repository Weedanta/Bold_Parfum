"use client";

import Link from "next/link";
import { MessageCircle, Minus, Plus } from "lucide-react";

import { cartLines, cartTotal, itemKey } from "@/lib/cart";
import { STOCK_LABELS } from "@/lib/products";
import { whatsappCartLink } from "@/lib/whatsapp";
import { cn, formatIDR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/components/cart-provider";
import { useCatalog } from "@/components/catalog-provider";
import { ProductPhoto } from "@/components/product-photo";

const stepper =
  "flex size-10 items-center justify-center rounded-md text-ink hover:bg-ink/10 disabled:opacity-35";

export function CartSheet() {
  const cart = useCart();
  const catalog = useCatalog();
  const lines = cartLines(cart.items, catalog);
  // Baris yang stoknya kosong tetap tampil tapi tidak ikut dipesan. Kalau
  // seluruh isi keranjang begitu, tidak ada yang bisa dikirim ke WhatsApp.
  const canOrder = lines.some((line) => line.orderable);

  return (
    <Sheet open={cart.isOpen} onOpenChange={(open) => (open ? cart.open() : cart.close())}>
      <SheetContent aria-describedby={undefined}>
        <SheetTitle className="flex h-16 shrink-0 items-center border-b border-line px-5 font-semibold">
          Keranjang{cart.count > 0 ? ` (${cart.count})` : ""}
        </SheetTitle>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col justify-center px-5 pb-20">
            <p className="font-display text-heading">Keranjangmu masih kosong</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Pilih varian dari koleksi, atau jawab empat pertanyaan singkat dan kami carikan
              yang cocok.
            </p>
            <div className="mt-6 grid gap-2.5">
              <Button asChild onClick={cart.close}>
                <Link href="/koleksi">Lihat koleksi</Link>
              </Button>
              <Button asChild variant="outline" onClick={cart.close}>
                <Link href="/kuis">Mulai kuis aroma</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {lines.map((line) => {
                const key = itemKey(line.item);
                const label = `${line.product.name} ${line.item.ml} ml`;
                return (
                  <li key={key} className="flex gap-4 py-5">
                    <ProductPhoto
                      product={line.product}
                      alt=""
                      sizes="88px"
                      className={cn("h-28 w-21 shrink-0", !line.orderable && "opacity-50")}
                    />

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            href={`/koleksi/${line.product.slug}`}
                            onClick={cart.close}
                            className="font-display text-lg leading-tight underline-offset-4 hover:underline"
                          >
                            {line.product.name}
                          </Link>
                          <p className="mt-1 text-sm text-muted">{line.item.ml} ml</p>
                        </div>
                        {/* Subtotal yang tidak ikut dipesan dicoret, supaya angka
                            yang terlihat tetap cocok dengan Total di bawah. */}
                        <p
                          className={cn(
                            "text-sm font-semibold tabular-nums",
                            !line.orderable && "text-faint line-through",
                          )}
                        >
                          {formatIDR(line.subtotal)}
                        </p>
                      </div>

                      {line.orderable ? null : (
                        <p className="mt-2 flex flex-wrap items-center gap-2 text-caption text-muted">
                          <Badge variant="warn">{STOCK_LABELS[line.product.stock]}</Badge>
                          Tidak ikut dipesan
                        </p>
                      )}

                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="-ml-2 flex items-center">
                          <button
                            type="button"
                            aria-label={`Kurangi ${label}`}
                            disabled={line.item.qty <= 1}
                            onClick={() => cart.updateQty(key, line.item.qty - 1)}
                            className={stepper}
                          >
                            <Minus className="size-4" />
                          </button>
                          <span
                            aria-live="polite"
                            className="w-7 text-center text-sm font-semibold tabular-nums"
                          >
                            {line.item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tambah ${label}`}
                            disabled={line.item.qty >= 99}
                            onClick={() => cart.updateQty(key, line.item.qty + 1)}
                            className={stepper}
                          >
                            <Plus className="size-4" />
                          </button>
                        </div>
                        <button
                          type="button"
                          aria-label={`Hapus ${label}`}
                          onClick={() => cart.updateQty(key, 0)}
                          className="link min-h-10 text-sm text-muted hover:text-ink"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-line px-5 pt-5 pb-6">
              <p className="flex items-baseline justify-between gap-4">
                <span className="text-sm text-muted">Total, belum termasuk ongkir</span>
                <span className="text-xl font-bold tabular-nums">
                  {formatIDR(cartTotal(cart.items, catalog))}
                </span>
              </p>
              {canOrder ? (
                <Button asChild size="lg" className="mt-4 w-full">
                  <a
                    href={whatsappCartLink(cart.items, catalog)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle />
                    Pesan lewat WhatsApp
                  </a>
                </Button>
              ) : (
                <Button type="button" size="lg" disabled className="mt-4 w-full">
                  Semua varian sedang kosong
                </Button>
              )}
              <p className="mt-3 text-caption text-muted">
                WhatsApp terbuka dengan daftar pesanan ini. Kamu tinggal menekan kirim.
              </p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
