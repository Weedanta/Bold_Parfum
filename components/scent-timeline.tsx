"use client";

import { useMemo, useState } from "react";

import { cn, formatDuration } from "@/lib/utils";
import {
  LAYER_CAPTIONS,
  LAYER_LABELS,
  type Layer,
  type Note,
  type Product,
} from "@/lib/products";
import {
  LAYERS,
  areaPath,
  layerCurves,
  linePath,
  noteIntensity,
  shortDuration,
  singleNoteCurve,
  tickLabel,
  timeToUnit,
  timeTicks,
  type Box,
} from "@/lib/sillage";

const BOX: Box = { width: 720, height: 240, padTop: 30, padBottom: 26 };

/**
 * Tiap lapisan diberi campuran warna sendiri, bukan sekadar opasitas berbeda.
 * Namanya juga ditulis di puncak kurva, jadi warna tidak pernah jadi
 * satu-satunya pembeda.
 */
const LAYER_STYLE = {
  top: { fill: 0.3, mix: "45%, #ffffff" },
  heart: { fill: 0.3, mix: "88%, #ffffff" },
  base: { fill: 0.24, mix: "62%, #6b6b6b" },
} as const;

function layerColor(juice: string, layer: Layer) {
  return `color-mix(in oklab, ${juice} ${LAYER_STYLE[layer].mix})`;
}

type Props = {
  product: Pick<Product, "name" | "notes" | "juice">;
  className?: string;
};

/**
 * Bagaimana wangi berubah sepanjang hari.
 *
 * Menggantikan piramida aroma: piramida tidak bisa menunjukkan durasi, padahal
 * berapa lama sesuatu tercium itulah yang tidak bisa ditebak dari layar.
 */
