import type { Metadata } from "next";

import { site } from "@/lib/site";
import { ScentQuiz } from "@/components/quiz/scent-quiz";

const description =
  "Jawab empat pertanyaan singkat soal keseharianmu, dan kami pilihkan parfum The Bold yang paling cocok.";

export const metadata: Metadata = {
  title: "Kuis aroma",
  description,
  alternates: { canonical: "/kuis" },
  openGraph: { title: `Kuis aroma | ${site.name}`, description, url: "/kuis" },
};

export default function QuizPage() {
  return <ScentQuiz />;
}
