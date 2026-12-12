import { z } from "zod";

export const exerciseSchema = z.object({
  name: z.string().min(1),
  sets: z.number().int().min(1).max(20),
  reps: z.string().min(1),
  rest_seconds: z.number().int().min(0).max(900),
  notes: z.string(),
});

export const daySchema = z.object({
  weekday: z.number().int().min(1).max(7), // 1 = Monday … 7 = Sunday
  title: z.string().min(1),
  focus: z.string(),
  exercises: z.array(exerciseSchema).min(1).max(15),
  warmup: z.array(exerciseSchema).max(8).optional(),
  warmup_minutes: z.number().int().min(0).max(30).optional(),
});

export const routineMetaSchema = z.object({
  level: z.number().int().min(-2).max(3), // easier (-2) … standard (0) … harder (+3)
  minutes: z.number().int().min(20).max(120),
});

export const routineSchema = z.object({
  name: z.string().min(1),
  summary: z.string(),
  days: z.array(daySchema).min(1).max(7),
  meta: routineMetaSchema.optional(),
});

export type RoutineMeta = z.infer<typeof routineMetaSchema>;

export type Routine = z.infer<typeof routineSchema>;
export type RoutineDay = z.infer<typeof daySchema>;

/** 1 = Monday … 7 = Sunday, for a YYYY-MM-DD date. */
export function weekdayOf(day: string): number {
  const d = new Date(`${day}T12:00:00Z`).getUTCDay();
  return d === 0 ? 7 : d;
}
