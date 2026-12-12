import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Links in Supabase emails (confirm sign-up, reset password) land here. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/start";
  // Only pages inside this app ("//other-site.com" would leave it).
  const safeNext = /^\/(?![/\\])/.test(next) ? next : "/start";
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safeNext}`);
  }
  // A broken or expired reset link: say so on the new-password page.
  if (safeNext === "/new-password") return NextResponse.redirect(`${origin}/new-password?expired=1`);
  return NextResponse.redirect(`${origin}/login`);
}
