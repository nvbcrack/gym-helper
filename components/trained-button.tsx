"use client";

import { useEffect, useState, useTransition } from "react";
import { logWorkout, type LogResult } from "@/app/actions";
import type { Dict } from "@/i18n/en";
import type { RankId } from "@/lib/game";

export function TrainedButton({ t, loggedToday }: { t: Dict; loggedToday: boolean }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<LogResult | null>(null);
  const [gain, setGain] = useState<number | null>(null);
  const done = loggedToday || result?.ok || result?.alreadyLogged;

  function press() {
    start(async () => {
      const r = await logWorkout();
      setResult(r);
      if (r.ok) setGain(r.xpAfter - r.xpBefore);
    });
  }

  return (
    <>
      <div className="mt-3">
        <button
          onClick={press}
          disabled={!!done || pending}
          className={`display relative w-full rounded-[14px] py-5 text-xl transition active:scale-[0.99] ${
            done ? "card text-muted" : "bg-accent text-white hover:brightness-105"
          } ${pending ? "opacity-70" : ""}`}
        >
          {done ? `✓ ${t.home.trainedDone}` : t.home.trained}
          {gain !== null && (
            <span key={gain} className="animate-rise absolute top-1/2 right-5 -translate-y-1/2 text-base text-accent">
              +<CountUp to={gain} /> XP
            </span>
          )}
        </button>
      </div>
      {result?.ok && (result.rankUp || result.newBadges.length > 0) && (
        <Celebration t={t} result={result} onClose={() => setResult({ ...result, rankUp: null, newBadges: [] })} />
      )}
    </>
  );
}

function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const startAt = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - startAt) / 600);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [to]);
  return <>{n}</>;
}

function Celebration({ t, result, onClose }: { t: Dict; result: LogResult; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between bg-ink px-6 py-10 text-paper">
      <p className="text-xs font-semibold tracking-[0.08em] text-paper/50 uppercase">Gym Helper</p>
      <div>
        {result.rankUp && (
          <div className="animate-rise">
            <p className="text-sm font-semibold tracking-[0.08em] text-accent uppercase">{t.home.rankUp}</p>
            <h2 className="display mt-2 text-5xl font-semibold">{t.ranks[result.rankUp as RankId]}</h2>
          </div>
        )}
        {result.newBadges.length > 0 && (
          <div className="mt-10">
            <p className="text-sm font-semibold tracking-[0.08em] text-paper/50 uppercase">{t.home.newBadge}</p>
            <div className="mt-4 flex flex-wrap gap-4">
              {result.newBadges.map((b, i) => (
                <div
                  key={b}
                  style={{ animationDelay: `${0.2 + i * 0.15}s` }}
                  className="animate-stamp rounded-lg border-2 border-accent px-4 py-3 text-accent"
                >
                  <p className="display text-xl font-semibold">{t.badges[b][0]}</p>
                  <p className="text-xs">{t.badges[b][1]}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <button onClick={onClose} className="display rounded-lg bg-paper py-4 text-lg font-semibold text-ink">
        {t.home.continue}
      </button>
    </div>
  );
}
