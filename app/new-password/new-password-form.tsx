"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Dict } from "@/i18n/en";

export function NewPasswordForm({ t, expired }: { t: Dict["auth"]; expired: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setMessage(t.mismatch);
    setBusy(true);
    setMessage(null);
    const { error } = await createClient().auth.updateUser({ password });
    setBusy(false);
    if (error) {
      if (error.code === "weak_password") setMessage(t.errors.weak);
      else if (error.code === "session_not_found" || error.status === 401) setMessage(t.linkExpired);
      else if (error.code === "same_password") {
        router.replace("/");
        router.refresh();
      } else setMessage(t.errors.generic);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <main className="flex min-h-dvh flex-col justify-between px-6 py-10">
      <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">Gym Helper</p>
      <div>
        <h1 className="display text-4xl font-semibold">{t.newPasswordTitle}</h1>
        {expired ? (
          <p className="mt-3">{t.linkExpired}</p>
        ) : (
          <>
            <p className="mt-3 text-muted">{t.newPasswordText}</p>
            <form onSubmit={submit} className="mt-10 flex flex-col gap-6">
              <PasswordField label={t.newPassword} value={password} onChange={setPassword} />
              <PasswordField label={t.confirmPassword} value={confirm} onChange={setConfirm} />
              {message && <p className="text-sm">{message}</p>}
              <button
                disabled={busy}
                className="display mt-2 rounded-lg bg-ink py-4 text-lg font-semibold text-paper disabled:opacity-50"
              >
                {t.savePassword}
              </button>
            </form>
          </>
        )}
      </div>
      <Link href={expired ? "/login" : "/profile"} className="text-sm font-semibold underline underline-offset-4">
        {expired ? t.backToLogin : "←"}
      </Link>
    </main>
  );
}

function PasswordField(props: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">{props.label}</span>
      <input
        required
        type="password"
        minLength={6}
        autoComplete="new-password"
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        className="border-b-2 border-ink bg-transparent py-2 text-lg"
      />
    </label>
  );
}
