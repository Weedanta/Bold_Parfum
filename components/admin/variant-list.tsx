"use client";

import Image from "next/image";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { ImageOff, Search } from "lucide-react";

import { ubahStok, ubahTampil, type ActionState } from "@/app/admin/actions";
import type { AdminVariant } from "@/app/admin/variants";
import { inputClass, Switch } from "@/components/admin/form-fields";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_LABELS, STOCKS, STOCK_LABELS, type Stock } from "@/lib/products";
import { cn, formatIDR } from "@/lib/utils";

const FILTERS: { id: string; label: string; test: (variant: AdminVariant) => boolean }[] = [
  { id: "semua", label: "Semua", test: () => true },
  { id: "pria", label: "Pria", test: (variant) => variant.category === "pria" },
  { id: "wanita", label: "Wanita", test: (variant) => variant.category === "wanita" },
  { id: "kosong", label: "Stok kosong", test: (variant) => variant.stock === "kosong" },
  { id: "sembunyi", label: "Disembunyikan", test: (variant) => !variant.visible },
  { id: "lengkapi", label: "Belum lengkap", test: (variant) => variant.missing.length > 0 },
];

/**
 * Daftar varian dengan pencarian dan dua kendali yang paling sering dipakai:
 * stok dan tampil di situs. Keduanya langsung tersimpan; sisanya lewat Ubah.
 */
export function VariantList({ variants }: { variants: AdminVariant[] }) {
  const [query, setQuery] = useState("");
  const [filterId, setFilterId] = useState("semua");
  const [notice, setNotice] = useState<ActionState>({});

  const filter = FILTERS.find((item) => item.id === filterId) ?? FILTERS[0];
  const needle = query.trim().toLowerCase();
  const rows = variants.filter(
    (variant) =>
      filter.test(variant) &&
      `${variant.name} ${variant.code}`.toLowerCase().includes(needle),
  );

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative w-full sm:w-64">
          <span className="sr-only">Cari varian</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-3 my-auto size-4 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama atau kode"
            className={cn(inputClass, "pl-9")}
          />
        </label>

        <div role="group" aria-label="Saring varian" className="flex flex-wrap gap-1.5">
          {FILTERS.map((item) => {
            const count = variants.filter(item.test).length;
            const active = item.id === filter.id;
            if (count === 0 && !active) return null;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilterId(item.id)}
                className={cn(
                  "min-h-10 rounded-md border px-3 text-sm transition-colors",
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-panel text-ink hover:border-ink",
                )}
              >
                {item.label} <span className="tabular-nums opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="mt-5 rounded-lg border border-line bg-panel p-8 text-center">
          <p className="font-semibold">Tidak ada varian yang cocok</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilterId("semua");
            }}
            className="link mt-2 min-h-10 text-sm"
          >
            Tampilkan semua varian
          </button>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-line rounded-lg border border-line bg-panel">
          {rows.map((variant) => (
            <VariantRow key={variant.slug} variant={variant} onNotice={setNotice} />
          ))}
        </ul>
      )}

      <div aria-live="polite" className="sticky bottom-4 z-10 mt-4 flex justify-center">
        {notice.error || notice.ok ? (
          <p
            className={cn(
              "rounded-md px-4 py-3 text-sm font-semibold text-white shadow-lg",
              notice.error ? "bg-danger" : "bg-ink",
            )}
          >
            {notice.error ?? notice.ok}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function VariantRow({
  variant,
  onNotice,
}: {
  variant: AdminVariant;
  onNotice: (notice: ActionState) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic({ visible: variant.visible, stock: variant.stock });
  const href = `/admin/${variant.slug}`;

  function save(next: typeof shown, run: () => Promise<ActionState>, ok: string) {
    startTransition(async () => {
      setShown(next);
      const result = await run();
      onNotice(result.error ? { error: `${variant.name}: ${result.error}` } : { ok });
    });
  }

  function changeVisible(visible: boolean) {
    const missing = variant.missing.map((part) => part.label).join(", ");
    if (
      visible &&
      missing &&
      !window.confirm(`${variant.name} belum punya ${missing}. Tetap tampilkan di situs?`)
    ) {
      return;
    }
    save(
      { ...shown, visible },
      () => ubahTampil(variant.slug, visible),
      visible ? `${variant.name} sekarang tampil di situs.` : `${variant.name} disembunyikan.`,
    );
  }

  function changeStock(stock: Stock) {
    save(
      { ...shown, stock },
      () => ubahStok(variant.slug, stock),
      `Stok ${variant.name} diubah ke ${STOCK_LABELS[stock].toLowerCase()}.`,
    );
  }

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3 sm:px-4">
      <Link
        href={href}
        className="group flex min-w-0 flex-1 items-center gap-4 rounded-md"
      >
        <span className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-raised">
          {variant.photo ? (
            <Image src={variant.photo} alt="" fill sizes="64px" className="object-cover" />
          ) : (
            <ImageOff className="size-5 text-faint" aria-hidden />
          )}
        </span>
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold group-hover:underline">{variant.name}</span>
            {variant.featured ? <Badge>Unggulan</Badge> : null}
          </span>
          <span className="mt-0.5 block text-caption text-muted">
            {variant.code}, {CATEGORY_LABELS[variant.category].toLowerCase()}
            {variant.price === null ? null : (
              <>
                , mulai <span className="whitespace-nowrap">{formatIDR(variant.price)}</span>
              </>
            )}
          </span>
          {variant.missing.length > 0 ? (
            <span className="mt-0.5 block text-caption text-warn">
              Belum ada {variant.missing.map((part) => part.label).join(", ")}
            </span>
          ) : null}
        </span>
      </Link>

      <Link
        href={href}
        aria-label={`Ubah ${variant.name}`}
        className="flex min-h-11 sm:order-last items-center rounded-md border border-line px-4 text-sm font-semibold hover:border-ink"
      >
        Ubah
      </Link>

      <div className="flex w-full items-center gap-x-4 sm:w-auto">
        <label>
          <span className="sr-only">Stok {variant.name}</span>
          <select
            value={shown.stock}
            disabled={pending}
            onChange={(event) => changeStock(event.target.value as Stock)}
            className={cn(inputClass, "w-36", shown.stock === "kosong" && "text-danger")}
          >
            {STOCKS.map((stock) => (
              <option key={stock} value={stock}>
                {STOCK_LABELS[stock]}
              </option>
            ))}
          </select>
        </label>
        <Switch
          label={shown.visible ? "Tampil" : "Disembunyikan"}
          aria-label={`Tampilkan ${variant.name} di situs`}
          checked={shown.visible}
          disabled={pending}
          onChange={(event) => changeVisible(event.target.checked)}
          className="sm:w-40"
        />
      </div>
    </li>
  );
}
