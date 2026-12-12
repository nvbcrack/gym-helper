import type { Equipment } from "@/lib/types";

/** One exercise, named in both languages. `hold` = timed exercise (its value replaces reps). */
export interface Ex {
  en: string;
  es: string;
  hold?: string;
  note?: [en: string, es: string];
  /** Where everyone starts. "Make it harder/easier" moves up or down the list from here. */
  start?: true;
}

export type Pattern =
  // big movements
  | "squat" | "hinge" | "lunge" | "hpush" | "vpush" | "hpull" | "vpull"
  // strength goal: the four main lifts
  | "s_squat" | "s_bench" | "s_dead" | "s_ohp"
  // isolation (muscle building)
  | "chest_iso" | "quad_iso" | "ham_iso" | "glutes" | "shoulders" | "rear_delt" | "biceps" | "triceps" | "calves"
  // calisthenics progressions
  | "skill" | "c_vpull" | "c_hpull" | "c_push" | "c_dip" | "c_vpush" | "c_legs" | "c_hinge" | "c_core"
  // everything else
  | "core" | "balance" | "intervals" | "cardio" | "mobility";

const BAR: [string, string] = ["Needs a pull-up bar", "Necesitas una barra de dominadas"];
const BARS: [string, string] = ["Needs dip bars or two sturdy chairs", "Necesitas paralelas o dos sillas firmes"];
const S = (ex: Ex): Ex => ({ ...ex, start: true });
const same = (list: Ex[]): Record<Equipment, Ex[]> => ({ gym: list, home: list, bodyweight: list });

