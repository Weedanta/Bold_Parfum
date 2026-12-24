"use client";

import { useState } from "react";
import { MessageCircle, ShoppingBag } from "lucide-react";

import { cn, formatIDR } from "@/lib/utils";
import { bisaDibeli, type Product, type Size } from "@/lib/products";
import { whatsappProductLink, whatsappRestockLink } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { StockBadge } from "@/components/stock-badge";
import { useCart } from "@/components/cart-provider";

type Props = {
  product: Pick<Product, "slug" | "name" | "family" | "sizes" | "stock">;
  /** Menandai pesanan berasal dari hasil kuis supaya pesan WhatsApp menyebutkannya. */
  fromQuiz?: boolean;
};

export function ProductPurchase({ product, fromQuiz }: Props) {
  const cart = useCart();
  // Ukuran terkecil dulu, supaya harga yang pertama terlihat di sini sama dengan
  // harga "Mulai" yang tertulis di kartu koleksi.
  const [size, setSize] = useState<Size>(product.sizes[0].ml);
  const selected = product.sizes.find((option) => option.ml === size)!;

  return (
    <div>
      <div className="flex items-center gap-3">
        <p aria-live="polite" className="text-2xl font-bold tabular-nums">
          {formatIDR(selected.price)}
        </p>
        <StockBadge stock={product.stock} />
      </div>

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold">Ukuran botol</legend>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {product.sizes.map((option) => {
            const active = option.ml === size;
            return (
              <label
                key={option.ml}
                className={cn(
                  "flex min-h-14 items-center justify-between gap-2 rounded-md border px-4 text-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
                  active
                    ? "border-ink bg-ink text-ground"
                    : "border-ink/35 hover:border-ink",
                )}
              >
                <input
                  type="radio"
                  name={`ukuran-${product.slug}`}
                  checked={active}
                  onChange={() => setSize(option.ml)}
                  className="sr-only"
                />
                <span className="font-bold">{option.ml} ml</span>
                <span className="tabular-nums">{formatIDR(option.price)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {bisaDibeli(product.stock) ? (
        <div className="mt-5 grid gap-2.5">
          <Button asChild size="lg">
            <a
              href={whatsappProductLink(product, size, { fromQuiz })}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle />
              {product.stock === "preorder" ? "Preorder" : "Beli"} lewat WhatsApp
            </a>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => cart.add(product.slug, size)}
          >
            <ShoppingBag />
            Masukkan keranjang
          </Button>
        </div>
      ) : (
        <Button asChild size="lg" className="mt-5 w-full">
          <a
            href={whatsappRestockLink(product.name, size)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle />
            Kabari saya saat tersedia
          </a>
        </Button>
      )}

      <p className="mt-4 text-sm leading-relaxed text-muted">
        {product.stock === "preorder"
          ? "Pesanan dicatat sekarang dan dikirim setelah stok masuk. Admin mengabari perkiraan waktunya."
          : product.stock === "kosong"
            ? "Stok varian ini sedang habis. Admin mengabarimu lewat WhatsApp begitu tersedia lagi."
            : "Admin membalas dengan ketersediaan dan ongkos kirim sebelum kamu membayar."}{" "}
        Segel belum dibuka? Bisa ditukar varian lain dalam 7 hari.
      </p>
    </div>
  );
}
