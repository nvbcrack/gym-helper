import type { Units } from "@/lib/types";

/** The last time you did an exercise. weight_kg 0 = bodyweight. */
export interface LiftLog {
  day: string;
  weight_kg: number;
  reps: number;
}

export type Suggestion =
  | { kind: "heavier"; weight: string }
  | { kind: "harderVersion"; name: string }
  | { kind: "moreReps" }
  | { kind: "stay"; reps: number };

const KG_PER_LB = 0.45359237;

/** "6-10" → [6, 10]; "12" → [12, 12]; timed ("30s", "20 min") → null. */
export function repRange(reps: string): [number, number] | null {
  const m = reps.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
  if (!m) return null;
  const low = Number(m[1]);
  return [low, m[2] ? Number(m[2]) : low];
}

/** Weight shown in the person's units, rounded to what plates allow. */
export function formatWeight(kg: number, units: Units): string {
  if (units === "imperial") return `${Math.round(kg / KG_PER_LB)} lb`;
  return `${Math.round(kg * 10) / 10} kg`;
}

export function toKg(value: number, units: Units): number {
  return units === "imperial" ? value * KG_PER_LB : value;
}

/**
 * Double progression: stay at a weight until you reach the top of the rep range,
 * then add the smallest jump (2.5 kg / 5 lb). Bodyweight: move to the harder version.
 */
export function suggest(last: LiftLog, reps: string, units: Units, harderName: string | null): Suggestion | null {
  const range = repRange(reps);
  if (!range) return null;
  const [low, high] = range;
  if (last.reps >= high) {
    if (last.weight_kg > 0) {
      const next = units === "imperial" ? last.weight_kg + 5 * KG_PER_LB : last.weight_kg + 2.5;
      return { kind: "heavier", weight: formatWeight(next, units) };
    }
    if (harderName) return { kind: "harderVersion", name: harderName };
    return { kind: "moreReps" };
  }
  if (last.reps < low) return { kind: "stay", reps: low };
  return { kind: "moreReps" };
}

/** "… · Harder: Pull-up · …" → "Pull-up" (the routine notes name the next variation). */
export function harderFromNotes(notes: string): string | null {
  const m = notes.match(/(?:Harder|Más difícil): ([^·]+)/);
  return m ? m[1].trim() : null;
}