/** For each movement and equipment: variations from easiest to hardest. */
export const LIBRARY: Record<Pattern, Record<Equipment, Ex[]>> = {
  // ── Big movements ──
  squat: {
    gym: [
      { en: "Goblet squat", es: "Sentadilla goblet" },
      { en: "Leg press", es: "Prensa de piernas" },
      S({ en: "Back squat", es: "Sentadilla trasera" }),
      { en: "Pause back squat", es: "Sentadilla trasera con pausa" },
      { en: "Front squat", es: "Sentadilla frontal" },
    ],
    home: [
      { en: "Chair squat", es: "Sentadilla a la silla" },
      S({ en: "Goblet squat", es: "Sentadilla goblet" }),
      { en: "Dumbbell squat", es: "Sentadilla con mancuernas" },
      { en: "Bulgarian split squat", es: "Sentadilla búlgara" },
    ],
    bodyweight: [
      { en: "Chair squat", es: "Sentadilla a la silla" },
      S({ en: "Bodyweight squat", es: "Sentadilla" }),
      { en: "Jump squat", es: "Sentadilla con salto" },
      { en: "Bulgarian split squat", es: "Sentadilla búlgara" },
      { en: "Assisted pistol squat", es: "Sentadilla pistol asistida" },
    ],
  },
  hinge: {
    gym: [
      { en: "Glute bridge", es: "Puente de glúteos" },
      { en: "Dumbbell Romanian deadlift", es: "Peso muerto rumano con mancuernas" },
      S({ en: "Romanian deadlift", es: "Peso muerto rumano" }),
      { en: "Deadlift", es: "Peso muerto" },
    ],
    home: [
      { en: "Glute bridge", es: "Puente de glúteos" },
      S({ en: "Dumbbell Romanian deadlift", es: "Peso muerto rumano con mancuernas" }),
      { en: "Dumbbell hip thrust", es: "Hip thrust con mancuerna" },
      { en: "Single-leg Romanian deadlift", es: "Peso muerto rumano a una pierna" },
    ],
    bodyweight: [
      { en: "Glute bridge", es: "Puente de glúteos" },
      S({ en: "Single-leg glute bridge", es: "Puente de glúteos a una pierna" }),
      { en: "Single-leg Romanian deadlift", es: "Peso muerto rumano a una pierna" },
      { en: "Nordic curl negatives", es: "Curl nórdico excéntrico" },
    ],
  },
  lunge: {
    gym: [
      { en: "Reverse lunge", es: "Zancada atrás" },
      { en: "Dumbbell reverse lunge", es: "Zancada atrás con mancuernas" },
      S({ en: "Dumbbell walking lunge", es: "Zancadas caminando con mancuernas" }),
      { en: "Bulgarian split squat", es: "Sentadilla búlgara" },
    ],
    home: [
      { en: "Reverse lunge", es: "Zancada atrás" },
      S({ en: "Dumbbell reverse lunge", es: "Zancada atrás con mancuernas" }),
      { en: "Dumbbell step-up", es: "Subida al cajón con mancuernas" },
      { en: "Bulgarian split squat", es: "Sentadilla búlgara" },
    ],
    bodyweight: [
      S({ en: "Reverse lunge", es: "Zancada atrás" }),
      { en: "Step-up", es: "Subida al cajón" },
      { en: "Walking lunge", es: "Zancadas caminando" },
      { en: "Bulgarian split squat", es: "Sentadilla búlgara" },
      { en: "Jumping lunge", es: "Zancada con salto" },
    ],
  },
  hpush: {
    gym: [
      { en: "Push-up", es: "Flexiones" },
      { en: "Dumbbell bench press", es: "Press banca con mancuernas" },
      S({ en: "Bench press", es: "Press banca" }),
      { en: "Incline bench press", es: "Press banca inclinado" },
      { en: "Paused bench press", es: "Press banca con pausa" },
    ],
    home: [
      { en: "Knee push-up", es: "Flexiones de rodillas" },
      { en: "Push-up", es: "Flexiones" },
      S({ en: "Dumbbell floor press", es: "Press en suelo con mancuernas" }),
      { en: "Deficit push-up", es: "Flexiones en déficit" },
    ],
    bodyweight: [
      { en: "Wall push-up", es: "Flexiones en la pared" },
      { en: "Knee push-up", es: "Flexiones de rodillas" },
      { en: "Incline push-up", es: "Flexiones inclinadas" },
      S({ en: "Push-up", es: "Flexiones" }),
      { en: "Diamond push-up", es: "Flexiones diamante" },
      { en: "Archer push-up", es: "Flexiones arquero" },
    ],
  },
  vpush: {
    gym: [
      { en: "Seated dumbbell press", es: "Press de hombro sentado con mancuernas" },
      S({ en: "Dumbbell shoulder press", es: "Press de hombro con mancuernas" }),
      { en: "Overhead press", es: "Press militar" },
      { en: "Push press", es: "Push press" },
    ],
    home: [
      { en: "Seated dumbbell press", es: "Press de hombro sentado con mancuernas" },
      S({ en: "Dumbbell shoulder press", es: "Press de hombro con mancuernas" }),
      { en: "Arnold press", es: "Press Arnold" },
    ],
    bodyweight: [
      { en: "Wall slide", es: "Deslizamientos en la pared" },
      S({ en: "Incline pike push-up", es: "Flexiones en pica inclinadas" }),
      { en: "Pike push-up", es: "Flexiones en pica" },
      { en: "Elevated pike push-up", es: "Flexiones en pica elevadas" },
    ],
  },
  hpull: {
    gym: [
      S({ en: "Seated cable row", es: "Remo en polea baja" }),
      { en: "One-arm dumbbell row", es: "Remo a una mano con mancuerna" },
      { en: "Chest-supported row", es: "Remo con apoyo en pecho" },
      { en: "Barbell row", es: "Remo con barra" },
    ],
    home: [
      S({ en: "One-arm dumbbell row", es: "Remo a una mano con mancuerna" }),
      { en: "Bent-over dumbbell row", es: "Remo inclinado con mancuernas" },
      { en: "Renegade row", es: "Remo renegado" },
    ],
    bodyweight: [
      { en: "Doorway row", es: "Remo en el marco de la puerta" },
      S({ en: "Table row", es: "Remo bajo la mesa" }),
      { en: "Inverted row", es: "Remo invertido", note: BAR },
    ],
  },
  vpull: {
    gym: [
      S({ en: "Lat pulldown", es: "Jalón al pecho" }),
      { en: "Assisted pull-up", es: "Dominadas asistidas" },
      { en: "Pull-up", es: "Dominadas" },
      { en: "Weighted pull-up", es: "Dominadas lastradas" },
    ],
    home: [
      { en: "Superman", es: "Superman" },
      S({ en: "Dumbbell pullover", es: "Pullover con mancuerna" }),
      { en: "Pull-up negatives", es: "Dominadas excéntricas", note: BAR },
    ],
    bodyweight: [
      S({ en: "Superman pulls", es: "Superman con tirón" }),
      { en: "Pull-up negatives", es: "Dominadas excéntricas", note: BAR },
      { en: "Pull-up", es: "Dominadas", note: BAR },
    ],
  },

  // ── Strength goal: the main lifts (heaviest version you can do with your equipment) ──
  s_squat: {
    gym: [
      { en: "Goblet squat", es: "Sentadilla goblet" },
      S({ en: "Back squat", es: "Sentadilla trasera" }),
      { en: "Pause back squat", es: "Sentadilla trasera con pausa" },
      { en: "Front squat", es: "Sentadilla frontal" },
    ],
    home: [
      { en: "Goblet squat", es: "Sentadilla goblet" },
      S({ en: "Dumbbell squat", es: "Sentadilla con mancuernas" }),
      { en: "Bulgarian split squat", es: "Sentadilla búlgara" },
    ],
    bodyweight: [
      { en: "Reverse lunge", es: "Zancada atrás" },
      S({ en: "Bulgarian split squat", es: "Sentadilla búlgara" }),
      { en: "Assisted pistol squat", es: "Sentadilla pistol asistida" },
      { en: "Pistol squat", es: "Sentadilla pistol" },
    ],
  },
  s_bench: {
    gym: [
      { en: "Dumbbell bench press", es: "Press banca con mancuernas" },
      S({ en: "Bench press", es: "Press banca" }),
      { en: "Paused bench press", es: "Press banca con pausa" },
    ],
    home: [
      { en: "Push-up", es: "Flexiones" },
      S({ en: "Dumbbell floor press", es: "Press en suelo con mancuernas" }),
      { en: "Deficit push-up", es: "Flexiones en déficit" },
    ],
    bodyweight: [
      { en: "Push-up", es: "Flexiones" },
      S({ en: "Feet-elevated push-up", es: "Flexiones con pies elevados" }),
      { en: "Archer push-up", es: "Flexiones arquero" },
      { en: "Pseudo planche push-up", es: "Flexiones pseudo plancha" },
    ],
  },
  s_dead: {
    gym: [
      { en: "Romanian deadlift", es: "Peso muerto rumano" },
      S({ en: "Deadlift", es: "Peso muerto" }),
      { en: "Deficit deadlift", es: "Peso muerto en déficit" },
    ],
    home: [
      S({ en: "Dumbbell Romanian deadlift", es: "Peso muerto rumano con mancuernas" }),
      { en: "Single-leg Romanian deadlift", es: "Peso muerto rumano a una pierna" },
    ],
    bodyweight: [
      { en: "Single-leg glute bridge", es: "Puente de glúteos a una pierna" },
      S({ en: "Nordic curl negatives", es: "Curl nórdico excéntrico" }),
      { en: "Nordic curl", es: "Curl nórdico" },
    ],
  },
  s_ohp: {
    gym: [
      { en: "Dumbbell shoulder press", es: "Press de hombro con mancuernas" },
      S({ en: "Overhead press", es: "Press militar" }),
      { en: "Push press", es: "Push press" },
    ],
    home: [
      S({ en: "Dumbbell shoulder press", es: "Press de hombro con mancuernas" }),
      { en: "Arnold press", es: "Press Arnold" },
    ],
    bodyweight: [
      { en: "Incline pike push-up", es: "Flexiones en pica inclinadas" },
      S({ en: "Pike push-up", es: "Flexiones en pica" }),
      { en: "Elevated pike push-up", es: "Flexiones en pica elevadas" },
      { en: "Wall handstand push-up negatives", es: "Flexiones en pino excéntricas (pared)" },
    ],
  },

  // ── Isolation: one muscle at a time ──
  chest_iso: {
    gym: [
      S({ en: "Pec deck", es: "Contractor de pecho (pec deck)" }),
      { en: "Cable fly", es: "Aperturas en polea" },
      { en: "Dumbbell fly", es: "Aperturas con mancuernas" },
    ],
    home: [S({ en: "Dumbbell fly", es: "Aperturas con mancuernas" })],
    bodyweight: [S({ en: "Wide push-up", es: "Flexiones abiertas" })],
  },
  quad_iso: {
    gym: [S({ en: "Leg extension", es: "Extensión de cuádriceps" })],
    home: [S({ en: "Wall sit", es: "Sentadilla isométrica en pared", hold: "30-45s" })],
    bodyweight: [S({ en: "Wall sit", es: "Sentadilla isométrica en pared", hold: "30-45s" })],
  },
  ham_iso: {
    gym: [
      S({ en: "Lying leg curl", es: "Curl femoral tumbado" }),
      { en: "Seated leg curl", es: "Curl femoral sentado" },
    ],
    home: [S({ en: "Single-leg Romanian deadlift", es: "Peso muerto rumano a una pierna" })],
    bodyweight: [
      S({ en: "Single-leg glute bridge", es: "Puente de glúteos a una pierna" }),
      { en: "Nordic curl negatives", es: "Curl nórdico excéntrico" },
    ],
  },
  glutes: {
    gym: [
      { en: "Dumbbell hip thrust", es: "Hip thrust con mancuerna" },
      S({ en: "Barbell hip thrust", es: "Hip thrust con barra" }),
    ],
    home: [S({ en: "Dumbbell hip thrust", es: "Hip thrust con mancuerna" })],
    bodyweight: [
      { en: "Glute bridge", es: "Puente de glúteos" },
      S({ en: "Single-leg hip thrust", es: "Hip thrust a una pierna" }),
    ],
  },
  shoulders: {
    gym: [
      S({ en: "Lateral raise", es: "Elevaciones laterales" }),
      { en: "Cable lateral raise", es: "Elevación lateral en polea" },
    ],
    home: [S({ en: "Lateral raise", es: "Elevaciones laterales" })],
    bodyweight: [S({ en: "Prone Y-T-W raises", es: "Elevaciones Y-T-W boca abajo" })],
  },
  rear_delt: {
    gym: [
      S({ en: "Face pull", es: "Face pull" }),
      { en: "Reverse pec deck", es: "Pájaros en máquina" },
    ],
    home: [S({ en: "Rear delt fly", es: "Pájaros" })],
    bodyweight: [S({ en: "Prone Y-T-W raises", es: "Elevaciones Y-T-W boca abajo" })],
  },
  biceps: {
    gym: [
      S({ en: "Dumbbell curl", es: "Curl con mancuernas" }),
      { en: "Hammer curl", es: "Curl martillo" },
      { en: "Incline dumbbell curl", es: "Curl inclinado con mancuernas" },
      { en: "Barbell curl", es: "Curl con barra" },
    ],
    home: [
      S({ en: "Dumbbell curl", es: "Curl con mancuernas" }),
      { en: "Hammer curl", es: "Curl martillo" },
    ],
    bodyweight: [
      S({ en: "Towel curl (isometric)", es: "Curl con toalla (isométrico)", hold: "20-30s" }),
      { en: "Chin-up negatives", es: "Dominadas supinas excéntricas", note: BAR },
    ],
  },
  triceps: {
    gym: [
      S({ en: "Cable pushdown", es: "Extensión de tríceps en polea" }),
      { en: "Overhead cable extension", es: "Extensión de tríceps en polea sobre la cabeza" },
      { en: "Overhead dumbbell extension", es: "Extensión de tríceps sobre la cabeza" },
    ],
    home: [
      S({ en: "Overhead dumbbell extension", es: "Extensión de tríceps sobre la cabeza" }),
      { en: "Bench dips", es: "Fondos en banco" },
    ],
    bodyweight: [
      { en: "Knee close-grip push-up", es: "Flexiones estrechas de rodillas" },
      S({ en: "Bench dips", es: "Fondos en banco" }),
      { en: "Close-grip push-up", es: "Flexiones agarre estrecho" },
    ],
  },
  calves: {
    gym: [
      S({ en: "Standing calf raise", es: "Elevación de talones de pie" }),
      { en: "Single-leg calf raise", es: "Elevación de talones a una pierna" },
    ],
    home: [
      S({ en: "Dumbbell calf raise", es: "Elevación de talones con mancuerna" }),
      { en: "Single-leg calf raise", es: "Elevación de talones a una pierna" },
    ],
    bodyweight: [
      S({ en: "Calf raise", es: "Elevación de talones" }),
      { en: "Single-leg calf raise", es: "Elevación de talones a una pierna" },
    ],
  },

  // ── Calisthenics: bodyweight progressions (at a gym: bars, dip station, then added weight) ──
  skill: {
    gym: [
      S({ en: "Dead hang", es: "Colgarse de la barra", hold: "20-40s" }),
      { en: "Support hold", es: "Soporte en paralelas", hold: "20-30s" },
      { en: "Hollow body hold", es: "Hollow hold", hold: "20-30s" },
      { en: "Crow pose", es: "Postura del cuervo", hold: "10-20s" },
      { en: "Wall handstand hold", es: "Pino contra la pared", hold: "20-40s" },
      { en: "Tuck front lever", es: "Front lever agrupado", hold: "10-15s" },
    ],
    home: [
      S({ en: "Hollow body hold", es: "Hollow hold", hold: "20-30s" }),
      { en: "Support hold", es: "Soporte en paralelas", hold: "20-30s", note: BARS },
      { en: "Crow pose", es: "Postura del cuervo", hold: "10-20s" },
      { en: "Wall handstand hold", es: "Pino contra la pared", hold: "20-40s" },
    ],
    bodyweight: [
      S({ en: "Hollow body hold", es: "Hollow hold", hold: "20-30s" }),
      { en: "Support hold", es: "Soporte en paralelas", hold: "20-30s", note: BARS },
      { en: "Crow pose", es: "Postura del cuervo", hold: "10-20s" },
      { en: "Wall handstand hold", es: "Pino contra la pared", hold: "20-40s" },
    ],
  },
  c_vpull: {
    gym: [
      { en: "Scapular pull-ups", es: "Dominadas escapulares" },
      S({ en: "Assisted pull-up", es: "Dominadas asistidas" }),
      { en: "Pull-up negatives", es: "Dominadas excéntricas" },
      { en: "Pull-up", es: "Dominadas" },
      { en: "Weighted pull-up", es: "Dominadas lastradas" },
      { en: "Archer pull-up", es: "Dominadas arquero" },
    ],
    home: [
      S({ en: "Superman pulls", es: "Superman con tirón" }),
      { en: "Pull-up negatives", es: "Dominadas excéntricas", note: BAR },
      { en: "Pull-up", es: "Dominadas", note: BAR },
    ],
    bodyweight: [
      S({ en: "Superman pulls", es: "Superman con tirón" }),
      { en: "Pull-up negatives", es: "Dominadas excéntricas", note: BAR },
      { en: "Pull-up", es: "Dominadas", note: BAR },
    ],
  },
  c_hpull: {
    gym: [
      S({ en: "Inverted row", es: "Remo invertido" }),
      { en: "Feet-elevated inverted row", es: "Remo invertido con pies elevados" },
      { en: "Archer row", es: "Remo arquero" },
    ],
    home: [
      { en: "Doorway row", es: "Remo en el marco de la puerta" },
      S({ en: "Table row", es: "Remo bajo la mesa" }),
      { en: "Inverted row", es: "Remo invertido", note: BAR },
    ],
    bodyweight: [
      { en: "Doorway row", es: "Remo en el marco de la puerta" },
      S({ en: "Table row", es: "Remo bajo la mesa" }),
      { en: "Inverted row", es: "Remo invertido", note: BAR },
    ],
  },
  c_push: same([
    { en: "Incline push-up", es: "Flexiones inclinadas" },
    S({ en: "Push-up", es: "Flexiones" }),
    { en: "Diamond push-up", es: "Flexiones diamante" },
    { en: "Archer push-up", es: "Flexiones arquero" },
    { en: "Pseudo planche push-up", es: "Flexiones pseudo plancha" },
  ]),
  c_dip: {
    gym: [
      { en: "Bench dips", es: "Fondos en banco" },
      S({ en: "Assisted dip", es: "Fondos asistidos" }),
      { en: "Dips", es: "Fondos" },
      { en: "Weighted dips", es: "Fondos lastrados" },
    ],
    home: [
      S({ en: "Bench dips", es: "Fondos en banco" }),
      { en: "Parallel bar dips", es: "Fondos en paralelas", note: BARS },
    ],
    bodyweight: [
      S({ en: "Bench dips", es: "Fondos en banco" }),
      { en: "Parallel bar dips", es: "Fondos en paralelas", note: BARS },
    ],
  },
  c_vpush: same([
    S({ en: "Incline pike push-up", es: "Flexiones en pica inclinadas" }),
    { en: "Pike push-up", es: "Flexiones en pica" },
    { en: "Elevated pike push-up", es: "Flexiones en pica elevadas" },
    { en: "Wall handstand push-up negatives", es: "Flexiones en pino excéntricas (pared)" },
    { en: "Wall handstand push-up", es: "Flexiones en pino contra la pared" },
  ]),
  c_legs: same([
    { en: "Bodyweight squat", es: "Sentadilla" },
    S({ en: "Reverse lunge", es: "Zancada atrás" }),
    { en: "Bulgarian split squat", es: "Sentadilla búlgara" },
    { en: "Assisted pistol squat", es: "Sentadilla pistol asistida" },
    { en: "Pistol squat", es: "Sentadilla pistol" },
  ]),
  c_hinge: same([
    { en: "Glute bridge", es: "Puente de glúteos" },
    S({ en: "Single-leg glute bridge", es: "Puente de glúteos a una pierna" }),
    { en: "Nordic curl negatives", es: "Curl nórdico excéntrico" },
    { en: "Nordic curl", es: "Curl nórdico" },
  ]),
  c_core: {
    gym: [
      { en: "Lying leg raise", es: "Elevación de piernas tumbado" },
      S({ en: "Hanging knee raise", es: "Elevación de rodillas colgado" }),
      { en: "Hanging leg raise", es: "Elevación de piernas colgado" },
      { en: "L-sit", es: "L-sit", hold: "10-20s" },
    ],
    home: [
      S({ en: "Lying leg raise", es: "Elevación de piernas tumbado" }),
      { en: "Hollow body hold", es: "Hollow hold", hold: "20-30s" },
      { en: "L-sit", es: "L-sit", hold: "10-20s" },
    ],
    bodyweight: [
      S({ en: "Lying leg raise", es: "Elevación de piernas tumbado" }),
      { en: "Hollow body hold", es: "Hollow hold", hold: "20-30s" },
      { en: "L-sit", es: "L-sit", hold: "10-20s" },
    ],
  },

  // ── Core, balance, cardio ──
  core: {
    gym: [
      { en: "Crunch", es: "Abdominales (crunch)" },
      { en: "Plank", es: "Plancha", hold: "30-45s" },
      S({ en: "Cable crunch", es: "Crunch en polea" }),
      { en: "Hanging knee raise", es: "Elevación de rodillas colgado" },
      { en: "Ab wheel rollout", es: "Rueda abdominal" },
    ],
    home: [
      { en: "Crunch", es: "Abdominales (crunch)" },
      S({ en: "Plank", es: "Plancha", hold: "30-45s" }),
      { en: "Lying leg raise", es: "Elevación de piernas tumbado" },
      { en: "Side plank", es: "Plancha lateral", hold: "30s" },
    ],
    bodyweight: [
      { en: "Knee plank", es: "Plancha de rodillas", hold: "20-30s" },
      S({ en: "Plank", es: "Plancha", hold: "30-45s" }),
      { en: "Lying leg raise", es: "Elevación de piernas tumbado" },
      { en: "Side plank", es: "Plancha lateral", hold: "30s" },
    ],
  },
  balance: same([
    S({ en: "Single-leg stand", es: "Equilibrio a una pierna", hold: "30s each leg" }),
    { en: "Single-leg Romanian deadlift", es: "Peso muerto rumano a una pierna" },
  ]),
  intervals: {
    gym: [
      S({ en: "Bike intervals", es: "Intervalos en bici", hold: "30s hard / 30s easy" }),
      { en: "Rowing intervals", es: "Intervalos en remo", hold: "40s hard / 20s easy" },
    ],
    home: [
      { en: "Jumping jacks", es: "Jumping jacks", hold: "30s on / 30s off" },
      S({ en: "Mountain climbers", es: "Escaladores", hold: "30s on / 30s off" }),
      { en: "Dumbbell thrusters", es: "Thrusters con mancuernas", hold: "30s on / 30s off" },
      { en: "Burpees", es: "Burpees", hold: "40s on / 20s off" },
    ],
    bodyweight: [
      { en: "Jumping jacks", es: "Jumping jacks", hold: "30s on / 30s off" },
      S({ en: "Mountain climbers", es: "Escaladores", hold: "30s on / 30s off" }),
      { en: "Burpees", es: "Burpees", hold: "40s on / 20s off" },
    ],
  },
  /** Steady cardio: you can talk, but not sing. Duration is set by the generator. */
  cardio: {
    gym: [
      S({ en: "Incline treadmill walk", es: "Caminar en cinta inclinada" }),
      { en: "Bike, steady pace", es: "Bici a ritmo constante" },
    ],
    home: [S({ en: "Brisk walk", es: "Caminata rápida" }), { en: "Easy jog", es: "Trote suave" }],
    bodyweight: [S({ en: "Brisk walk", es: "Caminata rápida" }), { en: "Easy jog", es: "Trote suave" }],
  },
  mobility: same([S({ en: "Mobility flow + easy walk", es: "Movilidad + paseo suave", hold: "20-30 min" })]),
};

/** Index of the standard version in a list. */
export function startIndex(list: Ex[]): number {
  const i = list.findIndex((e) => e.start);
  return i < 0 ? 0 : i;
}
