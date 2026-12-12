import type { Goal } from "@/lib/types";
import type { Pattern } from "./exercises";
import type { WarmupFocus } from "./warmup";

/**
 * How each goal trains, based on current research:
 * - Muscle: each muscle ~2×/week, ~10–20 hard sets/week, big lifts then isolation (ACSM 2026; Schoenfeld 2016/2017).
 * - Strength: one heavy main lift per day (3–5 reps, long rest), few helper exercises.
 * - Fat loss: full-body supersets to keep muscle + cardio, 150–250+ min activity/week (ACSM weight-loss guidance).
 * - Calisthenics: skill practice first, then bodyweight progressions (push-up → archer, assisted → weighted pull-up).
 * - General: physical activity guidelines — full-body strength 2–3×/week, ~150 min cardio, mobility and balance.
 */

/** What a slot is for. Decides sets, reps and rest. */
export type Role = "main" | "compound" | "iso" | "core" | "skill" | "intervals" | "cardio" | "mobility" | "balance";

export interface Slot {
  p: Pattern;
  r: Role;
  /** Use the next variation (for the second day of the same kind, or a second exercise for the same muscle). */
  alt?: number;
  /** Superset label: slots with the same label are done back to back. */
  pair?: string;
}

export interface DayTemplate {
  title: [string, string];
  focus: [string, string];
  /** null = no warm-up (cardio and recovery days start slowly instead). */
  warm: WarmupFocus | null;
  slots: Slot[];
  /** Cardio, conditioning and recovery days: not cut down by session length. */
  fixed?: true;
}

export interface Program {
  split: Record<number, [string, string]>;
  days: Record<number, DayTemplate[]>;
}

const c = (p: Pattern, alt?: number): Slot => ({ p, r: "compound", alt });
const i = (p: Pattern, alt?: number): Slot => ({ p, r: "iso", alt });
const main = (p: Pattern): Slot => ({ p, r: "main" });
const core: Slot = { p: "core", r: "core" };
const finisher: Slot = { p: "intervals", r: "intervals" };

const recovery: DayTemplate = {
  title: ["Active recovery", "Recuperación activa"],
  focus: ["Move easy, recover for tomorrow", "Muévete suave, recupera para mañana"],
  warm: null,
  fixed: true,
  slots: [{ p: "mobility", r: "mobility" }],
};

// ── Build muscle ──
const mFullA: DayTemplate = {
  title: ["Full body A", "Cuerpo completo A"],
  focus: ["Legs, chest, back + arms", "Pierna, pecho, espalda + brazos"],
  warm: "full",
  slots: [c("squat"), c("hpush"), c("hpull"), i("ham_iso"), i("shoulders"), i("biceps"), i("triceps"), i("calves")],
};
const mFullB: DayTemplate = {
  title: ["Full body B", "Cuerpo completo B"],
  focus: ["Hips, shoulders, lats + chest", "Cadera, hombros, dorsales + pecho"],
  warm: "full",
  slots: [c("hinge"), c("vpush"), c("vpull"), i("quad_iso"), i("chest_iso"), i("rear_delt"), i("biceps", 1), core],
};
const mFullC: DayTemplate = {
  title: ["Full body C", "Cuerpo completo C"],
  focus: ["Single leg, chest, back + arms", "Una pierna, pecho, espalda + brazos"],
  warm: "full",
  slots: [c("lunge"), c("hpush", 1), c("hpull", 1), i("glutes"), i("shoulders", 1), i("triceps", 1), i("calves"), core],
};
const mUpper: DayTemplate = {
  title: ["Upper", "Torso"],
  focus: ["Chest, back, shoulders, arms", "Pecho, espalda, hombros, brazos"],
  warm: "upper",
  slots: [c("hpush"), c("hpull"), c("vpush"), c("vpull"), i("chest_iso"), i("biceps"), i("triceps"), i("shoulders")],
};
const mLower: DayTemplate = {
  title: ["Lower", "Pierna"],
  focus: ["Quads, hamstrings, glutes, calves", "Cuádriceps, femorales, glúteos, gemelos"],
  warm: "lower",
  slots: [c("squat"), c("hinge"), i("quad_iso"), i("ham_iso"), c("lunge"), i("calves"), core, i("glutes")],
};
const mPush: DayTemplate = {
  title: ["Push", "Empuje"],
  focus: ["Chest, shoulders, triceps", "Pecho, hombros, tríceps"],
  warm: "upper",
  slots: [c("hpush"), c("vpush"), c("hpush", 1), i("chest_iso"), i("shoulders"), i("triceps"), i("triceps", 1), i("shoulders", 1)],
};
const mPull: DayTemplate = {
  title: ["Pull", "Tirón"],
  focus: ["Back, rear shoulders, biceps", "Espalda, hombro posterior, bíceps"],
  warm: "upper",
  slots: [c("vpull"), c("hpull"), c("hpull", 1), i("rear_delt"), i("biceps"), i("biceps", 1), core, c("vpull", 1)],
};
const mLegs: DayTemplate = {
  title: ["Legs", "Pierna"],
  focus: ["Quads, hamstrings, glutes, calves", "Cuádriceps, femorales, glúteos, gemelos"],
  warm: "lower",
  slots: [c("squat"), c("hinge"), i("quad_iso"), i("ham_iso"), c("lunge"), i("glutes"), i("calves"), core],
};

