import type { Equipment, Goal, Lang, Profile } from "@/lib/types";
import type { Routine, RoutineDay, RoutineMeta } from "@/lib/routine";
import { LIBRARY, startIndex, type Ex } from "./exercises";
import { PROGRAMS, type DayTemplate, type Role, type Slot } from "./programs";
import { buildWarmup, warmupMinutes } from "./warmup";

const WEEKDAYS: Record<number, number[]> = {
  1: [3],
  2: [1, 4],
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [1, 2, 3, 5, 6],
  6: [1, 2, 3, 4, 5, 6],
  7: [1, 2, 3, 4, 5, 6, 7],
};

const GOAL_NAMES: Record<Goal, [string, string]> = {
  muscle: ["Muscle", "Músculo"],
  calisthenics: ["Calisthenics", "Calistenia"],
  fatloss: ["Fat loss", "Pérdida de grasa"],
  strength: ["Strength", "Fuerza"],
  general: ["Fitness", "Forma física"],
};

interface Rx {
  sets: number;
  reps: string;
  rest: number;
}

/** Sets × reps and rest for each kind of exercise, per goal. */
const SCHEMES: Record<Goal, Partial<Record<Role, Rx>>> = {
  muscle: {
    compound: { sets: 3, reps: "6-10", rest: 120 },
    iso: { sets: 3, reps: "10-15", rest: 60 },
    core: { sets: 3, reps: "10-15", rest: 60 },
  },
  strength: {
    main: { sets: 5, reps: "3-5", rest: 180 },
    compound: { sets: 3, reps: "5-8", rest: 150 },
    iso: { sets: 3, reps: "8-12", rest: 90 },
    core: { sets: 3, reps: "8-12", rest: 60 },
  },
  fatloss: {
    compound: { sets: 3, reps: "10-15", rest: 75 },
    iso: { sets: 3, reps: "12-15", rest: 45 },
    core: { sets: 3, reps: "12-15", rest: 45 },
  },
  calisthenics: {
    skill: { sets: 4, reps: "", rest: 60 },
    compound: { sets: 3, reps: "5-10", rest: 90 },
    iso: { sets: 3, reps: "10-15", rest: 60 },
    core: { sets: 3, reps: "8-12", rest: 60 },
  },
  general: {
    compound: { sets: 3, reps: "8-12", rest: 90 },
    iso: { sets: 2, reps: "10-15", rest: 60 },
    core: { sets: 2, reps: "10-15", rest: 45 },
  },
};
const DEFAULT_RX: Rx = { sets: 3, reps: "10-12", rest: 60 };

/**
 * Some goals start from a different version of the same movement:
 * fat-loss circuits use quick-to-set-up dumbbell and bodyweight moves (good for supersets),
 * general fitness uses machines and seated versions that are easy to learn and safe.
 */
const PREFER: Partial<Record<Goal, string[]>> = {
  fatloss: [
    "Goblet squat", "Dumbbell Romanian deadlift", "Dumbbell walking lunge", "Push-up",
    "One-arm dumbbell row", "Dumbbell shoulder press", "Bent-over dumbbell row",
  ],
  general: [
    "Leg press", "Dumbbell Romanian deadlift", "Reverse lunge", "Dumbbell bench press",
    "Seated cable row", "Seated dumbbell press", "Lat pulldown",
  ],
};

/** Big lifts take longer, supersets save time, isolation is quick. */
const COUNT_ADJUST: Record<Goal, number> = { muscle: 1, strength: -1, fatloss: 1, calisthenics: 1, general: 0 };

function exerciseCount(minutes: number): number {
  if (minutes <= 25) return 4;
  if (minutes <= 38) return 5;
  if (minutes <= 52) return 6;
  if (minutes <= 65) return 7;
  return 8;
}

/** "Harder" moves one step up the list every two levels, so sets rise first. */
const shiftFor = (level: number) => Math.sign(level) * Math.floor((Math.abs(level) + 1) / 2);
const round5 = (n: number) => Math.max(5, Math.round(n / 5) * 5);
const pick = (pair: [string, string], lang: Lang) => (lang === "es" ? pair[1] : pair[0]);
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

interface Built {
  name: string;
  sets: number;
  reps: string;
  rest_seconds: number;
  notes: string;
  pair?: string;
  cardioMin: number;
}

