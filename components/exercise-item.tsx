"use client";

import { useState } from "react";
import type { Guide } from "@/lib/coach/guides";

export interface GuideLabels {
  muscles: string;
  how: string;
  tip: string;
}

/** One exercise row. Tap it to open a short how-to guide. */
export function ExerciseItem({
  name,
  right,
  sub,
  guide,
  labels,
  compact,
  children,
}: {
  name: string;
  right: string;
  sub?: string;
  guide: Guide | null;
  labels: GuideLabels;
  compact?: boolean;
  /** Extra content under the row (e.g. the lift logger). */
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pad = compact ? "py-2" : "py-3";
  return (
    <li className={pad}>
      <button
        type="button"
        disabled={!guide}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-4 text-left"
      >
        <span className="min-w-0">
          <span className={`flex items-center gap-1.5 ${compact ? "text-sm" : "font-medium"}`}>
            {name}
            {guide && (
              <svg
                viewBox="0 0 16 16"
                className={`h-3.5 w-3.5 shrink-0 text-muted transition ${open ? "rotate-180 text-accent" : ""}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M4 6l4 4 4-4" />
              </svg>
            )}
          </span>
          {sub && <span className="mt-0.5 block text-xs text-muted">{sub}</span>}
        </span>
        <span className={`shrink-0 tabular-nums ${compact ? "text-sm text-muted" : ""}`}>{right}</span>
      </button>

      {open && guide && (
        <div className="animate-rise mt-3 rounded-lg bg-paper p-4 text-sm">
          <p className="label">{labels.muscles}</p>
          <p className="mt-1">{guide.muscles}</p>
          <p className="label mt-4">{labels.how}</p>
          <ol className="mt-2 flex flex-col gap-2">
            {guide.steps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-paper">
                  {i + 1}
                </span>
                <span className="leading-snug">{s}</span>
              </li>
            ))}
          </ol>
          {guide.note && <p className="mt-3 leading-snug">{guide.note}</p>}
          <p className="mt-4 border-l-2 border-accent pl-3 leading-snug">
            <span className="font-semibold">{labels.tip}: </span>
            {guide.tip}
          </p>
        </div>
      )}
      {children && <div className="mt-2">{children}</div>}
    </li>
  );
}
