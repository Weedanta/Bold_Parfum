"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { cn } from "@/lib/utils";
import { findInCatalog, type CatalogEntry } from "@/lib/products";
import { useCatalog } from "@/components/catalog-provider";
import { answersStore } from "@/lib/quiz-store";
import {
  TOTAL_STEPS,
  firstUnansweredStep,
  isComplete,
  matchProduct,
  questions,
  selectedCategory,
  type OptionId,
} from "@/lib/quiz";
import { BLEND_DURATION_MS, Blending } from "@/components/quiz/blending";

/** Jeda singkat setelah memilih, supaya pilihan sempat terlihat tertandai. */
const ADVANCE_DELAY_MS = 220;

export function ScentQuiz() {
  const router = useRouter();
  const catalog = useCatalog();
  const answers = useSyncExternalStore(
    answersStore.subscribe,
    answersStore.getSnapshot,
    answersStore.getServerSnapshot,
  );

  // Null berarti "ikuti progres tersimpan"; angka berarti pengguna sudah melangkah.
  const [stepOverride, setStepOverride] = useState<number | null>(null);
  const [match, setMatch] = useState<CatalogEntry | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const timerRef = useRef<number | undefined>(undefined);

  // Kuis yang sudah selesai dibuka lagi dari awal, dengan jawaban lama masih
  // tertandai. Tanpa ini "Ulangi kuis" mendarat di pertanyaan terakhir.
  const step = stepOverride ?? (isComplete(answers) ? 0 : firstUnansweredStep(answers));
  const question = questions[step];

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  // Pembaca layar dan pengguna keyboard ikut pindah ke pertanyaan yang baru.
  useEffect(() => {
    if (stepOverride !== null) headingRef.current?.focus({ preventScroll: true });
  }, [stepOverride]);

  function later(run: () => void, delay: number) {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(run, delay);
  }

  function choose(optionId: OptionId) {
    const next = { ...answers, [question.id]: optionId };
    // Kunci langkah dulu: menyimpan jawaban mengubah langkah turunan seketika.
    setStepOverride(step);
    answersStore.set(next);

    if (step < questions.length - 1) {
      later(() => setStepOverride(step + 1), ADVANCE_DELAY_MS);
      return;
    }

    const slug = matchProduct(next, catalog);
    const product = slug ? findInCatalog(catalog, slug) : undefined;
    if (!product) {
      // Seluruh varian kategori ini sedang ditarik admin. Koleksi masih
      // memberi jalan, sedangkan diam di tempat terbaca sebagai macet.
      router.push(`/koleksi?kategori=${selectedCategory(next) ?? ""}`);
      return;
    }

    router.prefetch(`/hasil/${product.slug}`);
    later(() => {
      setMatch(product);
      later(() => router.push(`/hasil/${product.slug}`), BLEND_DURATION_MS);
    }, ADVANCE_DELAY_MS);
  }

  if (match) return <Blending product={match} />;

  return (
    <div className="shell flex min-h-[calc(100svh-4rem)] max-w-3xl flex-col pt-4 pb-12 md:pt-10">
      <div className="flex min-h-11 items-center justify-between gap-6 text-sm">
        <p aria-live="polite">
          Pertanyaan {step + 1} dari {TOTAL_STEPS}
        </p>
        {step > 0 ? (
          <button
            type="button"
            onClick={() => {
              window.clearTimeout(timerRef.current);
              setStepOverride(step - 1);
            }}
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-muted hover:text-ink"
          >
            <ArrowLeft className="size-4" />
            Kembali
          </button>
        ) : null}
      </div>

      <div aria-hidden="true" className="mt-1 grid grid-cols-4 gap-1">
        {questions.map((item, index) => (
          <span
            key={item.id}
            className={cn(
              "h-1 rounded-full transition-colors duration-300",
              index <= step ? "bg-ink" : "bg-line",
            )}
          />
        ))}
      </div>

      <div key={step} className="step-in mt-10 md:mt-16">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-[clamp(1.75rem,1.3rem+2vw,3rem)] leading-[1.14] text-balance outline-none"
        >
          {question.prompt}
        </h1>
        <p className="mt-3 text-sm text-muted">
          {step === 0
            ? "Empat pertanyaan singkat soal keseharianmu. Tidak perlu tahu istilah parfum."
            : "Pilih yang paling mendekati dirimu."}
        </p>

        <ul className="mt-8 grid gap-2.5">
          {question.options.map((option) => {
            const chosen = answers[question.id] === option.id;
            return (
              <li key={option.id}>
                <button
                  type="button"
                  onClick={() => choose(option.id)}
                  aria-pressed={chosen}
                  className={cn(
                    "min-h-16 w-full rounded-md border px-5 py-4 text-left leading-snug transition-colors duration-150",
                    chosen
                      ? "border-ink bg-ink text-ground"
                      : "border-ink/30 hover:border-ink hover:bg-ink/10",
                  )}
                >
                  {option.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
