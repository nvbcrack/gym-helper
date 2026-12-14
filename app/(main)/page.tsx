import Link from "next/link";
import { loadLastLifts, loadRoutine, loadWorkoutDays, requireProfile, userToday } from "@/lib/data";
import { gameState, rankFor, RANKS } from "@/lib/game";
import { weekdayOf } from "@/lib/routine";
import { TrainedButton } from "@/components/trained-button";
import { XpBar } from "@/components/xp-bar";
import { ExerciseItem } from "@/components/exercise-item";
import { exerciseKey, getGuide } from "@/lib/coach/guides";
import { LiftLogger } from "@/components/lift-logger";
import { formatWeight, harderFromNotes, repRange, suggest, type Suggestion } from "@/lib/progress";

export default async function HomePage() {
  const { supabase, profile, lang, t } = await requireProfile();
  const today = await userToday();
  const [days, routine] = await Promise.all([loadWorkoutDays(supabase), loadRoutine(supabase)]);
  const target = profile.days_per_week ?? 3;
  const game = gameState(days, target, today);
  const { rank, index, next, progress } = rankFor(game.xp);
  const loggedToday = days.includes(today);
  const todayPlan = routine?.days.find((d) => d.weekday === weekdayOf(today)) ?? null;
  // Lift history for today's rep-based exercises (not timed holds or cardio).
  const units = profile.units === "imperial" ? "imperial" : "metric";
  const loggable = (todayPlan?.exercises ?? []).filter((ex) => repRange(ex.reps));
  const lifts = await loadLastLifts(supabase, loggable.map((ex) => exerciseKey(ex.name)));
  const liftInfo = (ex: { name: string; reps: string; notes: string }) => {
    if (!repRange(ex.reps)) return null;
    const last = lifts.get(exerciseKey(ex.name)) ?? null;
    const weightText = (kg: number) => (kg > 0 ? formatWeight(kg, units) : t.lift.bodyweight);
    const tip: Suggestion | null = last ? suggest(last, ex.reps, units, harderFromNotes(ex.notes)) : null;
    const fill = (s: string, k: string, v: string | number) => s.replace(`{${k}}`, String(v));
    const suggestion = !tip
      ? null
      : tip.kind === "heavier"
        ? fill(t.lift.heavier, "weight", tip.weight)
        : tip.kind === "harderVersion"
          ? fill(t.lift.harderVersion, "name", tip.name)
          : tip.kind === "stay"
            ? fill(t.lift.stay, "reps", tip.reps)
            : t.lift.moreReps;
    return {
      lastText: last ? `${weightText(last.weight_kg)} × ${last.reps}` : null,
      suggestion,
      loggedToday: last?.day === today,
      defaultWeight: last && last.weight_kg > 0 ? formatWeight(last.weight_kg, units).replace(/ (kg|lb)$/, "") : "",
    };
  };
  const dateLabel = new Intl.DateTimeFormat(lang, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${today}T12:00:00Z`),
  );

  return (
    <main className="px-5 pt-8">
      <header>
        <p className="label first-letter:uppercase">{dateLabel}</p>
        <h1 className="display mt-1 text-3xl">
          {t.home.hi}, {profile.name}
        </h1>
      </header>

      <section className="card mt-6 p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="label">{t.home.rank}</p>
            <p className="display mt-1 text-4xl">{t.ranks[rank.id]}</p>
          </div>
          <div className="flex gap-1 pt-2">
            {RANKS.map((r, i) => (
              <span key={r.id} className={`h-1.5 w-4 rounded-full ${i <= index ? "bg-accent" : "bg-line"}`} />
            ))}
          </div>
        </div>
        <XpBar
          xp={game.xp}
          progress={progress}
          label={next ? `${(next.min - game.xp).toLocaleString(lang)} XP ${t.home.toNext} ${t.ranks[next.id]}` : t.home.maxRank}
        />
      </section>

      <section className="mt-3 grid grid-cols-2 gap-3">
        <Stat value={game.streak} label={t.home.streak} accent={game.streak > 0} />
        <Stat value={`${game.thisWeek}/${target}`} label={t.home.thisWeek} />
      </section>

      <TrainedButton t={t} loggedToday={loggedToday} />

      <section className="card mt-3 mb-4 p-5">
        <p className="label">{t.home.today}</p>
        {!routine ? (
          <div className="mt-2">
            <h2 className="display text-xl">{t.home.noRoutine}</h2>
            <p className="mt-1 text-sm text-muted">{t.home.noRoutineText}</p>
            <Link href="/coach" className="mt-4 inline-flex text-sm font-semibold text-accent">
              {t.home.openCoach} →
            </Link>
          </div>
        ) : todayPlan ? (
          <div className="mt-2">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="display text-xl">{todayPlan.title}</h2>
              <span className="shrink-0 text-xs text-muted">{todayPlan.exercises.length} {t.routine.exercises}</span>
            </div>
            <p className="mt-0.5 text-sm text-muted">{todayPlan.focus}</p>
            {todayPlan.warmup_minutes ? (
              <p className="mt-4 text-sm">
                <span className="font-medium">{t.routine.warmup}</span>
                <span className="text-muted"> · {todayPlan.warmup_minutes} min</span>
              </p>
            ) : null}
            <ul className="mt-3 divide-y divide-line border-t border-line">
              {todayPlan.exercises.map((ex, i) => {
                const info = liftInfo(ex);
                return (
                  <ExerciseItem
                    key={i}
                    compact
                    name={ex.name}
                    right={`${ex.sets} × ${ex.reps}`}
                    guide={getGuide(ex.name, lang)}
                    labels={t.routine.guide}
                  >
                    {info && <LiftLogger name={ex.name} {...info} unit={units === "imperial" ? "lb" : "kg"} t={t.lift} />}
                  </ExerciseItem>
                );
              })}
            </ul>
            <Link href="/routine" className="mt-3 inline-flex text-sm font-semibold text-accent">
              {t.routine.seeAll} →
            </Link>
          </div>
        ) : (
          <div className="mt-2">
            <h2 className="display text-xl">{t.home.rest}</h2>
            <p className="mt-1 text-sm text-muted">{t.home.restText}</p>
          </div>
        )}
      </section>

    </main>
  );
}

function Stat({ value, label, accent }: { value: React.ReactNode; label: string; accent?: boolean }) {
  return (
    <div className="card px-5 py-4">
      <p className={`display text-3xl tabular-nums ${accent ? "text-accent" : ""}`}>{value}</p>
      <p className="mt-1 text-xs text-muted">{label}</p>
    </div>
  );
}
