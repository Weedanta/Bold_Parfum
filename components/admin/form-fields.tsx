"use client";

import { useId, useState } from "react";
import { X } from "lucide-react";

import { parseRupiah } from "@/lib/admin-variant";
import { cn } from "@/lib/utils";

/**
 * Field dasar panel admin.
 *
 * Terpisah dari components/ui: primitif di sana melayani etalase, yang di sini
 * melayani form padat yang dipakai satu orang berulang kali.
 */

export const inputClass =
  "w-full min-h-11 rounded-md border border-line bg-panel px-3 py-2 text-base text-ink outline-none placeholder:text-faint hover:border-faint focus:border-ink focus:ring-1 focus:ring-ink sm:text-sm";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="text-sm font-semibold">{label}</span>
      <span className="mt-1.5 block">{children}</span>
      {hint ? <span className="mt-1.5 block text-caption text-muted">{hint}</span> : null}
    </label>
  );
}

export function TextInput(props: React.ComponentProps<"input">) {
  return <input {...props} className={cn(inputClass, props.className)} />;
}

export function TextArea(props: React.ComponentProps<"textarea">) {
  return <textarea {...props} className={cn(inputClass, "min-h-32", props.className)} />;
}

/** Pilihan tunggal yang semuanya terlihat, untuk dua sampai empat opsi. */
export function Choice<T extends string>({
  name,
  legend,
  options,
  defaultValue,
  hint,
}: {
  name: string;
  legend: string;
  options: { value: T; label: string }[];
  defaultValue: T;
  hint?: string;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="mt-1.5 inline-flex max-w-full flex-wrap gap-1 rounded-md border border-line bg-raised p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-9 items-center rounded-sm px-3.5 text-sm text-muted transition-colors hover:text-ink has-[:checked]:bg-ink has-[:checked]:font-semibold has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={option.value === defaultValue}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
      {hint ? <p className="mt-1.5 text-caption text-muted">{hint}</p> : null}
    </fieldset>
  );
}

/** Harga dengan titik ribuan yang muncul sendiri selagi mengetik. */
export function PriceInput({ ml, defaultValue }: { ml: number; defaultValue?: number }) {
  const [amount, setAmount] = useState<number | null>(defaultValue ?? null);
  const tooLow = amount !== null && amount > 0 && amount < 1000;

  return (
    <Field
      label={`Harga ${ml} ml`}
      hint={
        tooLow ? (
          <span className="text-warn">Tulis lengkap, misalnya 135.000.</span>
        ) : (
          "Kosongkan kalau ukuran ini tidak dijual."
        )
      }
    >
      <span className="relative block">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted">
          Rp
        </span>
        <input
          name={`price_${ml}`}
          inputMode="numeric"
          autoComplete="off"
          value={amount === null ? "" : amount.toLocaleString("id-ID")}
          onChange={(event) => setAmount(parseRupiah(event.target.value))}
          className={cn(inputClass, "pl-10 tabular-nums")}
        />
      </span>
    </Field>
  );
}

/**
 * Daftar kata pendek. Enter atau koma menambah, silang menghapus.
 *
 * Yang dikirim tetap satu teks berpemisah koma. Ketikan yang belum ditutup Enter
 * ikut terkirim, karena menekan Simpan sudah jelas berarti "pakai ini juga".
 */
export function ChipInput({
  name,
  label,
  hint,
  placeholder,
  defaultValue,
  suggestions = [],
  onEdit,
}: {
  name: string;
  label: string;
  hint?: string;
  placeholder?: string;
  defaultValue: string[];
  suggestions?: string[];
  onEdit?: () => void;
}) {
  const id = useId();
  const [items, setItems] = useState(defaultValue);
  const [draft, setDraft] = useState("");

  function add(value: string) {
    const next = value.replaceAll(",", " ").trim();
    setDraft("");
    if (!next || items.includes(next)) return;
    setItems([...items, next]);
    onEdit?.();
  }

  function remove(item: string) {
    setItems(items.filter((other) => other !== item));
    onEdit?.();
  }

  const unused = suggestions.filter((item) => !items.includes(item));

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input type="hidden" name={name} value={[...items, draft.trim()].join(",")} />
      <div className="mt-1.5 flex min-h-11 flex-wrap items-center gap-1.5 rounded-md border border-line bg-panel p-1.5 focus-within:border-ink focus-within:ring-1 focus-within:ring-ink">
        {items.map((item) => (
          <span
            key={item}
            className="flex min-h-8 items-center rounded-sm bg-raised pl-2.5 text-sm"
          >
            {item}
            <button
              type="button"
              onClick={() => remove(item)}
              aria-label={`Hapus ${item}`}
              className="flex size-8 items-center justify-center text-muted hover:text-danger"
            >
              <X className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          placeholder={items.length === 0 ? placeholder : "Tambah lagi"}
          onChange={(event) => {
            onEdit?.();
            if (event.target.value.includes(",")) add(event.target.value);
            else setDraft(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            add(draft);
          }}
          onBlur={() => add(draft)}
          className="min-h-8 min-w-28 flex-1 bg-transparent px-1.5 text-base outline-none placeholder:text-faint sm:text-sm"
        />
      </div>
      {unused.length > 0 ? (
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-caption text-muted">
          Sering dipakai:
          {unused.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => add(item)}
              className="link min-h-8 text-ink"
            >
              {item}
            </button>
          ))}
        </p>
      ) : null}
      {hint ? <p className="mt-1.5 text-caption text-muted">{hint}</p> : null}
    </div>
  );
}

/** Sakelar hidup/mati. Tetap checkbox biasa, jadi terkirim dan terbaca seperti biasa. */
export function Switch({
  label,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type"> & { label: string }) {
  return (
    <label className={cn("inline-flex min-h-11 items-center gap-3 text-sm", className)}>
      <input type="checkbox" role="switch" {...props} className="peer sr-only" />
      <span
        aria-hidden
        className="relative h-6 w-10 shrink-0 rounded-full bg-faint transition-colors after:absolute after:top-1 after:left-1 after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-ok peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink peer-disabled:opacity-50"
      />
      {label}
    </label>
  );
}
