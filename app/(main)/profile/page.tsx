import Link from "next/link";
import { chooseLanguage, logWeight, signOut } from "@/app/actions";
import { loadWorkoutDays, requireProfile } from "@/lib/data";
import { BADGES } from "@/lib/game";

export default async function ProfilePage() {
  const { supabase, profile, lang, t } = await requireProfile();
  const [{ data: badgeRows }, { data: weights }, days] = await Promise.all([
    supabase.from("badges").select("badge_id, earned_at"),
    supabase.from("weight_logs").select("weight_kg, logged_at").order("logged_at", { ascending: false }).limit(30),
    loadWorkoutDays(supabase),
  ]);
  const owned = new Set((badgeRows ?? []).map((b: { badge_id: string }) => b.badge_id));
  const imperial = profile.units === "imperial";
  const unit = imperial ? "lb" : "kg";
  const show = (kg: number) => (imperial ? Math.round(kg / 0.45359237) : Math.round(kg * 10) / 10);
  const series = [...(weights ?? [])].reverse().map((w) => Number(w.weight_kg));

  const switchLang = async () => {
    "use server";
    await chooseLanguage(lang === "en" ? "es" : "en", "/profile");
  };

  return (
    <main className="px-6 pt-8">
      <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">{t.profile.title}</p>
      <h1 className="display mt-2 text-3xl font-semibold">{profile.name}</h1>
      <p className="mt-2 text-muted">
        {days.length} {t.profile.workouts} · {t.onboarding.goals[profile.goal ?? "general"]}
      </p>

      <section className="card mt-6 p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="label">{t.profile.badges}</h2>
          <span className="text-xs text-muted tabular-nums">
            {owned.size}/{BADGES.length}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {BADGES.map((b) => {
            const on = owned.has(b);
            return (
              <div
                key={b}
                className={`flex items-start gap-3 rounded-lg border px-3 py-3 ${
                  on ? "border-accent/40 bg-accent/5" : "border-dashed border-line opacity-60"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                    on ? "bg-accent text-white" : "border border-line"
                  }`}
                >
                  {on ? "✓" : ""}
                </span>
                <span>
                  <span className="block text-sm font-semibold">{t.badges[b][0]}</span>
                  <span className="block text-xs text-muted">{t.badges[b][1]}</span>
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card mt-3 p-5">
        <h2 className="label">{t.profile.weight}</h2>
        {series.length > 1 && <Sparkline values={series} />}
        <form action={logWeight} className="mt-4 flex items-end gap-3">
          <label className="flex flex-1 items-baseline gap-2 rounded-lg border border-line bg-paper px-3 focus-within:border-ink">
            <input
              name="weight"
              inputMode="decimal"
              placeholder={t.profile.logWeight}
              className="w-full bg-transparent py-2.5 text-base placeholder:text-muted/70"
            />
            <span className="text-sm text-muted">{unit}</span>
          </label>
          <button className="rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-paper">
            {t.profile.save}
          </button>
        </form>
        {weights && weights.length > 0 ? (
          <ul className="mt-4 divide-y divide-line text-sm">
            {weights.slice(0, 6).map((w, i) => (
              <li key={i} className="flex justify-between py-2">
                <span className="text-muted">{new Date(w.logged_at).toLocaleDateString(lang)}</span>
                <span className="tabular-nums">
                  {show(Number(w.weight_kg))} {unit}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted">{t.profile.noWeights}</p>
        )}
      </section>

      <section className="card mt-3 mb-4 flex flex-col divide-y divide-line px-5">
        <Link href="/start" className="py-4 text-sm font-medium">
          {t.profile.edit} →
        </Link>
        <form action={switchLang}>
          <button className="flex w-full justify-between py-4 text-sm font-medium">
            <span>{t.profile.language}</span>
            <span className="text-muted">{lang === "en" ? "English → Español" : "Español → English"}</span>
          </button>
        </form>
        <Link href="/new-password" className="py-4 text-sm font-medium">
          {t.profile.changePassword} →
        </Link>
        <form action={signOut}>
          <button className="w-full py-4 text-left text-sm font-medium text-muted">
            {t.profile.logout}
          </button>
        </form>
      </section>
    </main>
  );
}

function Sparkline({ values }: { values: number[] }) {
  const w = 320;
  const h = 64;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - 6 - ((v - min) / span) * (h - 12)]);
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-4 h-16 w-full" preserveAspectRatio="none">
      <polyline
        points={pts.map((p) => p.join(",")).join(" ")}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={last[0]} cy={last[1]} r="4" fill="var(--color-accent)" />
    </svg>
  );
}
