"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { inputClass } from "@/components/admin/form-fields";
import { LAYERS, LAYER_CAPTIONS, LAYER_LABELS, type Layer, type Note } from "@/lib/products";
import { cn, formatDuration } from "@/lib/utils";

/**
 * Waktu bawaan tiap lapisan, diambil dari nilai yang paling lazim di katalog.
 * Dengan ini bahan baru cukup diberi nama; waktunya hanya diubah kalau perlu.
 */
const DEFAULT_TIMES: Record<Layer, Pick<Note, "onset" | "peak" | "fade">> = {
  top: { onset: 0, peak: 10, fade: 40 },
  heart: { onset: 25, peak: 90, fade: 230 },
  base: { onset: 95, peak: 250, fade: 700 },
};

const TIMES = [
  { key: "onset", label: "Mulai tercium" },
  { key: "peak", label: "Paling kuat" },
  { key: "fade", label: "Hilang" },
] as const;

type Row = Note & { id: number };

/**
 * Bahan wangi, dikelompokkan per lapisan seperti yang dilihat pembeli.
 *
 * Tiga waktu di tiap bahan menggambar grafik di halaman varian. Ia dilipat,
 * karena yang rutin diubah hanya namanya.
 */
export function NotesEditor({ notes, onEdit }: { notes: Note[]; onEdit: () => void }) {
  const [rows, setRows] = useState<Row[]>(() => notes.map((note, id) => ({ ...note, id })));
  const [nextId, setNextId] = useState(notes.length);

  function update(id: number, patch: Partial<Note>) {
    setRows(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function add(layer: Layer) {
    setRows([...rows, { id: nextId, name: "", layer, ...DEFAULT_TIMES[layer] }]);
    setNextId(nextId + 1);
    onEdit();
  }

  function remove(id: number) {
    setRows(rows.filter((row) => row.id !== id));
    onEdit();
  }

  return (
    <div className="flex flex-col gap-7">
      {LAYERS.map((layer) => (
        <section key={layer} aria-label={`Bahan ${LAYER_LABELS[layer]}`}>
          <h3 className="text-sm font-semibold">{LAYER_LABELS[layer]}</h3>
          <p className="text-caption text-muted">{LAYER_CAPTIONS[layer]}</p>

          <ul className="mt-2 flex flex-col gap-2">
            {rows
              .filter((row) => row.layer === layer)
              .map((row) => (
                <li key={row.id} className="rounded-md border border-line p-2">
                  <input type="hidden" name="note_layer" value={layer} />
                  <div className="flex gap-2">
                    <input
                      name="note_name"
                      value={row.name}
                      onChange={(event) => update(row.id, { name: event.target.value })}
                      placeholder="Nama bahan, misalnya Bergamot"
                      aria-label={`Nama bahan ${LAYER_LABELS[layer]}`}
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => remove(row.id)}
                      aria-label={`Hapus ${row.name || "bahan kosong"}`}
                      className="flex size-11 shrink-0 items-center justify-center rounded-md text-muted hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>

                  <details className="mt-1">
                    <summary className="flex min-h-9 items-center px-1 text-caption text-muted hover:text-ink">
                      <span>
                        Tercium dari {formatDuration(row.onset)} sampai {formatDuration(row.fade)}.{" "}
                        <span className="link text-ink">Ubah waktu</span>
                      </span>
                    </summary>
                    <div className="grid grid-cols-3 gap-2 px-1 pt-1 pb-2">
                      {TIMES.map(({ key, label }) => (
                        <label key={key} className="text-caption text-muted">
                          {label} (menit)
                          <input
                            name={`note_${key}`}
                            type="number"
                            min={0}
                            value={row[key]}
                            onChange={(event) =>
                              update(row.id, { [key]: Number(event.target.value) })
                            }
                            className={cn(inputClass, "mt-1 tabular-nums")}
                          />
                        </label>
                      ))}
                    </div>
                  </details>
                </li>
              ))}
          </ul>

          <button
            type="button"
            onClick={() => add(layer)}
            className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-md px-2 text-sm font-semibold hover:bg-raised"
          >
            <Plus className="size-4" aria-hidden />
            Tambah bahan {LAYER_LABELS[layer].toLowerCase()}
          </button>
        </section>
      ))}
    </div>
  );
}
