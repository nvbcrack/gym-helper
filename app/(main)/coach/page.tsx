import { loadRoutine, requireProfile } from "@/lib/data";
import { Chat } from "./chat";

export default async function CoachPage() {
  const { supabase, t } = await requireProfile();
  const routine = await loadRoutine(supabase);
  return <Chat t={t.coach} hasRoutine={!!routine} />;
}
