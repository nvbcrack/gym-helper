/** All game rules in one place: XP, ranks, streaks, badges. Pure functions only. */

export const XP_PER_WORKOUT = 100;
export const XP_WEEK_BONUS = 50;

export const RANKS = [
  { id: "rookie", min: 0 },
  { id: "amateur", min: 500 },
  { id: "athlete", min: 1500 },
  { id: "pro", min: 3500 },
  { id: "elite", min: 7000 },
  { id: "legendary", min: 12000 },
] as const;

export type RankId = (typeof RANKS)[number]["id"];

export const BADGES = [
  "first_workout",
  "workouts_10",
  "workouts_50",
  "workouts_100",
  "streak_4",
  "streak_12",
  "rank_pro",
  "rank_legendary",
  "first_routine",
  "weigh_ins_5",
] as const;

export type BadgeId = (typeof BADGES)[number];

/** Monday (YYYY-MM-DD) of the week a YYYY-MM-DD date belongs to. */
export function weekStart(day: string): string {
  const d = new Date(`${day}T12:00:00Z`);
  const dow = d.getUTCDay() === 0 ? 7 : d.getUTCDay();
  d.setUTCDate(d.getUTCDate() - (dow - 1));
  return d.toISOString().slice(0, 10);
}

function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function countsByWeek(days: string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const day of days) {
    const w = weekStart(day);
    m.set(w, (m.get(w) ?? 0) + 1);
  }
  return m;
}

/** XP comes only from logged days, so it can't drift from the real history. */
export function totalXp(days: string[], target: number): number {
  const weeks = countsByWeek(days);
  let bonusWeeks = 0;
  for (const n of weeks.values()) if (target > 0 && n >= target) bonusWeeks++;
  return days.length * XP_PER_WORKOUT + bonusWeeks * XP_WEEK_BONUS;
}

/** Weeks in a row hitting the weekly target. The current week counts once it's hit. */
export function weekStreak(days: string[], target: number, today: string): number {
  if (target <= 0) return 0;
  const weeks = countsByWeek(days);
  let week = weekStart(today);
  if ((weeks.get(week) ?? 0) < target) week = addDays(week, -7);
  let streak = 0;
  while ((weeks.get(week) ?? 0) >= target) {
    streak++;
    week = addDays(week, -7);
  }
  return streak;
}

export function thisWeekCount(days: string[], today: string): number {
  return countsByWeek(days).get(weekStart(today)) ?? 0;
}

export function rankFor(xp: number) {
  let index = 0;
  RANKS.forEach((r, i) => {
    if (xp >= r.min) index = i;
  });
  const rank = RANKS[index];
  const next = RANKS[index + 1] ?? null;
  const progress = next ? (xp - rank.min) / (next.min - rank.min) : 1;
  return { rank, index, next, progress: Math.max(0, Math.min(1, progress)) };
}

export interface GameState {
  xp: number;
  streak: number;
  workouts: number;
  thisWeek: number;
}

export function gameState(days: string[], target: number, today: string): GameState {
  return {
    xp: totalXp(days, target),
    streak: weekStreak(days, target, today),
    workouts: days.length,
    thisWeek: thisWeekCount(days, today),
  };
}

/** Every badge the current data qualifies for. */
export function earnedBadges(input: {
  workouts: number;
  streak: number;
  xp: number;
  hasRoutine: boolean;
  weighIns: number;
}): BadgeId[] {
  const out: BadgeId[] = [];
  if (input.workouts >= 1) out.push("first_workout");
  if (input.workouts >= 10) out.push("workouts_10");
  if (input.workouts >= 50) out.push("workouts_50");
  if (input.workouts >= 100) out.push("workouts_100");
  if (input.streak >= 4) out.push("streak_4");
  if (input.streak >= 12) out.push("streak_12");
  if (input.xp >= 3500) out.push("rank_pro");
  if (input.xp >= 12000) out.push("rank_legendary");
  if (input.hasRoutine) out.push("first_routine");
  if (input.weighIns >= 5) out.push("weigh_ins_5");
  return out;
}

export function isIsoDay(s: unknown): s is string {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}
