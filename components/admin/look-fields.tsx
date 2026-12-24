"use client";

import { useState } from "react";

import { inputClass } from "@/components/admin/form-fields";
import { LabelMark } from "@/components/label-mark";
import { deepTint } from "@/lib/color";
import { labelLetters } from "@/lib/label";

const HEX = /^#[0-9a-f]{6}$/i;

/** Dua warna varian, dengan contoh yang berubah selagi warnanya dipilih. */
export function LookFields({
  name,
  slug,
  juice,
  background,
}: {
  name: string;
  slug: string;
  juice: string;
  background: string;
}) {
  const [accent, setAccent] = useState(juice);
  const [base, setBase] = useState(background);

  return (
    <div className="grid gap-5 sm:grid-cols-[10rem_minmax(0,1fr)]">
      <div
        className="flex aspect-4/5 items-center justify-center rounded-md p-6"
        style={{ backgroundColor: deepTint(base) }}
      >
        <LabelMark
          letters={labelLetters(name, slug)}
          accent={HEX.test(accent) ? accent : juice}
          className="h-full max-w-full text-white"
        />
      </div>
      <div className="flex flex-col gap-5">
        <ColorField
          name="juice"
          label="Warna aksen"
          hint="Satu huruf label dan grafik wangi memakai warna ini."
          value={accent}
          onChange={setAccent}
        />
        <ColorField
          name="atmosphere_to"
          label="Warna latar halaman"
          hint="Warna yang terlalu terang digelapkan otomatis supaya teks tetap terbaca."
          value={base}
          onChange={setBase}
        />
      </div>
    </div>
  );
}

function ColorField({
  name,
  label,
  hint,
  value,
  onChange,
}: {
  name: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-1.5 flex gap-2">
        <input
          type="color"
          value={HEX.test(value) ? value : "#000000"}
          onChange={(event) => onChange(event.target.value)}
          aria-label={`Pilih ${label.toLowerCase()}`}
          className="h-11 w-16 shrink-0 cursor-pointer rounded-md border border-line bg-panel p-1"
        />
        <input
          name={name}
          value={value}
          onChange={(event) => onChange(event.target.value.trim())}
          aria-label={`Kode ${label.toLowerCase()}`}
          spellCheck={false}
          maxLength={7}
          className={`${inputClass} max-w-32 tabular-nums`}
        />
      </div>
      <p className="mt-1.5 text-caption text-muted">{hint}</p>
    </fieldset>
  );
}
