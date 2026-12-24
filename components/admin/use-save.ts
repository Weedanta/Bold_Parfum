"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type FormEvent,
} from "react";

import type { ActionState } from "@/app/admin/actions";

/**
 * Mengirim form admin tanpa pernah menghapus isian.
 *
 * `<form action={...}>` di React 19 mengosongkan field yang tidak dikontrol
 * setelah aksinya selesai, termasuk saat ditolak. Untuk form sepanjang ini satu
 * harga yang salah tulis akan membuang semua ketikan, jadi pengirimannya lewat
 * onSubmit. Kalau server menyebut kolom yang salah, fokus dibawa ke sana.
 */
export function useSave(
  action: (state: ActionState, form: FormData) => Promise<ActionState>,
) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, dispatch, pending] = useActionState<ActionState, FormData>(action, {});

  useEffect(() => {
    if (!state.field) return;
    formRef.current?.querySelector<HTMLElement>(`[name="${state.field}"]`)?.focus();
  }, [state]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => dispatch(form));
  }

  return { formRef, state, pending, onSubmit };
}

/**
 * Menahan admin yang hendak pergi selagi ada perubahan yang belum disimpan.
 *
 * `beforeunload` hanya menangkap tab yang ditutup atau dimuat ulang. Pindah
 * halaman lewat tautan Next tidak memicunya, jadi klik tautan ditangkap sendiri
 * di fase capture, sebelum router sempat bergerak.
 */
export function useUnsavedGuard(active: boolean) {
  useEffect(() => {
    if (!active) return;

    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }

    function onClick(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const samePage = link.pathname === location.pathname && link.host === location.host;
      if (samePage || link.target === "_blank" || event.ctrlKey || event.metaKey) return;
      if (window.confirm("Perubahan belum disimpan. Tinggalkan halaman ini?")) return;
      event.preventDefault();
      event.stopPropagation();
    }

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [active]);
}