// ── Get stronger ──
const sSquat: DayTemplate = {
  title: ["Squat day", "Día de sentadilla"],
  focus: ["Heavy squat + bench", "Sentadilla pesada + press banca"],
  warm: "full",
  slots: [main("s_squat"), c("s_bench"), i("hpull"), i("ham_iso"), core],
};
const sDead: DayTemplate = {
  title: ["Deadlift day", "Día de peso muerto"],
  focus: ["Heavy deadlift + overhead press", "Peso muerto pesado + press militar"],
  warm: "full",
  slots: [main("s_dead"), c("s_ohp"), i("vpull"), i("lunge"), core],
};
const sBench: DayTemplate = {
  title: ["Bench day", "Día de press banca"],
  focus: ["Heavy bench + lighter squat", "Press banca pesado + sentadilla ligera"],
  warm: "full",
  slots: [main("s_bench"), c("s_squat", 1), i("hpull", 1), i("triceps"), core],
};
const sFull: DayTemplate = {
  title: ["Full body strength", "Fuerza cuerpo completo"],
  focus: ["Squat, bench and deadlift", "Sentadilla, banca y peso muerto"],
  warm: "full",
  slots: [main("s_squat"), c("s_bench"), c("s_dead"), i("hpull"), core],
};
const sUpperHeavy: DayTemplate = {
  title: ["Upper · heavy", "Torso · pesado"],
  focus: ["Heavy bench press", "Press banca pesado"],
  warm: "upper",
  slots: [main("s_bench"), c("hpull"), c("s_ohp"), i("vpull"), i("triceps"), i("biceps")],
};
const sLowerHeavy: DayTemplate = {
  title: ["Lower · heavy", "Pierna · pesado"],
  focus: ["Heavy squat", "Sentadilla pesada"],
  warm: "lower",
  slots: [main("s_squat"), c("hinge"), i("lunge"), i("calves"), core],
};
const sUpperTwo: DayTemplate = {
  title: ["Upper · press", "Torso · press"],
  focus: ["Heavy overhead press", "Press militar pesado"],
  warm: "upper",
  slots: [main("s_ohp"), c("s_bench", 1), c("vpull"), i("hpull", 1), i("rear_delt")],
};
const sLowerTwo: DayTemplate = {
  title: ["Lower · deadlift", "Pierna · peso muerto"],
  focus: ["Heavy deadlift", "Peso muerto pesado"],
  warm: "lower",
  slots: [main("s_dead"), c("s_squat", 1), i("ham_iso"), core],
};
const sAccessory: DayTemplate = {
  title: ["Accessories", "Accesorios"],
  focus: ["Arms, shoulders, core — lighter day", "Brazos, hombros, core: día ligero"],
  warm: "upper",
  slots: [i("hpull"), i("shoulders"), i("rear_delt"), i("biceps"), i("triceps"), i("calves"), core],
};

// ── Lose fat ──
const pair = (p: Pattern, label: string, alt?: number): Slot => ({ p, r: "compound", pair: label, alt });
const fCircuitA: DayTemplate = {
  title: ["Strength circuit A", "Circuito de fuerza A"],
  focus: ["Full body in pairs + intervals", "Cuerpo completo por parejas + intervalos"],
  warm: "full",
  slots: [pair("squat", "A"), pair("hpush", "A"), pair("hinge", "B"), pair("hpull", "B"), pair("lunge", "C"), pair("vpush", "C"), core, finisher],
};
const fCircuitB: DayTemplate = {
  title: ["Strength circuit B", "Circuito de fuerza B"],
  focus: ["Full body in pairs + intervals", "Cuerpo completo por parejas + intervalos"],
  warm: "full",
  slots: [pair("lunge", "A"), pair("hpull", "A"), pair("hinge", "B", 1), pair("hpush", "B", 1), pair("squat", "C", 1), pair("vpull", "C"), core, finisher],
};
const fCircuitC: DayTemplate = {
  title: ["Strength circuit C", "Circuito de fuerza C"],
  focus: ["Full body in pairs + intervals", "Cuerpo completo por parejas + intervalos"],
  warm: "full",
  slots: [pair("squat", "A"), pair("vpush", "A"), pair("hinge", "B"), pair("hpull", "B", 1), pair("lunge", "C", 1), pair("hpush", "C"), core, finisher],
};
const fSteady: DayTemplate = {
  title: ["Cardio", "Cardio"],
  focus: ["Steady pace: you can talk, but not sing", "Ritmo constante: puedes hablar, pero no cantar"],
  warm: null,
  fixed: true,
  slots: [{ p: "cardio", r: "cardio" }, core],
};
const fIntervals: DayTemplate = {
  title: ["Intervals + core", "Intervalos + core"],
  focus: ["Short hard efforts, then core", "Esfuerzos cortos e intensos, luego core"],
  warm: "full",
  fixed: true,
  slots: [{ p: "intervals", r: "intervals" }, { p: "core", r: "core" }, { p: "core", r: "core", alt: 1 }, { p: "balance", r: "balance" }],
};

// ── Calisthenics ──
const skill = (alt?: number): Slot => ({ p: "skill", r: "skill", alt });
const cCore: Slot = { p: "c_core", r: "core" };
const kFullA: DayTemplate = {
  title: ["Full body A", "Cuerpo completo A"],
  focus: ["Skill, pull-ups, push-ups, legs", "Técnica, dominadas, flexiones, pierna"],
  warm: "full",
  slots: [skill(), c("c_vpull"), c("c_push"), c("c_legs"), c("c_hpull"), c("c_dip"), cCore],
};
const kFullB: DayTemplate = {
  title: ["Full body B", "Cuerpo completo B"],
  focus: ["Skill, dips, rows, hamstrings", "Técnica, fondos, remo, femorales"],
  warm: "full",
  slots: [skill(1), c("c_dip"), c("c_hpull"), c("c_vpush"), c("c_hinge"), c("c_vpull"), cCore],
};
const kFullC: DayTemplate = {
  title: ["Full body C", "Cuerpo completo C"],
  focus: ["Skill, harder variations", "Técnica, variantes más duras"],
  warm: "full",
  slots: [skill(2), c("c_vpull", 1), c("c_push", 1), c("c_legs", 1), c("c_vpush"), c("c_hpull", 1), cCore],
};
const kUpper: DayTemplate = {
  title: ["Upper", "Torso"],
  focus: ["Pull-ups, dips, push-ups", "Dominadas, fondos, flexiones"],
  warm: "upper",
  slots: [skill(), c("c_vpull"), c("c_push"), c("c_hpull"), c("c_dip"), c("c_vpush"), cCore],
};
const kLower: DayTemplate = {
  title: ["Legs + core", "Pierna + core"],
  focus: ["Single-leg strength and core", "Fuerza a una pierna y core"],
  warm: "lower",
  slots: [c("c_legs"), c("c_hinge"), c("c_legs", 1), i("calves"), cCore, skill(2), { p: "c_core", r: "core", alt: 1 }],
};
const kPush: DayTemplate = {
  title: ["Push", "Empuje"],
  focus: ["Push-ups, dips, pike push-ups", "Flexiones, fondos, flexiones en pica"],
  warm: "upper",
  slots: [skill(), c("c_push"), c("c_dip"), c("c_vpush"), c("c_push", 1), cCore],
};
const kPull: DayTemplate = {
  title: ["Pull", "Tirón"],
  focus: ["Pull-ups and rows", "Dominadas y remo"],
  warm: "upper",
  slots: [skill(1), c("c_vpull"), c("c_hpull"), c("c_vpull", 1), c("c_hpull", 1), cCore],
};

// ── General fitness ──
const balance: Slot = { p: "balance", r: "balance" };
const cardioShort: Slot = { p: "cardio", r: "cardio", alt: 0 };
const gA: DayTemplate = {
  title: ["Strength A", "Fuerza A"],
  focus: ["Whole body: legs, push, pull", "Todo el cuerpo: pierna, empuje, tirón"],
  warm: "full",
  slots: [c("squat"), c("hpush"), c("hinge"), c("hpull"), c("vpush"), core, balance],
};
const gB: DayTemplate = {
  title: ["Strength B", "Fuerza B"],
  focus: ["Whole body: single leg, pull, push", "Todo el cuerpo: una pierna, tirón, empuje"],
  warm: "full",
  slots: [c("lunge"), c("vpull"), c("hpush", 1), c("hinge"), i("shoulders"), core, balance],
};
const gC: DayTemplate = {
  title: ["Strength C", "Fuerza C"],
  focus: ["Whole body + arms", "Todo el cuerpo + brazos"],
  warm: "full",
  slots: [c("squat", 1), c("hpull", 1), c("vpush"), i("glutes"), i("biceps"), i("triceps"), core],
};
const gCardio: DayTemplate = {
  title: ["Cardio + mobility", "Cardio + movilidad"],
  focus: ["Steady cardio, then stretch and balance", "Cardio constante, luego estirar y equilibrio"],
  warm: null,
  fixed: true,
  slots: [{ p: "cardio", r: "cardio" }, balance, { p: "core", r: "core" }],
};
const withCardio = (d: DayTemplate): DayTemplate => ({ ...d, slots: [...d.slots, cardioShort] });

