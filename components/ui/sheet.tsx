"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

const Sheet = DialogPrimitive.Root;
const SheetTrigger = DialogPrimitive.Trigger;
const SheetClose = DialogPrimitive.Close;
const SheetTitle = DialogPrimitive.Title;

/*
 * Radix menunda pelepasan panel dari DOM hanya bila ada CSS animation yang
 * berjalan, transition biasa tidak ditunggu. Karena itu geraknya keyframes.
 */
const sheetMotion = `
@keyframes sheet-in { from { transform: translateX(100%); } }
@keyframes sheet-out { to { transform: translateX(100%); } }
@keyframes fade-in { from { opacity: 0; } }
@keyframes fade-out { to { opacity: 0; } }
.sheet-overlay[data-state="open"] { animation: fade-in 0.2s ease-out; }
.sheet-overlay[data-state="closed"] { animation: fade-out 0.18s ease-in forwards; }
.sheet-panel[data-state="open"] { animation: sheet-in 0.28s cubic-bezier(0.2, 0.8, 0.2, 1); }
.sheet-panel[data-state="closed"] { animation: sheet-out 0.2s ease-in forwards; }
`;

function SheetContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <style href="sheet-motion" precedence="default">
        {sheetMotion}
      </style>
      <DialogPrimitive.Overlay className="sheet-overlay fixed inset-0 z-50 bg-black/70" />
      <DialogPrimitive.Content
        className={cn(
          "sheet-panel fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-panel outline-none sm:max-w-[27rem]",
          className,
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close
          aria-label="Tutup"
          className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-md text-muted hover:bg-ink/10 hover:text-ink"
        >
          <X className="size-5" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetTitle };
