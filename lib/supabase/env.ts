export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set (see .env.local)");
  if (!key) throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY is not set (see .env.local)");
  return { url, key };
}
