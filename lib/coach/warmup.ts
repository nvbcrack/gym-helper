import type { Equipment, Lang } from "@/lib/types";

type Item = { en: string; es: string; reps: [string, string] };
export type WarmupFocus = "upper" | "lower" | "full";

export const CARDIO: Record<Equipment, [string, string]> = {
  gym: ["Bike or rower, easy pace", "Bici o remo, ritmo suave"],
  home: ["Marching in place / jumping jacks", "Marcha en el sitio / jumping jacks"],
  bodyweight: ["Marching in place / jumping jacks", "Marcha en el sitio / jumping jacks"],
};

export const MOBILITY: Record<"upper" | "lower", Item[]> = {
  upper: [
    { en: "Arm circles", es: "Círculos de brazos", reps: ["10 each way", "10 en cada sentido"] },
    { en: "Cat-cow", es: "Gato-vaca", reps: ["8", "8"] },
    { en: "Open books (thoracic rotation)", es: "Libro abierto (rotación torácica)", reps: ["8 each side", "8 por lado"] },
    { en: "Scapular push-ups", es: "Flexiones escapulares", reps: ["10", "10"] },
    { en: "Wall angels", es: "Ángeles en la pared", reps: ["10", "10"] },
  ],
  lower: [
    { en: "Leg swings", es: "Balanceos de pierna", reps: ["10 each leg", "10 por pierna"] },
    { en: "Hip circles", es: "Círculos de cadera", reps: ["8 each way", "8 en cada sentido"] },
    { en: "World's greatest stretch", es: "Estiramiento del corredor con rotación", reps: ["5 each side", "5 por lado"] },
    { en: "Bodyweight squats", es: "Sentadillas sin peso", reps: ["10", "10"] },
    { en: "Ankle rocks", es: "Movilidad de tobillo", reps: ["10 each side", "10 por lado"] },
  ],
};

export const CORE: Record<WarmupFocus, Item[]> = {
  upper: [
    { en: "Dead bug", es: "Dead bug", reps: ["8 each side", "8 por lado"] },
    { en: "Plank", es: "Plancha", reps: ["20s", "20s"] },
  ],
  lower: [
    { en: "Glute bridge", es: "Puente de glúteos", reps: ["12", "12"] },
    { en: "Bird dog", es: "Bird dog", reps: ["8 each side", "8 por lado"] },
  ],
  full: [
    { en: "Bird dog", es: "Bird dog", reps: ["8 each side", "8 por lado"] },
    { en: "Dead bug", es: "Dead bug", reps: ["8 each side", "8 por lado"] },
  ],
};

/** Warm-up time grows with session length: ~5 min for 30 min, up to ~12 min for 90+. */
export function warmupMinutes(sessionMinutes: number): number {
  if (sessionMinutes <= 30) return 5;
  if (sessionMinutes <= 45) return 7;
  if (sessionMinutes <= 60) return 8;
  if (sessionMinutes <= 75) return 10;
  return 12;
}

/** Light cardio → mobility for the day's muscles → core activation. Longer sessions get more drills. */
export function buildWarmup(focus: WarmupFocus, equipment: Equipment, sessionMinutes: number, lang: Lang) {
  const minutes = warmupMinutes(sessionMinutes);
  const cardioMin = minutes <= 5 ? 2 : minutes <= 8 ? 3 : 4;
  const mobilityCount = minutes <= 5 ? 2 : minutes <= 7 ? 3 : minutes <= 8 ? 3 : minutes <= 10 ? 4 : 5;
  const coreCount = minutes >= 10 ? 2 : 1;

  const mobility: Item[] =
    focus === "full"
      ? MOBILITY.upper.flatMap((u, i) => [MOBILITY.lower[i], u])
      : MOBILITY[focus];
  const pick = (p: [string, string]) => (lang === "es" ? p[1] : p[0]);
  const row = (name: string, reps: string) => ({ name, sets: 1, reps, rest_seconds: 0, notes: "" });

  const items = [
    row(pick(CARDIO[equipment]), `${cardioMin} min`),
    ...mobility.slice(0, mobilityCount).map((m) => row(pick([m.en, m.es]), pick(m.reps))),
    ...CORE[focus].slice(0, coreCount).map((m) => row(pick([m.en, m.es]), pick(m.reps))),
  ];
  return { items, minutes };
}
