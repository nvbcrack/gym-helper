import "server-only";
import type { createClient } from "@/lib/supabase/server";
import { loadRoutine, loadWorkoutDays, userToday } from "@/lib/data";
import { syncBadges } from "@/lib/badges";
import { gameState, type BadgeId } from "@/lib/game";
import type { Routine, RoutineMeta } from "@/lib/routine";
import type { Lang, Profile } from "@/lib/types";
import { generateRoutine } from "./generator";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** Builds the routine from the profile, saves it, and awards any new badges. */
export async function saveGeneratedRoutine(
  supabase: Supabase,
  profile: Profile,
  meta: RoutineMeta,
  lang: Lang,
): Promise<{ routine: Routine; badges: BadgeId[] }> {
  const routine = generateRoutine(profile, meta, lang);
  const { error } = await supabase
    .from("routines")
    .upsert({ user_id: profile.id, plan: routine, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  const days = await loadWorkoutDays(supabase);
  const badges = await syncBadges(supabase, gameState(days, profile.days_per_week ?? 3, await userToday()));
  return { routine, badges };
}

export async function currentMeta(supabase: Supabase, profile: Profile): Promise<RoutineMeta | null> {
  const routine = await loadRoutine(supabase);
  if (!routine) return null;
  return routine.meta ?? { level: 0, minutes: profile.session_minutes ?? 60 };
}

/** Daily calories and protein, from the Mifflin-St Jeor formula. A rough guide, not medical advice. */
export function nutrition(profile: Profile) {
  const w = Number(profile.weight_kg ?? 70);
  const h = Number(profile.height_cm ?? 170);
  const a = Number(profile.age ?? 30);
  const sexAdj = profile.sex === "male" ? 5 : profile.sex === "female" ? -161 : -78;
  const bmr = 10 * w + 6.25 * h - 5 * a + sexAdj;
  const days = profile.days_per_week ?? 3;
  const activity = days <= 2 ? 1.375 : days <= 4 ? 1.55 : 1.725;
  const goalAdj = { fatloss: -400, muscle: 250, strength: 150, calisthenics: 0, general: 0 }[profile.goal ?? "general"];
  const calories = Math.round((bmr * activity + goalAdj) / 50) * 50;
  const protein = Math.round(w * (profile.goal === "fatloss" ? 2.0 : 1.8));
  const water = Math.round(w * 0.035 * 10) / 10;
  return { calories, protein, water };
}
