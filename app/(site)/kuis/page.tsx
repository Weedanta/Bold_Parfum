import type { Metadata } from "next";

import { pageOpenGraph } from "@/lib/page-open-graph";
import { ScentQuiz } from "@/components/quiz/scent-quiz";

const description =
  "Jawab empat pertanyaan singkat soal keseharianmu, dan kami pilihkan parfum The Bold yang paling cocok.";

export const metadata: Metadata = {
  title: "Kuis aroma",
  description,
  alternates: { canonical: "/kuis" },
  openGraph: pageOpenGraph({ title: "Kuis aroma", description, url: "/kuis" }),
};

export default function QuizPage() {
  return <ScentQuiz />;
}
