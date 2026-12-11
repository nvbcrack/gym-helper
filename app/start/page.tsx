import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { dict, getLang } from "@/lib/i18n";
import type { Profile } from "@/lib/types";
import { Onboarding } from "./onboarding";

export default async function StartPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();
  const lang = profile?.language ?? (await getLang()) ?? "en";
  return <Onboarding t={dict(lang).onboarding} initial={profile} />;
}
