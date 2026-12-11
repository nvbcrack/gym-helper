import { redirect } from "next/navigation";
import { dict, getLang } from "@/lib/i18n";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const lang = await getLang();
  if (!lang) redirect("/language");
  return <LoginForm t={dict(lang).auth} lang={lang} />;
}
