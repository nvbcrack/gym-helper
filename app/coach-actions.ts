"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { currentMeta, nutrition, saveGeneratedRoutine } from "@/lib/coach/service";
import { dict } from "@/lib/i18n";
import type { BadgeId } from "@/lib/game";
import type { Profile } from "@/lib/types";

export type CoachAction = "build" | "harder" | "easier" | "shorter" | "longer" | "food" | "tip";

export interface CoachReply {
  text: string;
  routineChanged: boolean;
  badges: BadgeId[];
}

const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));

export async function coachAction(action: CoachAction): Promise<CoachReply> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not logged in");
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();
  if (!profile) throw new Error("No profile");
  const lang = profile.language;
  const r = dict(lang).coach.replies;
  const meta = await currentMeta(supabase, profile);
  const base = meta ?? { level: 0, minutes: profile.session_minutes ?? 60 };

  const save = async (next: typeof base, message: string) => {
    const { routine, badges } = await saveGeneratedRoutine(supabase, profile, next, lang);
    revalidatePath("/", "layout");
    const dayNames = dict(lang).routine.days;
    const list = routine.days.map((d) => `${dayNames[d.weekday - 1]} – ${d.title}`).join("\n");
    return { text: fill(message, { name: routine.name, days: list, minutes: next.minutes }), routineChanged: true, badges };
  };

  switch (action) {
    case "build":
      return save(base, r.built);
    case "harder":
      if (base.level >= 2) return { text: r.harderMax, routineChanged: false, badges: [] };
      return save({ ...base, level: base.level + 1 }, r.harder);
    case "easier":
      if (base.level <= -1) return { text: r.easierMin, routineChanged: false, badges: [] };
      return save({ ...base, level: base.level - 1 }, r.easier);
    case "shorter":
      if (base.minutes <= 30) return { text: r.shorterMin, routineChanged: false, badges: [] };
      return save({ ...base, minutes: base.minutes - 15 }, r.shorter);
    case "longer":
      if (base.minutes >= 90) return { text: r.longerMax, routineChanged: false, badges: [] };
      return save({ ...base, minutes: base.minutes + 15 }, r.longer);
    case "food": {
      const n = nutrition(profile);
      const water = profile.units === "imperial" ? `${Math.round(n.water * 33.8)} oz` : `${n.water} L`;
      return { text: fill(r.food, { calories: n.calories, protein: n.protein, water }), routineChanged: false, badges: [] };
    }
    case "tip": {
      const tips = dict(lang).coach.tips;
      return { text: tips[Math.floor(Math.random() * tips.length)], routineChanged: false, badges: [] };
    }
  }
}
