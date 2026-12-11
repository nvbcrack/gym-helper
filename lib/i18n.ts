import { cookies } from "next/headers";
import { en, type Dict } from "@/i18n/en";
import { es } from "@/i18n/es";
import type { Lang } from "./types";

export const LANG_COOKIE = "lang";
const dicts: Record<Lang, Dict> = { en, es };

export function dict(lang: Lang): Dict {
  return dicts[lang];
}

/** Language from the cookie set on the first screen, or null if not chosen yet. */
export async function getLang(): Promise<Lang | null> {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  return v === "en" || v === "es" ? v : null;
}
