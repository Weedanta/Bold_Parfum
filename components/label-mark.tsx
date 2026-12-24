import { LABEL_FONT_SIZE, labelLayout } from "@/lib/label";
import { cn } from "@/lib/utils";

type Props = {
  /** Huruf yang ditumpuk, lihat labelLetters(). */
  letters: string;
  /** Warna satu huruf aksen. Tanpa ini semua huruf sewarna teks. */
  accent?: string;
  /** Huruf jatuh satu per satu ke tempatnya. */
  animated?: boolean;
  className?: string;
};

/** Tumpukan huruf seperti di label botol. Hiasan: nama varian selalu ditulis juga sebagai teks. */
export function LabelMark({ letters, accent, animated, className }: Props) {
  const { items, width, height } = labelLayout(letters);

  return (
    <svg
      viewBox={`-4 0 ${width + 8} ${height + 4}`}
      className={cn("overflow-visible", className)}
      aria-hidden="true"
      fill="currentColor"
      fontFamily="var(--font-display)"
      fontWeight={600}
      // Garis halus dijaga tetap terlihat, sama seperti judul di globals.css.
      style={{ fontVariationSettings: '"opsz" 28' }}
      fontSize={LABEL_FONT_SIZE}
    >
      {items.map((letter, index) => (
        <text
          key={index}
          x={letter.x}
          y={letter.y + LABEL_FONT_SIZE * 0.76}
          fill={letter.accent && accent ? accent : undefined}
          className={animated ? "label-drop" : undefined}
          style={animated ? { animationDelay: `${index * 0.24}s` } : undefined}
        >
          {letter.char}
        </text>
      ))}
    </svg>
  );
}
