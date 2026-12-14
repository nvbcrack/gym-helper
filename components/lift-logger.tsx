"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { logLift } from "@/app/actions";
import type { Dict } from "@/i18n/en";

/** Under an exercise: last time, the next-step suggestion, and a small form to log today's best set. */
export function LiftLogger({
  name,
  lastText,
  suggestion,
  loggedToday,
  defaultWeight,
  unit,
  t,
}: {
  name: string;
  lastText: string | null;
  suggestion: string | null;
  loggedToday: boolean;
  defaultWeight: string;
  unit: string;
  t: Dict["lift"];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [weight, setWeight] = useState(defaultWeight);
  const [reps, setReps] = useState("");
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [pending, startTransition] = useTransition();

  function save(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await logLift(name, weight, reps);
      setStatus(res.ok ? "saved" : "error");
      if (res.ok) {
        setOpen(false);
        router.refresh();
      }
    });
  }

  return (
    <div className="text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 leading-snug">
          {lastText ? (
            <p className="text-muted">
              {loggedToday ? t.today : t.last}: <span className="text-ink tabular-nums">{lastText}</span>
            </p>
          ) : (
            <p className="text-muted">{t.first}</p>
          )}
          {suggestion && <p className="mt-0.5 font-medium text-accent">{suggestion}</p>}
          {status === "saved" && !open && <p className="mt-0.5 text-muted">{t.saved} ✓</p>}
        </div>
        {!open && (
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              setStatus("idle");
            }}
            className="shrink-0 rounded-md border border-line px-2.5 py-1 font-semibold"
          >
            {loggedToday ? t.edit : t.log}
          </button>
        )}
      </div>

      {open && (
        <form onSubmit={save} className="mt-2 flex items-end gap-2">
          <label className="flex flex-1 flex-col gap-1">
            <span className="text-muted">
              {t.weight} ({unit})
            </span>
            <input
              inputMode="decimal"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder={t.bodyweightHint}
              className="w-full rounded-md border border-line bg-card px-2 py-2 text-sm"
            />
          </label>
          <label className="flex w-28 flex-col gap-1">
            <span className="text-muted">{t.reps}</span>
            <input
              required
              inputMode="numeric"
              pattern="[0-9]*"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              className="w-full rounded-md border border-line bg-card px-2 py-2 text-sm"
            />
          </label>
          <button disabled={pending} className="rounded-md bg-ink px-3 py-2 text-sm font-semibold text-paper disabled:opacity-50">
            {t.save}
          </button>
        </form>
      )}
      {status === "error" && <p className="mt-1 text-accent">{t.error}</p>}
    </div>
  );
}
