"use client";

import { useState } from "react";

import { masuk } from "@/app/admin/actions";
import { Field, TextInput } from "@/components/admin/form-fields";
import { useSave } from "@/components/admin/use-save";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const { formRef, state, pending, onSubmit } = useSave(masuk);
  const [visible, setVisible] = useState(false);

  return (
    // `method="post"` untuk kasus form terkirim sebelum JavaScript siap: tanpa itu
    // kata sandi akan ikut tertulis di alamat halaman.
    <form ref={formRef} method="post" onSubmit={onSubmit} className="mt-6 flex flex-col gap-5">
      <Field label="Email">
        <TextInput name="email" type="email" autoComplete="username" required />
      </Field>
      <div className="relative">
        <Field label="Kata sandi">
          <TextInput
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
          />
        </Field>
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="link absolute top-0 right-0 text-sm text-muted hover:text-ink"
        >
          {visible ? "Sembunyikan" : "Lihat"}
          <span className="sr-only"> kata sandi</span>
        </button>
      </div>

      {state.error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Memeriksa…" : "Masuk"}
      </Button>
    </form>
  );
}
