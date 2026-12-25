import Image from "next/image";

import { cn } from "@/lib/utils";

/**
 * Logo The Bold. Hiasan: namanya selalu ditulis juga sebagai teks di dekatnya.
 * Berkasnya dibuat scripts/build-logo.py dari assets/brand/logo.jpg.
 */
export function Emblem({ size, className }: { size: number; className?: string }) {
  return (
    <Image
      src="/brand/emblem.webp"
      alt=""
      width={size}
      height={size}
      className={cn("shrink-0 self-start", className)}
    />
  );
}
