import { createBrowserStore } from "@/lib/browser-store";
import { parseAnswers, type Answers } from "@/lib/quiz";

const EMPTY: Answers = {};

/**
 * Jawaban kuis di sessionStorage: bertahan dari refresh, hilang saat tab
 * ditutup. Dipisah dari komponennya karena beranda ikut menulis ke sini saat
 * orang menjawab pertanyaan pertama langsung dari sana.
 */
export const answersStore = createBrowserStore<Answers>({
  key: "thebold.quiz.v1",
  area: "session",
  parse: parseAnswers,
  empty: EMPTY,
});
