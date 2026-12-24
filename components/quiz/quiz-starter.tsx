"use client";

import Link from "next/link";

import { answersStore } from "@/lib/quiz-store";
import { questions } from "@/lib/quiz";
import { Button } from "@/components/ui/button";

/** Pertanyaan pertama kuis, dijawab dari beranda. Kuis lalu terbuka di pertanyaan kedua. */
export function QuizStarter() {
  const [first] = questions;

  return (
    <div>
      <p className="font-semibold">{first.prompt}</p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {first.options.map((option) => (
          <Button asChild key={option.id} size="lg" className="min-w-32 flex-1 sm:flex-none">
            <Link href="/kuis" onClick={() => answersStore.set({ [first.id]: option.id })}>
              {option.label}
            </Link>
          </Button>
        ))}
      </div>
    </div>
  );
}
