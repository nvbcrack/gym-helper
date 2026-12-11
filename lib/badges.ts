import "server-only";
import type { createClient } from "@/lib/supabase/server";
import { loadRoutine } from "@/lib/data";
import { earnedBadges, type BadgeId } from "@/lib/game";

/** Stores any badge the user now qualifies for and returns the ones that are new. */
export async function syncBadges(
  supabase: Awaited<ReturnType<typeof createClient>>,
  state: { xp: number; streak: number; workouts: number },
): Promise<BadgeId[]> {
  const [{ count: weighIns }, routine, { data: have }] = await Promise.all([
    supabase.from("weight_logs").select("id", { count: "exact", head: true }),
    loadRoutine(supabase),
    supabase.from("badges").select("badge_id"),
  ]);
  const owned = new Set((have ?? []).map((b: { badge_id: string }) => b.badge_id));
  const earned = earnedBadges({ ...state, hasRoutine: !!routine, weighIns: weighIns ?? 0 });
  const fresh = earned.filter((b) => !owned.has(b));
  if (fresh.length) await supabase.from("badges").insert(fresh.map((badge_id) => ({ badge_id })));
  return fresh;
}
