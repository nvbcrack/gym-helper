import type { Experience, Goal, Lang, Profile } from "@/lib/types";
import type { Routine, RoutineDay, RoutineMeta } from "@/lib/routine";
import { COMPOUND, LIBRARY, type Ex, type Pattern } from "./exercises";
import { buildWarmup, warmupMinutes, type WarmupFocus } from "./warmup";

const WARMUP_FOCUS: Record<string, WarmupFocus> = {
  fullA: "full", fullB: "full", fullC: "full",
  upper: "upper", push: "upper", pull: "upper",
  lower: "lower", legs: "lower",
};

type DayKind = "fullA" | "fullB" | "fullC" | "upper" | "lower" | "push" | "pull" | "legs" | "recovery";

const DAY_PATTERNS: Record<DayKind, Pattern[]> = {
  fullA: ["squat", "hpush", "hpull", "hinge", "vpush", "core", "biceps", "triceps"],
  fullB: ["hinge", "vpush", "vpull", "lunge", "hpush", "core", "shoulders", "calves"],
  fullC: ["lunge", "hpush", "hpull", "squat", "vpull", "core", "triceps", "biceps"],
  upper: ["hpush", "hpull", "vpush", "vpull", "shoulders", "biceps", "triceps", "core"],
  lower: ["squat", "hinge", "lunge", "calves", "core"],
  push: ["hpush", "vpush", "shoulders", "triceps", "core"],
  pull: ["vpull", "hpull", "biceps", "shoulders", "core"],
  legs: ["squat", "hinge", "lunge", "calves", "core"],
  recovery: ["mobility"],
};

const TITLES: Record<DayKind, [string, string]> = {
  fullA: ["Full body A", "Cuerpo completo A"],
  fullB: ["Full body B", "Cuerpo completo B"],
  fullC: ["Full body C", "Cuerpo completo C"],
  upper: ["Upper", "Torso"],
  lower: ["Lower", "Pierna"],
  push: ["Push", "Empuje"],
  pull: ["Pull", "Tirón"],
  legs: ["Legs", "Pierna"],
  recovery: ["Active recovery", "Recuperación activa"],
};

const FOCUS: Record<DayKind, [string, string]> = {
  fullA: ["Squat, push and pull", "Sentadilla, empuje y tirón"],
  fullB: ["Hinge, overhead and pull-ups", "Bisagra, press y dominadas"],
  fullC: ["Single-leg work and upper body", "Trabajo a una pierna y torso"],
  upper: ["Chest, back, shoulders, arms", "Pecho, espalda, hombros, brazos"],
  lower: ["Quads, hamstrings, glutes", "Cuádriceps, femorales, glúteos"],
  push: ["Chest, shoulders, triceps", "Pecho, hombros, tríceps"],
  pull: ["Back, biceps, rear shoulders", "Espalda, bíceps, hombro posterior"],
  legs: ["Quads, hamstrings, glutes, calves", "Cuádriceps, femorales, glúteos, gemelos"],
  recovery: ["Move easy, recover for tomorrow", "Muévete suave, recupera para mañana"],
};

const SPLITS: Record<number, DayKind[]> = {
  1: ["fullA"],
  2: ["fullA", "fullB"],
  3: ["fullA", "fullB", "fullC"],
  4: ["upper", "lower", "upper", "lower"],
  5: ["push", "pull", "legs", "upper", "lower"],
  6: ["push", "pull", "legs", "push", "pull", "legs"],
  7: ["push", "pull", "legs", "push", "pull", "legs", "recovery"],
};

const WEEKDAYS: Record<number, number[]> = {
  1: [3],
  2: [1, 4],
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [1, 2, 3, 5, 6],
  6: [1, 2, 3, 4, 5, 6],
  7: [1, 2, 3, 4, 5, 6, 7],
};

const SPLIT_NAMES: Record<number, [string, string]> = {
  1: ["Full body", "Cuerpo completo"],
  2: ["Full body", "Cuerpo completo"],
  3: ["Full body", "Cuerpo completo"],
  4: ["Upper / Lower", "Torso / Pierna"],
  5: ["Push / Pull / Legs + Upper / Lower", "Empuje / Tirón / Pierna + Torso / Pierna"],
  6: ["Push / Pull / Legs ×2", "Empuje / Tirón / Pierna ×2"],
  7: ["Push / Pull / Legs ×2 + recovery", "Empuje / Tirón / Pierna ×2 + recuperación"],
};

const GOAL_NAMES: Record<Goal, [string, string]> = {
  muscle: ["Muscle", "Músculo"],
  calisthenics: ["Calisthenics", "Calistenia"],
  fatloss: ["Fat loss", "Pérdida de grasa"],
  strength: ["Strength", "Fuerza"],
  general: ["Fitness", "Forma física"],
};

interface Scheme {
  compound: [reps: string, rest: number];
  accessory: [reps: string, rest: number];
}

const SCHEMES: Record<Goal, Scheme> = {
  muscle: { compound: ["8-10", 120], accessory: ["10-15", 60] },
  strength: { compound: ["3-5", 180], accessory: ["8-10", 90] },
  fatloss: { compound: ["10-12", 60], accessory: ["12-15", 45] },
  calisthenics: { compound: ["5-8", 120], accessory: ["8-12", 60] },
  general: { compound: ["8-12", 90], accessory: ["12-15", 60] },
};

const EXP_INDEX: Record<Experience, number> = { beginner: 0, intermediate: 1, advanced: 2 };

