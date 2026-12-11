export type Lang = "en" | "es";
export type Goal = "muscle" | "calisthenics" | "fatloss" | "strength" | "general";
export type Experience = "beginner" | "intermediate" | "advanced";
export type Equipment = "gym" | "home" | "bodyweight";
export type Sex = "male" | "female" | "other";
export type Units = "metric" | "imperial";

export interface Profile {
  id: string;
  name: string | null;
  age: number | null;
  sex: Sex | null;
  height_cm: number | null;
  weight_kg: number | null;
  units: Units;
  days_per_week: number | null;
  goal: Goal | null;
  experience: Experience | null;
  equipment: Equipment | null;
  session_minutes: number | null;
  limitations: string | null;
  language: Lang;
  onboarded: boolean;
}
