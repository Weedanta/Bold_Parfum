import { cn } from "@/lib/utils";
import { VIBE_LABELS, type Product, type Sillage } from "@/lib/products";

const list = new Intl.ListFormat("id", { style: "long", type: "conjunction" });

/** Sillage dalam bahasa sehari-hari: seberapa jauh wanginya tercium orang lain. */
const REACH: Record<Sillage, string> = {
  Lembut: "Lembut, tercium dari dekat",
  Sedang: "Sedang, tercium saat berpapasan",
  Kuat: "Kuat, tercium sampai seisi ruangan",
};

type Props = {
  product: Pick<Product, "family" | "vibes" | "longevity" | "sillage" | "occasions">;
  className?: string;
};

export function ProductFacts({ product, className }: Props) {
  const vibes = list.format(product.vibes.map((vibe) => VIBE_LABELS[vibe].toLowerCase()));
  const rows = [
    {
      label: "Wangi",
      // Varian yang baru dibuat bisa belum punya salah satunya.
      value: product.family && vibes ? `${product.family} (${vibes})` : product.family || vibes,
    },
    { label: "Tahan", value: `${product.longevity[0]} sampai ${product.longevity[1]} jam di kulit` },
    { label: "Kekuatan", value: REACH[product.sillage] },
    {
      label: "Cocok untuk",
      value: list.format(product.occasions.map((item) => item.toLocaleLowerCase("id"))),
    },
  ].filter((row) => row.value);

  return (
    <dl className={cn("divide-y divide-ink/15 border-y border-ink/15 text-sm", className)}>
      {rows.map((row) => (
        <div key={row.label} className="grid grid-cols-[7rem_1fr] gap-4 py-3">
          <dt className="text-muted">{row.label}</dt>
          <dd className="first-letter:uppercase">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
