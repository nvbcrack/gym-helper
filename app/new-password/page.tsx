import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { dict, getLang } from "@/lib/i18n";
import { NewPasswordForm } from "./new-password-form";

/** Choose a new password: after a reset link, or from Profile → Change password. */
export default async function NewPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  const lang = (await getLang()) ?? "en";
  const t = dict(lang).auth;
  const { expired } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user && !expired) redirect("/login");
  return <NewPasswordForm t={t} expired={!user} />;
}
