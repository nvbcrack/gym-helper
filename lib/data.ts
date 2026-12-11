import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { dict, getLang } from "@/lib/i18n";
import type { Lang, Profile } from "@/lib/types";
import { gameState, type GameState } from "@/lib/game";
import { routineSchema, type Routine } from "@/lib/routine";

/** For pages that need a logged-in user with a finished profile. Redirects otherwise. */
export async function requireProfile() {
  const cookieLang = await getLang();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(cookieLang ? "/login" : "/language");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();
  if (!profile?.onboarded) redirect("/start");

  const lang: Lang = profile.language ?? cookieLang ?? "en";
  return { supabase, user, profile, lang, t: dict(lang) };
}

export async function loadWorkoutDays(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<string[]> {
  const { data } = await supabase.from("workouts").select("day").order("day");
  return (data ?? []).map((r: { day: string }) => r.day);
}

export async function loadRoutine(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<Routine | null> {
  const { data } = await supabase.from("routines").select("plan").maybeSingle();
  const parsed = routineSchema.safeParse(data?.plan);
  return parsed.success ? parsed.data : null;
}

export function todayIn(timeZone?: string): string {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: timeZone || undefined }).format(new Date());
}

export type { GameState };
export { gameState };

export async function userToday(): Promise<string> {
  const { cookies } = await import("next/headers");
  const raw = (await cookies()).get("tz")?.value;
  const tz = raw ? decodeURIComponent(raw) : undefined;
  try {
    return todayIn(tz);
  } catch {
    return todayIn();
  }
}