export const PROGRAMS: Record<Goal, Program> = {
  muscle: {
    split: {
      1: ["Full body", "Cuerpo completo"], 2: ["Full body", "Cuerpo completo"], 3: ["Full body", "Cuerpo completo"],
      4: ["Upper / Lower", "Torso / Pierna"], 5: ["Upper / Lower + Push / Pull / Legs", "Torso / Pierna + Empuje / Tirón / Pierna"],
      6: ["Push / Pull / Legs ×2", "Empuje / Tirón / Pierna ×2"], 7: ["Push / Pull / Legs ×2 + recovery", "Empuje / Tirón / Pierna ×2 + recuperación"],
    },
    days: {
      1: [mFullA], 2: [mFullA, mFullB], 3: [mFullA, mFullB, mFullC],
      4: [mUpper, mLower, mUpper, mLower], 5: [mUpper, mLower, mPush, mPull, mLegs],
      6: [mPush, mPull, mLegs, mPush, mPull, mLegs], 7: [mPush, mPull, mLegs, mPush, mPull, mLegs, recovery],
    },
  },
  strength: {
    split: {
      1: ["Full body strength", "Fuerza cuerpo completo"], 2: ["Squat / Deadlift days", "Días de sentadilla / peso muerto"],
      3: ["One main lift per day", "Un levantamiento principal por día"], 4: ["Heavy upper / lower", "Torso / pierna pesado"],
      5: ["Heavy upper / lower + accessories", "Torso / pierna pesado + accesorios"], 6: ["Heavy upper / lower + 2 accessory days", "Torso / pierna pesado + 2 días de accesorios"],
      7: ["Heavy upper / lower + accessories + recovery", "Torso / pierna pesado + accesorios + recuperación"],
    },
    days: {
      1: [sFull], 2: [sSquat, sDead], 3: [sSquat, sDead, sBench],
      4: [sUpperHeavy, sLowerHeavy, sUpperTwo, sLowerTwo], 5: [sUpperHeavy, sLowerHeavy, sAccessory, sUpperTwo, sLowerTwo],
      6: [sUpperHeavy, sLowerHeavy, sAccessory, sUpperTwo, sLowerTwo, sAccessory],
      7: [sUpperHeavy, sLowerHeavy, sAccessory, sUpperTwo, sLowerTwo, sAccessory, recovery],
    },
  },
  fatloss: {
    split: {
      1: ["Strength circuit", "Circuito de fuerza"], 2: ["Strength circuits", "Circuitos de fuerza"], 3: ["Strength circuits", "Circuitos de fuerza"],
      4: ["Circuits + cardio", "Circuitos + cardio"], 5: ["Circuits + cardio", "Circuitos + cardio"], 6: ["Circuits + cardio", "Circuitos + cardio"],
      7: ["Circuits + cardio + recovery", "Circuitos + cardio + recuperación"],
    },
    days: {
      1: [fCircuitA], 2: [fCircuitA, fCircuitB], 3: [fCircuitA, fCircuitB, fCircuitC],
      4: [fCircuitA, fSteady, fCircuitB, fIntervals], 5: [fCircuitA, fSteady, fCircuitB, fIntervals, fCircuitC],
      6: [fCircuitA, fSteady, fCircuitB, fIntervals, fCircuitC, fSteady],
      7: [fCircuitA, fSteady, fCircuitB, fIntervals, fCircuitC, fSteady, recovery],
    },
  },
  calisthenics: {
    split: {
      1: ["Full body", "Cuerpo completo"], 2: ["Full body", "Cuerpo completo"], 3: ["Full body", "Cuerpo completo"],
      4: ["Upper / Legs", "Torso / Pierna"], 5: ["Push / Pull / Legs + Upper / Legs", "Empuje / Tirón / Pierna + Torso / Pierna"],
      6: ["Push / Pull / Legs ×2", "Empuje / Tirón / Pierna ×2"], 7: ["Push / Pull / Legs ×2 + recovery", "Empuje / Tirón / Pierna ×2 + recuperación"],
    },
    days: {
      1: [kFullA], 2: [kFullA, kFullB], 3: [kFullA, kFullB, kFullC],
      4: [kUpper, kLower, kUpper, kLower], 5: [kPush, kPull, kLower, kUpper, kLower],
      6: [kPush, kPull, kLower, kPush, kPull, kLower], 7: [kPush, kPull, kLower, kPush, kPull, kLower, recovery],
    },
  },
  general: {
    split: {
      1: ["Full body + cardio", "Cuerpo completo + cardio"], 2: ["Full body + cardio", "Cuerpo completo + cardio"],
      3: ["Strength + cardio", "Fuerza + cardio"], 4: ["Strength + cardio", "Fuerza + cardio"], 5: ["Strength + cardio", "Fuerza + cardio"],
      6: ["Strength + cardio", "Fuerza + cardio"], 7: ["Strength + cardio + recovery", "Fuerza + cardio + recuperación"],
    },
    days: {
      1: [withCardio(gA)], 2: [withCardio(gA), withCardio(gB)], 3: [gA, gCardio, gB],
      4: [gA, gCardio, gB, gCardio], 5: [gA, gCardio, gB, gCardio, gC],
      6: [gA, gCardio, gB, gCardio, gC, gCardio], 7: [gA, gCardio, gB, gCardio, gC, gCardio, recovery],
    },
  },
};
