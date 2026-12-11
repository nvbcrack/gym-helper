import type { Equipment } from "@/lib/types";

/** One exercise, named in both languages. `hold` = timed exercise (its value replaces reps). */
export interface Ex {
  en: string;
  es: string;
  hold?: string;
  note?: [en: string, es: string];
  /** Only given to advanced users (e.g. handstands). */
  advanced?: true;
}

export type Pattern =
  | "squat" | "hinge" | "lunge"
  | "hpush" | "vpush" | "hpull" | "vpull"
  | "core" | "biceps" | "triceps" | "shoulders" | "calves"
  | "conditioning" | "skill" | "mobility";

export const COMPOUND: Pattern[] = ["squat", "hinge", "lunge", "hpush", "vpush", "hpull", "vpull"];

const BAR: [string, string] = ["Needs a pull-up bar", "Necesitas una barra de dominadas"];

/**
 * For each movement and equipment: variations from easiest to hardest.
 * Beginners and intermediates only get simple, well-known exercises.
 * Anything technical is marked advanced and only given to advanced users.
 */
export const LIBRARY: Record<Pattern, Record<Equipment, Ex[]>> = {
  squat: {
    gym: [
      { en: "Goblet squat", es: "Sentadilla goblet" },
      { en: "Leg press", es: "Prensa de piernas" },
      { en: "Back squat", es: "Sentadilla trasera" },
      { en: "Front squat", es: "Sentadilla frontal", advanced: true },
      { en: "Pause back squat", es: "Sentadilla trasera con pausa", advanced: true },
    ],
    home: [
      { en: "Chair squat", es: "Sentadilla a la silla" },
      { en: "Goblet squat", es: "Sentadilla goblet" },
      { en: "Dumbbell squat", es: "Sentadilla con mancuernas" },
      { en: "Bulgarian split squat", es: "Sentadilla búlgara", advanced: true },
    ],
    bodyweight: [
      { en: "Chair squat", es: "Sentadilla a la silla" },
      { en: "Bodyweight squat", es: "Sentadilla" },
      { en: "Jump squat", es: "Sentadilla con salto" },
      { en: "Assisted pistol squat", es: "Sentadilla pistol asistida", advanced: true },
      { en: "Pistol squat", es: "Sentadilla pistol", advanced: true },
    ],
  },
  hinge: {
    gym: [
      { en: "Glute bridge", es: "Puente de glúteos" },
      { en: "Dumbbell Romanian deadlift", es: "Peso muerto rumano con mancuernas" },
      { en: "Romanian deadlift", es: "Peso muerto rumano" },
      { en: "Deadlift", es: "Peso muerto", advanced: true },
      { en: "Deficit deadlift", es: "Peso muerto en déficit", advanced: true },
    ],
    home: [
      { en: "Glute bridge", es: "Puente de glúteos" },
      { en: "Dumbbell Romanian deadlift", es: "Peso muerto rumano con mancuernas" },
      { en: "Dumbbell hip thrust", es: "Hip thrust con mancuerna" },
      { en: "Single-leg Romanian deadlift", es: "Peso muerto rumano a una pierna", advanced: true },
    ],
    bodyweight: [
      { en: "Glute bridge", es: "Puente de glúteos" },
      { en: "Single-leg glute bridge", es: "Puente de glúteos a una pierna" },
      { en: "Nordic curl negatives", es: "Curl nórdico excéntrico", advanced: true },
      { en: "Nordic curl", es: "Curl nórdico", advanced: true },
    ],
  },
  lunge: {
    gym: [
      { en: "Reverse lunge", es: "Zancada atrás" },
      { en: "Walking lunge", es: "Zancadas caminando" },
      { en: "Dumbbell walking lunge", es: "Zancadas caminando con mancuernas" },
      { en: "Bulgarian split squat", es: "Sentadilla búlgara", advanced: true },
    ],
    home: [
      { en: "Reverse lunge", es: "Zancada atrás" },
      { en: "Step-up", es: "Subida al cajón" },
      { en: "Dumbbell reverse lunge", es: "Zancada atrás con mancuernas" },
      { en: "Bulgarian split squat", es: "Sentadilla búlgara", advanced: true },
    ],
    bodyweight: [
      { en: "Reverse lunge", es: "Zancada atrás" },
      { en: "Step-up", es: "Subida al cajón" },
      { en: "Walking lunge", es: "Zancadas caminando" },
      { en: "Jumping lunge", es: "Zancada con salto", advanced: true },
    ],
  },
  hpush: {
    gym: [
      { en: "Dumbbell bench press", es: "Press banca con mancuernas" },
      { en: "Bench press", es: "Press banca" },
      { en: "Incline bench press", es: "Press banca inclinado" },
      { en: "Paused bench press", es: "Press banca con pausa", advanced: true },
    ],
    home: [
      { en: "Knee push-up", es: "Flexiones de rodillas" },
      { en: "Dumbbell floor press", es: "Press en suelo con mancuernas" },
      { en: "Push-up", es: "Flexiones" },
      { en: "Deficit push-up", es: "Flexiones en déficit", advanced: true },
    ],
    bodyweight: [
      { en: "Wall push-up", es: "Flexiones en la pared" },
      { en: "Knee push-up", es: "Flexiones de rodillas" },
      { en: "Incline push-up", es: "Flexiones inclinadas" },
      { en: "Push-up", es: "Flexiones" },
      { en: "Diamond push-up", es: "Flexiones diamante", advanced: true },
      { en: "Archer push-up", es: "Flexiones arquero", advanced: true },
      { en: "Pseudo planche push-up", es: "Flexiones pseudo plancha", advanced: true },
    ],
  },
  vpush: {
    gym: [
      { en: "Seated dumbbell press", es: "Press de hombro sentado con mancuernas" },
      { en: "Dumbbell shoulder press", es: "Press de hombro con mancuernas" },
      { en: "Overhead press", es: "Press militar" },
      { en: "Push press", es: "Push press", advanced: true },
    ],
    home: [
      { en: "Seated dumbbell press", es: "Press de hombro sentado con mancuernas" },
      { en: "Dumbbell shoulder press", es: "Press de hombro con mancuernas" },
      { en: "Arnold press", es: "Press Arnold" },
    ],
    bodyweight: [
      { en: "Pike push-up", es: "Flexiones en pica", advanced: true },
      { en: "Elevated pike push-up", es: "Flexiones en pica elevadas", advanced: true },
      { en: "Wall handstand push-up negatives", es: "Flexiones en pino excéntricas (pared)", advanced: true },
      { en: "Wall handstand push-up", es: "Flexiones en pino contra la pared", advanced: true },
    ],
  },
  hpull: {
    gym: [
      { en: "Seated cable row", es: "Remo en polea baja" },
      { en: "One-arm dumbbell row", es: "Remo a una mano con mancuerna" },
      { en: "Chest-supported row", es: "Remo con apoyo en pecho" },
      { en: "Barbell row", es: "Remo con barra", advanced: true },
    ],
    home: [
      { en: "One-arm dumbbell row", es: "Remo a una mano con mancuerna" },
      { en: "Bent-over dumbbell row", es: "Remo inclinado con mancuernas" },
      { en: "Renegade row", es: "Remo renegado", advanced: true },
    ],
    bodyweight: [
      { en: "Doorway row", es: "Remo en el marco de la puerta" },
      { en: "Inverted row", es: "Remo invertido", advanced: true, note: BAR },
      { en: "Archer row", es: "Remo arquero", advanced: true, note: BAR },
    ],
  },
  vpull: {
    gym: [
      { en: "Lat pulldown", es: "Jalón al pecho" },
      { en: "Assisted pull-up", es: "Dominadas asistidas" },
      { en: "Pull-up", es: "Dominadas", advanced: true },
      { en: "Weighted pull-up", es: "Dominadas lastradas", advanced: true },
    ],
    home: [
      { en: "Superman", es: "Superman" },
      { en: "Dumbbell pullover", es: "Pullover con mancuerna" },
      { en: "Pull-up negatives", es: "Dominadas excéntricas", note: BAR, advanced: true },
      { en: "Pull-up", es: "Dominadas", note: BAR, advanced: true },
    ],
    bodyweight: [
      { en: "Superman", es: "Superman" },
      { en: "Pull-up negatives", es: "Dominadas excéntricas", note: BAR, advanced: true },
      { en: "Pull-up", es: "Dominadas", note: BAR, advanced: true },
      { en: "Archer pull-up", es: "Dominadas arquero", note: BAR, advanced: true },
    ],
  },
  core: {
    gym: [
      { en: "Crunch", es: "Abdominales (crunch)" },
      { en: "Plank", es: "Plancha", hold: "30-45s" },
      { en: "Cable crunch", es: "Crunch en polea" },
      { en: "Hanging leg raise", es: "Elevación de piernas colgado", advanced: true },
      { en: "Ab wheel rollout", es: "Rueda abdominal", advanced: true },
    ],
    home: [
      { en: "Crunch", es: "Abdominales (crunch)" },
      { en: "Plank", es: "Plancha", hold: "30-45s" },
      { en: "Lying leg raise", es: "Elevación de piernas tumbado" },
      { en: "Side plank", es: "Plancha lateral", hold: "30s" },
    ],
    bodyweight: [
      { en: "Crunch", es: "Abdominales (crunch)" },
      { en: "Knee plank", es: "Plancha de rodillas", hold: "20-30s" },
      { en: "Plank", es: "Plancha", hold: "30-45s" },
      { en: "Lying leg raise", es: "Elevación de piernas tumbado" },
      { en: "Hollow body hold", es: "Hollow hold", hold: "20-30s", advanced: true },
      { en: "L-sit", es: "L-sit", hold: "10-20s", advanced: true },
    ],
  },
  biceps: {
    gym: [
      { en: "Dumbbell curl", es: "Curl con mancuernas" },
      { en: "Hammer curl", es: "Curl martillo" },
      { en: "Barbell curl", es: "Curl con barra" },
    ],
    home: [
      { en: "Dumbbell curl", es: "Curl con mancuernas" },
      { en: "Hammer curl", es: "Curl martillo" },
    ],
    bodyweight: [
      { en: "Chin-up negatives", es: "Dominadas supinas excéntricas", note: BAR, advanced: true },
      { en: "Chin-up", es: "Dominadas supinas", note: BAR, advanced: true },
    ],
  },
  triceps: {
    gym: [
      { en: "Cable pushdown", es: "Extensión de tríceps en polea" },
      { en: "Overhead dumbbell extension", es: "Extensión de tríceps sobre la cabeza" },
      { en: "Dips", es: "Fondos", advanced: true },
    ],
    home: [
      { en: "Overhead dumbbell extension", es: "Extensión de tríceps sobre la cabeza" },
      { en: "Bench dips", es: "Fondos en banco" },
    ],
    bodyweight: [
      { en: "Bench dips", es: "Fondos en banco" },
      { en: "Close-grip push-up", es: "Flexiones agarre estrecho" },
      { en: "Parallel bar dips", es: "Fondos en paralelas", advanced: true },
    ],
  },
  shoulders: {
    gym: [
      { en: "Lateral raise", es: "Elevaciones laterales" },
      { en: "Face pull", es: "Face pull" },
      { en: "Cable lateral raise", es: "Elevación lateral en polea" },
    ],
    home: [
      { en: "Lateral raise", es: "Elevaciones laterales" },
      { en: "Rear delt fly", es: "Pájaros" },
    ],
    bodyweight: [
      { en: "Plank shoulder taps", es: "Toques de hombro en plancha" },
      { en: "Pike hold", es: "Pica estática", hold: "30s", advanced: true },
    ],
  },
  calves: {
    gym: [
      { en: "Standing calf raise", es: "Elevación de talones de pie" },
      { en: "Single-leg calf raise", es: "Elevación de talones a una pierna" },
    ],
    home: [
      { en: "Calf raise", es: "Elevación de talones" },
      { en: "Dumbbell calf raise", es: "Elevación de talones con mancuerna" },
    ],
    bodyweight: [
      { en: "Calf raise", es: "Elevación de talones" },
      { en: "Single-leg calf raise", es: "Elevación de talones a una pierna" },
    ],
  },
  conditioning: {
    gym: [
      { en: "Bike intervals", es: "Intervalos en bici", hold: "30s on / 30s off" },
      { en: "Rowing intervals", es: "Intervalos en remo", hold: "40s on / 20s off" },
    ],
    home: [
      { en: "Jumping jacks", es: "Jumping jacks", hold: "30s on / 30s off" },
      { en: "Mountain climbers", es: "Escaladores", hold: "30s on / 30s off" },
      { en: "Burpees", es: "Burpees", hold: "40s on / 20s off", advanced: true },
    ],
    bodyweight: [
      { en: "Jumping jacks", es: "Jumping jacks", hold: "30s on / 30s off" },
      { en: "Mountain climbers", es: "Escaladores", hold: "30s on / 30s off" },
      { en: "Burpees", es: "Burpees", hold: "40s on / 20s off", advanced: true },
    ],
  },
  /** Skill work (calisthenics) is only for advanced users. */
  skill: {
    gym: [
      { en: "Crow pose", es: "Postura del cuervo", hold: "10-20s", advanced: true },
      { en: "Wall handstand hold", es: "Pino contra la pared", hold: "20-40s", advanced: true },
    ],
    home: [
      { en: "Crow pose", es: "Postura del cuervo", hold: "10-20s", advanced: true },
      { en: "Wall handstand hold", es: "Pino contra la pared", hold: "20-40s", advanced: true },
    ],
    bodyweight: [
      { en: "Crow pose", es: "Postura del cuervo", hold: "10-20s", advanced: true },
      { en: "Wall handstand hold", es: "Pino contra la pared", hold: "20-40s", advanced: true },
      { en: "Tuck front lever", es: "Front lever agrupado", hold: "10-15s", note: BAR, advanced: true },
    ],
  },
  mobility: {
    gym: [{ en: "Mobility flow + easy walk", es: "Movilidad + paseo suave", hold: "20-30 min" }],
    home: [{ en: "Mobility flow + easy walk", es: "Movilidad + paseo suave", hold: "20-30 min" }],
    bodyweight: [{ en: "Mobility flow + easy walk", es: "Movilidad + paseo suave", hold: "20-30 min" }],
  },
};
