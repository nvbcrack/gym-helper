import type { Lang } from "@/lib/types";
import { LIBRARY } from "./exercises";
import { CARDIO, CORE, MOBILITY } from "./warmup";
import { ALIASES, GUIDES } from "./guide-text";

export interface Guide {
  muscles: string;
  steps: string[];
  tip: string;
  note?: string;
}

/** Routines store names in the user's language; map both languages back to the English key. */
const NAME_TO_KEY = new Map<string, string>();
function add(en: string, es: string) {
  NAME_TO_KEY.set(en.toLowerCase(), en);
  NAME_TO_KEY.set(es.toLowerCase(), en);
}
for (const byEquipment of Object.values(LIBRARY))
  for (const list of Object.values(byEquipment)) for (const ex of list) add(ex.en, ex.es);
for (const [en, es] of Object.values(CARDIO)) add(en, es);
for (const list of [...Object.values(MOBILITY), ...Object.values(CORE)]) for (const m of list) add(m.en, m.es);

/** The same key for an exercise in English or Spanish, so lift history survives a language switch. */
export function exerciseKey(name: string): string {
  return NAME_TO_KEY.get(name.toLowerCase()) ?? name.trim().slice(0, 100);
}

export function getGuide(name: string, lang: Lang): Guide | null {
  const key = NAME_TO_KEY.get(name.toLowerCase());
  if (!key) return null;
  const alias = ALIASES[key];
  const text = GUIDES[alias ? alias[0] : key];
  if (!text) return null;
  const i = lang === "es" ? 1 : 0;
  return {
    muscles: text.m[i],
    steps: text.s[i],
    tip: text.t[i],
    note: alias?.[1]?.[i],
  };
}

/** Every English name that has no guide (used by tests). */
export function missingGuides(): string[] {
  const keys = new Set(NAME_TO_KEY.values());
  return [...keys].filter((k) => !GUIDES[k] && !(ALIASES[k] && GUIDES[ALIASES[k][0]]));
}
