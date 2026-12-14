"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { LANG_COOKIE } from "@/lib/i18n";
import { loadWorkoutDays, userToday } from "@/lib/data";
import { gameState, rankFor, type BadgeId } from "@/lib/game";
import { syncBadges } from "@/lib/badges";
import { currentMeta, saveGeneratedRoutine } from "@/lib/coach/service";
import { exerciseKey } from "@/lib/coach/guides";
import { toKg } from "@/lib/progress";
import type { Lang, Profile } from "@/lib/types";

async function getUserOrThrow() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not logged in");
  return { supabase, user };
}

export async function chooseLanguage(lang: Lang, next: string = "/login") {
  if (lang !== "en" && lang !== "es") return;
  (await cookies()).set(LANG_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    await supabase.from("profiles").update({ language: lang }).eq("id", user.id);
    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle<Profile>();
    const meta = profile?.onboarded ? await currentMeta(supabase, profile) : null;
    if (profile && meta) await saveGeneratedRoutine(supabase, { ...profile, language: lang }, meta, lang);
  }
  revalidatePath("/", "layout");
  // Only go to pages inside this app ("//other-site.com" would leave it).
  redirect(/^\/(?![/\\])/.test(next) ? next : "/login");
}

export type ProfileInput = Omit<Profile, "id" | "onboarded" | "language">;

export async function saveProfile(input: ProfileInput) {
  const { supabase, user } = await getUserOrThrow();
  const lang = (await cookies()).get(LANG_COOKIE)?.value === "es" ? "es" : "en";
  const clean = {
    name: input.name?.trim().slice(0, 60) || null,
    age: clampInt(input.age, 10, 100),
    sex: pick(input.sex, ["male", "female", "other"]),
    height_cm: clampNum(input.height_cm, 100, 250),
    weight_kg: clampNum(input.weight_kg, 25, 350),
    units: input.units === "imperial" ? "imperial" : "metric",
    days_per_week: clampInt(input.days_per_week, 1, 7),
    goal: pick(input.goal, ["muscle", "calisthenics", "fatloss", "strength", "general"]),
    // Experience levels were removed: everyone starts at the standard level.
    experience: null,
    equipment: pick(input.equipment, ["gym", "home", "bodyweight"]),
    session_minutes: clampInt(input.session_minutes, 10, 240),
    limitations: input.limitations?.trim().slice(0, 500) || null,
  };

  const { data: existing } = await supabase
    .from("profiles")
    .select("weight_kg, onboarded")
    .eq("id", user.id)
    .maybeSingle();

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, ...clean, language: lang, onboarded: true });
  if (error) throw new Error(error.message);

  const { data: saved } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();
  if (saved) {
    const meta = await currentMeta(supabase, saved);
    await saveGeneratedRoutine(
      supabase,
      saved,
      { level: meta?.level ?? 0, minutes: saved.session_minutes ?? 60 },
      lang,
    );
  }

  if (clean.weight_kg && (!existing?.onboarded || Number(existing.weight_kg) !== clean.weight_kg)) {
    await supabase.from("weight_logs").insert({ weight_kg: clean.weight_kg });
  }
  revalidatePath("/", "layout");
  redirect("/");
}

export interface LogResult {
  ok: boolean;
  alreadyLogged?: boolean;
  xpBefore: number;
  xpAfter: number;
  rankUp: string | null;
  newBadges: BadgeId[];
}

export async function logWorkout(): Promise<LogResult> {
  const { supabase, user } = await getUserOrThrow();
  const today = await userToday();
  const { data: profile } = await supabase
    .from("profiles")
    .select("days_per_week")
    .eq("id", user.id)
    .single();
  const target = profile?.days_per_week ?? 3;

  const daysBefore = await loadWorkoutDays(supabase);
  const before = gameState(daysBefore, target, today);

  const { error } = await supabase.from("workouts").insert({ day: today });
  if (error) {
    // 23505 = unique violation: already logged today
    return {
      ok: false,
      alreadyLogged: error.code === "23505",
      xpBefore: before.xp,
      xpAfter: before.xp,
      rankUp: null,
      newBadges: [],
    };
  }

  const after = gameState([...daysBefore, today], target, today);
  const newBadges = await syncBadges(supabase, after);
  const rankBefore = rankFor(before.xp).rank.id;
  const rankAfter = rankFor(after.xp).rank.id;
  revalidatePath("/", "layout");
  return {
    ok: true,
    xpBefore: before.xp,
    xpAfter: after.xp,
    rankUp: rankAfter !== rankBefore ? rankAfter : null,
    newBadges,
  };
}

export async function logWeight(formData: FormData) {
  const { supabase, user } = await getUserOrThrow();
  const { data: profile } = await supabase.from("profiles").select("units").eq("id", user.id).single();
  const raw = Number(String(formData.get("weight") ?? "").replace(",", "."));
  if (!Number.isFinite(raw) || raw <= 0) return;
  const kg = profile?.units === "imperial" ? raw * 0.45359237 : raw;
  const weight_kg = clampNum(Math.round(kg * 10) / 10, 25, 350);
  if (!weight_kg) return;
  await supabase.from("weight_logs").insert({ weight_kg });
  await supabase.from("profiles").update({ weight_kg }).eq("id", user.id);
  const days = await loadWorkoutDays(supabase);
  const { data: p } = await supabase.from("profiles").select("days_per_week").eq("id", user.id).single();
  await syncBadges(supabase, gameState(days, p?.days_per_week ?? 3, await userToday()));
  revalidatePath("/profile");
}

/** Keep only answers from the allowed list. */
function pick<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return allowed.includes(value as T) ? (value as T) : null;
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

function clampInt(v: unknown, min: number, max: number): number | null {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}
function clampNum(v: unknown, min: number, max: number): number | null {
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

/** Save what you lifted today for one exercise (weight 0 or empty = bodyweight). */
export async function logLift(name: string, weightInput: string, repsInput: string): Promise<{ ok: boolean }> {
  const { supabase, user } = await getUserOrThrow();
  const reps = clampInt(repsInput, 1, 200);
  const raw = weightInput.trim() === "" ? 0 : Number(weightInput.replace(",", "."));
  if (!reps || !Number.isFinite(raw) || raw < 0) return { ok: false };
  const { data: profile } = await supabase.from("profiles").select("units").eq("id", user.id).single();
  const weight_kg = Math.round(toKg(raw, profile?.units === "imperial" ? "imperial" : "metric") * 100) / 100;
  if (weight_kg > 1000) return { ok: false };
  const { error } = await supabase
    .from("exercise_logs")
    .upsert(
      { user_id: user.id, day: await userToday(), exercise: exerciseKey(String(name)), weight_kg, reps },
      { onConflict: "user_id,day,exercise" },
    );
  if (error) return { ok: false };
  revalidatePath("/");
  return { ok: true };
}
