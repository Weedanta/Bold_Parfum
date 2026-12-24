import { Plus } from "lucide-react";

export type FaqItem = { question: string; answer: string };

/** <details> bawaan browser: bisa dicari lewat Ctrl+F dan jalan tanpa JavaScript. */
export function FaqAccordion({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.question} className="group">
          <summary className="flex min-h-16 list-none items-center justify-between gap-6 py-4 font-semibold [&::-webkit-details-marker]:hidden">
            {item.question}
            <Plus className="size-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-45" />
          </summary>
          <p className="max-w-2xl pb-6 leading-relaxed text-muted">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