/** Builds a full weekly routine from the profile. Same input → same routine. */
export function generateRoutine(profile: Profile, meta: RoutineMeta, lang: Lang): Routine {
  const goal: Goal = profile.goal ?? "general";
  const equipment: Equipment = profile.equipment ?? "bodyweight";
  const daysPerWeek = clamp(profile.days_per_week ?? 3, 1, 7);
  const program = PROGRAMS[goal];
  const level = meta.level;
  const shift = shiftFor(level);
  const workMinutes = meta.minutes - warmupMinutes(meta.minutes);
  const count = Math.max(3, exerciseCount(workMinutes) + COUNT_ADJUST[goal]);
  const seen = new Map<DayTemplate, number>();

  const rxFor = (role: Role): Rx => {
    const base = SCHEMES[goal][role] ?? DEFAULT_RX;
    // Bodyweight exercises need more reps to be hard enough (except for strength and calisthenics, which use harder variations).
    if (equipment === "bodyweight" && role === "compound" && (goal === "muscle" || goal === "fatloss" || goal === "general"))
      return { ...base, reps: "10-20" };
    return base;
  };

  const buildSlot = (slot: Slot, repeat: number, used: Set<string>, fixedDay: boolean): Built | null => {
    const list = LIBRARY[slot.p][equipment];
    if (!list.length) return null;
    const preferred = slot.r === "compound" ? list.findIndex((e) => PREFER[goal]?.includes(e.en)) : -1;
    const start = preferred >= 0 ? preferred : startIndex(list);
    // The main lift stays the main lift; harder/easier only changes its sets.
    const move = slot.r === "main" || slot.r === "cardio" || slot.r === "mobility" ? 0 : shift;
    // Variety steps never stack: at most one step past the standard version (skills never move for repeats).
    const variety = slot.r === "skill" ? (slot.alt ?? 0) : Math.min(1, (slot.alt ?? 0) + (repeat > 0 ? 1 : 0));
    let index = clamp(start + move + variety, 0, list.length - 1);
    if (used.has(list[index].en)) {
      // Same exercise already today: try the nearest other variation.
      const order = list.map((_, k) => k).sort((a, b) => Math.abs(a - index) - Math.abs(b - index));
      const free = order.find((k) => !used.has(list[k].en));
      if (free === undefined) return null;
      index = free;
    }
    const ex: Ex = list[index];
    used.add(ex.en);

    const notes: string[] = [];
    if (ex.note) notes.push(pick(ex.note, lang));

    if (slot.r === "cardio") {
      const min = fixedDay ? clamp(round5(meta.minutes - 10), 20, 60) : 15;
      return { name: pick([ex.en, ex.es], lang), sets: 1, reps: `${min} min`, rest_seconds: 0, notes: notes.join(" · "), cardioMin: min };
    }
    if (slot.r === "mobility") {
      return { name: pick([ex.en, ex.es], lang), sets: 1, reps: ex.hold ?? "20 min", rest_seconds: 0, notes: "", cardioMin: 0 };
    }
    if (slot.r === "intervals") {
      const rounds = clamp((fixedDay ? 12 : 8) + level * 2, 4, 20);
      notes.push(lang === "es" ? `${rounds} rondas` : `${rounds} rounds`);
      return { name: pick([ex.en, ex.es], lang), sets: rounds, reps: ex.hold ?? "30s", rest_seconds: 0, notes: notes.join(" · "), cardioMin: rounds };
    }
    if (slot.r === "balance") {
      return { name: pick([ex.en, ex.es], lang), sets: 2, reps: ex.hold ?? (lang === "es" ? "8 por pierna" : "8 each leg"), rest_seconds: 30, notes: notes.join(" · "), cardioMin: 0 };
    }

    const rx = rxFor(slot.r);
    // With only 2-3 days, big lifts get an extra set so each muscle still gets ~10 sets a week.
    const extra = goal === "muscle" && daysPerWeek <= 3 && slot.r === "compound" ? 1 : 0;
    const sets = clamp(rx.sets + extra + level, 2, 6);
    if (slot.r === "main")
      notes.push(lang === "es" ? "Principal: 2-3 series ligeras antes" : "Main lift: 2-3 lighter warm-up sets first");
    if (index > 0) notes.push(`${lang === "es" ? "Más fácil" : "Easier"}: ${pick([list[index - 1].en, list[index - 1].es], lang)}`);
    if (index < list.length - 1 && slot.r !== "main")
      notes.push(`${lang === "es" ? "Más difícil" : "Harder"}: ${pick([list[index + 1].en, list[index + 1].es], lang)}`);
    return {
      name: pick([ex.en, ex.es], lang),
      sets,
      reps: ex.hold ?? rx.reps,
      rest_seconds: ex.hold && slot.r !== "skill" ? 45 : rx.rest,
      notes: notes.join(" · "),
      pair: slot.pair,
      cardioMin: 0,
    };
  };

  let weeklyCardio = 0;
  const days: RoutineDay[] = program.days[daysPerWeek].map((tpl, dayIndex) => {
    const repeat = seen.get(tpl) ?? 0;
    seen.set(tpl, repeat + 1);

    // Cardio/interval finishers are always kept; the rest is cut to fit the session.
    let slots = tpl.slots;
    if (!tpl.fixed) {
      const tail = slots.filter((s) => s.r === "intervals" || s.r === "cardio");
      let body = slots.filter((s) => !tail.includes(s)).slice(0, Math.max(3, count - tail.length));
      // Never leave half a superset.
      const last = body[body.length - 1];
      if (last?.pair && body.filter((s) => s.pair === last.pair).length < 2) body = body.slice(0, -1);
      slots = [...body, ...tail];
    }

    const used = new Set<string>();
    const built = slots
      .map((s) => buildSlot(s, tpl.fixed ? 0 : repeat, used, !!tpl.fixed))
      .filter((b): b is Built => b !== null);

    // Superset labels (A1, A2…) only for complete pairs.
    const exercises = built.map((b) => {
      weeklyCardio += b.cardioMin;
      const group = b.pair ? built.filter((o) => o.pair === b.pair) : [];
      const { pair: _pair, cardioMin: _c, ...row } = b;
      if (group.length !== 2) return row;
      const first = group[0] === b;
      const partner = first ? group[1] : group[0];
      const label = `${b.pair}${first ? 1 : 2}`;
      const pairNote =
        lang === "es"
          ? first
            ? `${label} · sin descanso, pasa a ${partner.name}`
            : `${label} · descansa después de la pareja`
          : first
            ? `${label} · no rest, go straight to ${partner.name}`
            : `${label} · rest after the pair`;
      return { ...row, rest_seconds: first ? 0 : row.rest_seconds, notes: [pairNote, row.notes].filter(Boolean).join(" · ") };
    });

    const suffix = repeat > 0 && !tpl.fixed && !/ [ABC]$/.test(tpl.title[0]) ? " B" : "";
    const warm = tpl.warm ? buildWarmup(tpl.warm, equipment, meta.minutes, lang) : null;
    return {
      weekday: WEEKDAYS[daysPerWeek][dayIndex],
      title: pick(tpl.title, lang) + suffix,
      focus: pick(tpl.focus, lang),
      exercises,
      ...(warm ? { warmup: warm.items, warmup_minutes: warm.minutes } : {}),
    };
  });

  return {
    name: `${pick(GOAL_NAMES[goal], lang)} · ${pick(program.split[daysPerWeek], lang)}`,
    summary: summaryFor(goal, equipment, daysPerWeek, meta, weeklyCardio, lang),
    days,
    meta,
  };
}