export function ScentTimeline({ product, className }: Props) {
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  /** Posisi kursor pada sumbu waktu, 0 sampai 1. Null berarti tidak sedang dibaca. */
  const [scrub, setScrub] = useState<number | null>(null);

  const { curves, max, ticks } = useMemo(() => {
    const result = layerCurves(product.notes);
    return {
      curves: result.curves,
      max: result.maxMinutes,
      ticks: timeTicks(result.maxMinutes),
    };
  }, [product.notes]);

  /** Titik tertinggi tiap lapisan, tempat labelnya dipasang. */
  const markers = useMemo(
    () =>
      LAYERS.map((layer) => {
        const points = curves.get(layer)!;
        const peak = points.reduce(
          (best, point) => (point.value > best.value ? point : best),
          points[0],
        );
        const usable = BOX.height - BOX.padTop - BOX.padBottom;
        const y = BOX.padTop + usable * (1 - peak.value);
        return { layer, left: peak.unit * 100, top: (y / BOX.height) * 100 };
      }),
    [curves],
  );

  /**
   * Membaca kurva pada posisi kursor. Titik sampel berjarak sama pada sumbu
   * terkompresi, jadi indeksnya bisa dihitung langsung tanpa pencarian.
   */
  const reading = useMemo(() => {
    if (scrub === null) return null;
    const sample = curves.get("top")!;
    const index = Math.min(
      sample.length - 1,
      Math.round(scrub * (sample.length - 1)),
    );
    const time = sample[index].t;
    return {
      time,
      layerValues: LAYERS.map((layer) => curves.get(layer)![index].value),
      active: new Set(
        product.notes
          .filter((note) => noteIntensity(note, time) > 0.05)
          .map((note) => note.name),
      ),
    };
  }, [scrub, curves, product.notes]);

  function readCurve(event: React.PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const raw = (event.clientX - bounds.left) / bounds.width;
    // Dibulatkan ke 200 langkah supaya gerakan kecil tidak memicu render beruntun.
    const stepped = Math.round(Math.min(1, Math.max(0, raw)) * 200) / 200;
    setScrub((current) => (current === stepped ? current : stepped));
  }

  const highlight = useMemo(
    () => (activeNote ? linePath(singleNoteCurve(activeNote, max), BOX) : null),
    [activeNote, max],
  );

  const description = `Grafik intensitas aroma ${product.name} dari menit pertama sampai jam ke-${Math.round(max / 60)}.`;

  return (
    <figure className={className}>
      <div
        className="relative touch-pan-y"
        onPointerMove={readCurve}
        onPointerLeave={() => setScrub(null)}
      >
        <svg
          viewBox={`0 0 ${BOX.width} ${BOX.height}`}
          preserveAspectRatio="none"
          className="h-56 w-full sm:h-auto sm:aspect-3/1"
          role="img"
          aria-label={description}
        >
          {ticks.map((tick) => {
            const x = timeToUnit(tick, max) * BOX.width;
            return (
              <line
                key={tick}
                x1={x}
                x2={x}
                y1={0}
                y2={BOX.height - BOX.padBottom}
                stroke="var(--color-line)"
                vectorEffect="non-scaling-stroke"
                strokeWidth={1}
              />
            );
          })}

          <line
            x1={0}
            x2={BOX.width}
            y1={BOX.height - BOX.padBottom}
            y2={BOX.height - BOX.padBottom}
            stroke="var(--color-line)"
                vectorEffect="non-scaling-stroke"
            strokeWidth={1}
          />

          {/* base digambar dulu supaya lapisan awal menimpa, bukan tertimpa */}
          {[...LAYERS].reverse().map((layer) => {
            const points = curves.get(layer)!;
            const style = LAYER_STYLE[layer];
            return (
              <g key={layer}>
                <path
                  d={areaPath(points, BOX)}
                  fill={layerColor(product.juice, layer)}
                  fillOpacity={style.fill}
                />
                <path
                  d={linePath(points, BOX)}
                  fill="none"
                  stroke={layerColor(product.juice, layer)}
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {highlight ? (
            <path
              d={highlight}
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth={3}
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
            />
          ) : null}
        </svg>

        {reading ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-10 w-px"
            style={{ left: `${scrub! * 100}%`, backgroundColor: product.juice }}
          >
            {reading.layerValues.map((value, index) => (
              <span
                key={LAYERS[index]}
                className="absolute -ml-[3px] size-1.5 rounded-full"
                style={{
                  top: `${((BOX.padTop + (BOX.height - BOX.padTop - BOX.padBottom) * (1 - value)) / BOX.height) * 100}%`,
                  backgroundColor: product.juice,
                }}
              />
            ))}
            <span
              className={cn(
                "absolute top-0 rounded-sm bg-ink px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap text-ground tabular-nums",
                scrub! > 0.85 ? "right-2" : "left-2",
              )}
            >
              {shortDuration(reading.time)}
            </span>
          </div>
        ) : null}

        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          {markers.map((marker) => (
            <span
              key={marker.layer}
              className="absolute -translate-x-1/2 -translate-y-[150%] text-xs font-semibold whitespace-nowrap sm:text-sm"
              style={{ left: `${marker.left}%`, top: `${marker.top}%` }}
            >
              {LAYER_LABELS[marker.layer]}
            </span>
          ))}
        </div>

        <div className="relative mt-1 h-5" aria-hidden="true">
          {ticks.map((tick) => (
            <span
              key={tick}
              className={cn(
                "absolute text-xs whitespace-nowrap text-muted tabular-nums",
                tick === 0 ? "" : tick === max ? "-translate-x-full" : "-translate-x-1/2",
                // Di layar sempit 15 dan 30 menit terlalu rapat untuk dua label.
                tick === 30 && "max-sm:hidden",
              )}
              style={{ left: `${timeToUnit(tick, max) * 100}%` }}
            >
              {tickLabel(tick)}
            </span>
          ))}
        </div>
      </div>

      <figcaption className="mt-6">
        <p className="min-h-6 text-sm text-muted" aria-live="polite">
          {reading
            ? `${formatDuration(Math.round(reading.time))} setelah disemprot, yang tercium ditandai di bawah.`
            : "Geser di atas grafik untuk melihat bahan mana yang tercium pada jam tertentu."}
        </p>

        <div className="mt-6 grid gap-8 md:grid-cols-3">
          {LAYERS.map((layer) => (
            <div key={layer}>
              <p className="flex items-center gap-2.5 font-semibold">
                <span
                  aria-hidden="true"
                  className="size-3 rounded-full"
                  style={{ backgroundColor: layerColor(product.juice, layer) }}
                />
                {LAYER_LABELS[layer]}
              </p>
              <p className="mt-1 text-caption text-muted">{LAYER_CAPTIONS[layer]}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {product.notes
                  .filter((note) => note.layer === layer)
                  .map((note) => {
                    const isActive = activeNote?.name === note.name;
                    const inReading = reading?.active.has(note.name) ?? true;
                    return (
                      <li key={note.name}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveNote(note)}
                          onMouseLeave={() => setActiveNote(null)}
                          onFocus={() => setActiveNote(note)}
                          onBlur={() => setActiveNote(null)}
                          onClick={() => setActiveNote(note)}
                          className={cn(
                            "min-h-10 rounded-md border px-3 text-sm transition-colors",
                            isActive || (reading && inReading)
                              ? "border-ink bg-ink text-ground"
                              : "border-line hover:border-ink",
                            reading && !inReading && "text-faint",
                          )}
                        >
                          {note.name}
                        </button>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </div>
      </figcaption>

      {/*
        Data lengkap untuk pembaca layar. Grafik saja tidak cukup.
        sr-only dipasang di pembungkus, bukan di <table>: table layout melebar
        mengikuti isinya dan menembus lebar 1px, sehingga menimbulkan scroll
        horizontal di layar kecil.
      */}
      <div className="sr-only">
        <table>
          <caption>{description}</caption>
          <thead>
            <tr>
              <th scope="col">Bahan</th>
              <th scope="col">Lapisan</th>
              <th scope="col">Mulai terasa</th>
              <th scope="col">Bertahan sampai</th>
            </tr>
          </thead>
          <tbody>
            {product.notes.map((note) => (
              <tr key={`${note.layer}-${note.name}`}>
                <th scope="row">{note.name}</th>
                <td>{LAYER_LABELS[note.layer]}</td>
                <td>
                  {note.onset === 0 ? "langsung" : formatDuration(note.onset)}
                </td>
                <td>{formatDuration(note.fade)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
