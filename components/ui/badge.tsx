import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex h-6 items-center rounded-sm px-2 text-xs font-semibold whitespace-nowrap",
  {
    variants: {
      variant: {
        /** Di atas foto: putih pekat, terbaca di foto terang maupun gelap. */
        solid: "bg-white text-black",
        dark: "bg-black text-white",
        default: "bg-raised text-ink",
        warn: "bg-warn/15 text-warn",
        danger: "bg-danger/12 text-danger",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