const LEVELS: Record<Lang, string[]> = {
  en: ["much easier version", "easier version", "standard level", "harder version", "much harder version", "hardest version"],
  es: ["versión mucho más suave", "versión suave", "nivel estándar", "versión dura", "versión muy dura", "versión máxima"],
};

function summaryFor(goal: Goal, equipment: Equipment, days: number, meta: RoutineMeta, cardio: number, lang: Lang): string {
  const levelText = LEVELS[lang][clamp(meta.level + 2, 0, 5)];
  const intro =
    lang === "es"
      ? `${days} días por semana, sesiones de unos ${meta.minutes} minutos, ${levelText}.`
      : `${days} days a week, about ${meta.minutes}-minute sessions, ${levelText}.`;
  const es = lang === "es";
  const text: Record<Goal, string> = {
    muscle: es
      ? "Cada músculo se entrena unas dos veces por semana. Termina cada serie a 1-2 repeticiones del fallo. Cuando llegues al máximo de repeticiones en todas las series, sube un poco el peso."
      : "Every muscle is trained about twice a week. End each set 1-2 reps before failure. When you hit the top of the rep range on every set, add a little weight.",
    strength: es
      ? "El primer ejercicio de cada día es el principal: haz 2-3 series ligeras, luego las pesadas con descanso completo. Cuando completes todas las repeticiones, sube 2,5 kg la próxima vez."
      : "The first lift each day is the main one: do 2-3 lighter sets, then the heavy sets with full rest. When you get every rep, add 2.5 kg next time.",
    fatloss: es
      ? `Los ejercicios con la misma letra (A1, A2) van seguidos, luego descansas. Unos ${cardio} min de cardio por semana aquí: suma paseos hasta 8.000-10.000 pasos al día. La comida es lo que más cuenta: mira la guía de comida del entrenador.`
      : `Exercises with the same letter (A1, A2) are done back to back, then rest. About ${cardio} min of cardio a week here — add walks to reach 8,000-10,000 steps a day. Food matters most: see the coach's food guide.`,
    calisthenics: es
      ? `Empieza por la técnica mientras estás fresco. Cuando hagas el máximo de repeticiones con buena forma, pasa a la variante más difícil${equipment === "gym" ? " o añade peso con un cinturón o chaleco" : ""}.`
      : `Start with the skill while you're fresh. When you reach the top of the rep range with clean form, move to the harder variation${equipment === "gym" ? " or add weight with a belt or vest" : ""}.`,
    general: es
      ? `Unos ${cardio} min de cardio por semana (la recomendación es 150; los paseos cuentan). Los días de fuerza trabajan todos los grupos musculares y el equilibrio te mantiene estable.`
      : `About ${cardio} min of cardio a week (the guideline is 150; walks count). Strength days work every major muscle, and balance work keeps you steady.`,
  };
  return `${intro} ${text[goal]}`;
}