function exerciseCount(minutes: number): number {
  if (minutes <= 30) return 4;
  if (minutes <= 45) return 5;
  if (minutes <= 60) return 6;
  if (minutes <= 75) return 7;
  return 8;
}

const pick = (pair: [string, string], lang: Lang) => (lang === "es" ? pair[1] : pair[0]);

/** Builds a full weekly routine from the profile. Same input → same routine. */
export function generateRoutine(profile: Profile, meta: RoutineMeta, lang: Lang): Routine {
  const goal: Goal = profile.goal ?? "general";
  // Calisthenics is bodyweight training, whatever equipment is available.
  const equipment = profile.goal === "calisthenics" ? "bodyweight" : (profile.equipment ?? "bodyweight");
  const experience: Experience = profile.experience ?? "beginner";
  const daysPerWeek = Math.min(7, Math.max(1, profile.days_per_week ?? 3));
  // Simple bodyweight exercises need more reps to get a real training effect.
  const scheme: Scheme =
    goal === "calisthenics" && experience !== "advanced"
      ? { compound: ["8-12", 90], accessory: ["10-15", 60] }
      : SCHEMES[goal];
  const baseSets = experience === "advanced" ? 4 : 3;
  const sets = Math.min(6, Math.max(2, baseSets + meta.level));
  const variation = EXP_INDEX[experience] + meta.level;
  // The warm-up comes out of the session time.
  const count = exerciseCount(meta.minutes - warmupMinutes(meta.minutes));
  const seen = new Map<DayKind, number>();

  const days: RoutineDay[] = SPLITS[daysPerWeek].map((kind, i) => {
    const repeat = seen.get(kind) ?? 0;
    seen.set(kind, repeat + 1);
    const allowed = (p: Pattern) =>
      experience === "advanced" ? LIBRARY[p][equipment] : LIBRARY[p][equipment].filter((e) => !e.advanced);
    // Skip movements with no simple option for this person (e.g. no bodyweight biceps exercise without a bar).
    let patterns = DAY_PATTERNS[kind].filter((p) => allowed(p).length > 0);
    if (kind !== "recovery") {
      if (goal === "calisthenics" && experience === "advanced") patterns = ["skill", ...patterns];
      patterns = patterns.slice(0, count);
      if (goal === "fatloss") patterns = [...patterns.slice(0, count - 1), "conditioning"];
    }
    const used = new Set<string>();
    const exercises = patterns.flatMap((p) => {
      const list = allowed(p);
      // On the second time a day repeats in the week, use the next variation for variety.
      let index = clamp(variation + (repeat > 0 && p !== "mobility" ? 1 : 0), 0, list.length - 1);
      let ex: Ex = list[index];
      if (used.has(ex.en)) {
        const alt = list.findIndex((e) => !used.has(e.en));
        if (alt >= 0) {
          index = alt;
          ex = list[alt];
        }
      }
      if (used.has(ex.en)) return [];
      used.add(ex.en);
      const compound = COMPOUND.includes(p);
      const [reps, rest] = compound ? scheme.compound : scheme.accessory;
      const isConditioning = p === "conditioning";
      const isMobility = p === "mobility";
      return [
        {
          name: pick([ex.en, ex.es], lang),
          sets: isMobility || ex.hold?.includes("min") ? 1 : isConditioning ? 6 + Math.max(0, meta.level) * 2 : compound ? sets : Math.max(2, sets - 1),
          reps: ex.hold ?? reps,
          rest_seconds: isMobility ? 0 : isConditioning ? 0 : ex.hold ? 60 : rest,
          notes: [
            ex.note ? pick(ex.note, lang) : "",
            index > 0 && !isConditioning && !isMobility
              ? `${lang === "es" ? "¿Muy difícil? Prueba" : "Too hard? Try"}: ${pick([list[index - 1].en, list[index - 1].es], lang)}`
              : "",
          ]
            .filter(Boolean)
            .join(" · "),
        },
      ];
    });
    const suffix = repeat > 0 && !kind.startsWith("full") && kind !== "recovery" ? " B" : "";
    const warm = kind === "recovery" ? null : buildWarmup(WARMUP_FOCUS[kind], equipment, meta.minutes, lang);
    return {
      weekday: WEEKDAYS[daysPerWeek][i],
      title: pick(TITLES[kind], lang) + suffix,
      focus: pick(FOCUS[kind], lang),
      exercises,
      ...(warm ? { warmup: warm.items, warmup_minutes: warm.minutes } : {}),
    };
  });

  const goalName = pick(GOAL_NAMES[goal], lang);
  const splitName = pick(SPLIT_NAMES[daysPerWeek], lang);
  const levelText =
    lang === "es"
      ? ["versión suave", "nivel estándar", "versión dura", "versión muy dura"][meta.level + 1]
      : ["easier version", "standard level", "harder version", "hardest version"][meta.level + 1];
  const summary =
    lang === "es"
      ? `${daysPerWeek} días por semana, sesiones de unos ${meta.minutes} minutos, ${levelText}. Cuando llegues al máximo de repeticiones en todas las series, sube el peso o pasa a una variante más difícil.`
      : `${daysPerWeek} days a week, about ${meta.minutes}-minute sessions, ${levelText}. When you hit the top of the rep range on every set, add weight or move to a harder variation.`;

  return { name: `${goalName} · ${splitName}`, summary, days, meta };
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}
