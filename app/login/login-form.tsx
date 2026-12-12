"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Dict } from "@/i18n/en";
import type { Lang } from "@/lib/types";

function friendlyError(t: Dict["auth"]["errors"], error: { code?: string; status?: number }): string {
  switch (error.code) {
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return t.rateLimit;
    case "invalid_credentials":
      return t.invalid;
    case "user_already_exists":
    case "email_exists":
      return t.exists;
    case "weak_password":
      return t.weak;
    case "email_not_confirmed":
      return t.unconfirmed;
    default:
      return error.status === 429 ? t.rateLimit : t.generic;
  }
}

export function LoginForm({ t, lang }: { t: Dict["auth"]; lang: Lang }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [rawEmail, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const supabase = createClient();
    // Phones often add a space or a capital letter to the email.
    const email = rawEmail.trim().toLowerCase();
    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/new-password`,
      });
      // Same message whether or not the account exists, so nobody can test which emails have accounts.
      setMessage(error && (error.status === 429 || error.code?.includes("rate_limit")) ? t.errors.rateLimit : t.linkSent);
    } else if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) setMessage(friendlyError(t.errors, error));
      else if (!data.session) setMessage(t.checkEmail);
      else router.replace("/start");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(friendlyError(t.errors, error));
      else {
        router.replace("/");
        router.refresh();
      }
    }
    setBusy(false);
  }

  return (
    <main className="flex min-h-dvh flex-col justify-between px-6 py-10">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">Gym Helper</p>
        <Link href="/language" className="text-xs font-semibold tracking-[0.08em] uppercase">
          {lang}
        </Link>
      </div>
      <div>
        <h1 className="display text-4xl font-semibold">
          {mode === "login" ? t.login : mode === "signup" ? t.signup : t.resetTitle}
        </h1>
        <p className="mt-3 text-muted">{mode === "forgot" ? t.resetText : t.tagline}</p>
        <form onSubmit={submit} className="mt-10 flex flex-col gap-6">
          <Field label={t.email} type="email" value={rawEmail} onChange={setEmail} autoComplete="email" />
          {mode !== "forgot" && (
          <Field
            label={t.password}
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
          )}
          {mode === "login" && (
            <button
              type="button"
              onClick={() => {
                setMode("forgot");
                setMessage(null);
              }}
              className="-mt-3 self-start text-sm text-muted underline underline-offset-4"
            >
              {t.forgot}
            </button>
          )}
          {message && <p className="text-sm">{message}</p>}
          <button
            disabled={busy}
            className="display mt-2 rounded-lg bg-ink py-4 text-lg font-semibold text-paper disabled:opacity-50"
          >
            {mode === "login" ? t.login : mode === "signup" ? t.signup : t.sendLink}
          </button>
        </form>
      </div>
      <button
        type="button"
        onClick={() => {
          setMode(mode === "login" ? "signup" : "login");
          setMessage(null);
        }}
        className="text-left text-sm"
      >
        {mode === "forgot" ? (
          <span className="font-semibold underline underline-offset-4">{t.backToLogin}</span>
        ) : (
          <>
            <span className="text-muted">{mode === "login" ? t.noAccount : t.haveAccount} </span>
            <span className="font-semibold underline underline-offset-4">
              {mode === "login" ? t.signup : t.login}
            </span>
          </>
        )}
      </button>
    </main>
  );
}

function Field(props: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">{props.label}</span>
      <input
        required
        type={props.type}
        value={props.value}
        autoComplete={props.autoComplete}
        minLength={props.type === "password" ? 6 : undefined}
        onChange={(e) => props.onChange(e.target.value)}
        className="border-b-2 border-ink bg-transparent py-2 text-lg"
      />
    </label>
  );
}
