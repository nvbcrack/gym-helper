"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { coachAction, type CoachAction } from "@/app/coach-actions";
import type { Dict } from "@/i18n/en";

interface Item {
  id: number;
  role: "user" | "coach";
  text: string;
  routine?: boolean;
}

export function Chat({ t, hasRoutine }: { t: Dict["coach"]; hasRoutine: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [haveRoutine, setHaveRoutine] = useState(hasRoutine);
  const endRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [items, busy]);

  async function run(action: CoachAction, label: string) {
    if (busy) return;
    setBusy(true);
    setItems((p) => [...p, { id: nextId.current++, role: "user", text: label }]);
    try {
      const [reply] = await Promise.all([coachAction(action), new Promise((r) => setTimeout(r, 450))]);
      setItems((p) => [...p, { id: nextId.current++, role: "coach", text: reply.text, routine: reply.routineChanged }]);
      if (reply.routineChanged) {
        setHaveRoutine(true);
        router.refresh();
      }
    } catch {
      setItems((p) => [...p, { id: nextId.current++, role: "coach", text: t.error }]);
    } finally {
      setBusy(false);
    }
  }

  const a = t.actions;
  const actions: [CoachAction, string][] = haveRoutine
    ? [
        ["harder", a.harder],
        ["easier", a.easier],
        ["shorter", a.shorter],
        ["longer", a.longer],
        ["food", a.food],
        ["tip", a.tip],
        ["build", a.rebuild],
      ]
    : [
        ["build", a.build],
        ["food", a.food],
        ["tip", a.tip],
      ];

  return (
    <main className="flex min-h-[calc(100dvh-6rem)] flex-col px-6 pt-8">
      <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">{t.title}</p>

      <div className="mt-6 flex flex-1 flex-col gap-6">
        <CoachText text={haveRoutine ? t.hello : `${t.hello}\n\n${t.noRoutineHint}`} />
        {items.map((it) =>
          it.role === "user" ? (
            <div key={it.id} className="animate-rise flex justify-end">
              <p className="max-w-[85%] rounded-lg bg-ink px-4 py-2.5 text-paper">{it.text}</p>
            </div>
          ) : (
            <div key={it.id} className="animate-rise">
              <CoachText text={it.text} />
              {it.routine && (
                <Link
                  href="/routine"
                  className="animate-stamp mt-3 ml-4 inline-block rounded-lg border-2 border-accent px-3 py-1.5 text-sm font-semibold text-accent"
                >
                  ✓ {t.routineSaved} →
                </Link>
              )}
            </div>
          ),
        )}
        {busy && (
          <div className="border-l-2 border-accent pl-4 tracking-[0.3em] text-muted">
            <span className="animate-pulse">•••</span>
          </div>
        )}
      </div>

      <div className="mt-8 mb-4 flex flex-wrap gap-2 border-t border-line pt-5">
        {actions.map(([key, label]) => (
          <button
            key={key}
            disabled={busy}
            onClick={() => run(key, label)}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition disabled:opacity-40 ${
              key === "build" && !haveRoutine
                ? "border-accent bg-accent text-white"
                : "border-line bg-card hover:border-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div ref={endRef} />
    </main>
  );
}

function CoachText({ text }: { text: string }) {
  return <p className="border-l-2 border-accent pl-4 leading-relaxed whitespace-pre-wrap">{text}</p>;
}
