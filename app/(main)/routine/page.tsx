import Link from "next/link";
import { loadRoutine, requireProfile, userToday } from "@/lib/data";
import { weekdayOf, type RoutineDay } from "@/lib/routine";
import type { Dict } from "@/i18n/en";
import { getGuide } from "@/lib/coach/guides";
import { ExerciseItem } from "@/components/exercise-item";
import type { Lang } from "@/lib/types";

export default async function RoutinePage() {
  const { supabase, t, lang } = await requireProfile();
  const routine = await loadRoutine(supabase);
  const todayWd = weekdayOf(await userToday());

  if (!routine) {
    return (
      <main className="px-5 pt-8">
        <h1 className="display text-3xl">{t.routine.title}</h1>
        <div className="card mt-6 p-5">
          <p className="text-muted">{t.routine.empty}</p>
          <Link href="/coach" className="mt-4 inline-flex text-sm font-semibold text-accent">
            {t.home.openCoach} →
          </Link>
        </div>
      </main>
    );
  }

  const days = [...routine.days].sort((a, b) => a.weekday - b.weekday);

  return (
    <main className="px-5 pt-8">
      <p className="label">{t.routine.title}</p>
      <h1 className="display mt-1 text-3xl">{routine.name}</h1>
      {routine.summary && <p className="mt-2 text-sm leading-relaxed text-muted">{routine.summary}</p>}
      <p className="mt-3 text-xs text-muted">{t.routine.tapHint}</p>

      <div className="mt-6 grid grid-cols-7 gap-1.5">
        {t.routine.days.map((d, i) => {
          const train = routine.days.some((x) => x.weekday === i + 1);
          const today = todayWd === i + 1;
          return (
            <a
              key={d}
              href={train ? `#day-${i + 1}` : undefined}
              className={`rounded-lg py-2 text-center text-[11px] font-semibold ${
                train ? "bg-ink text-paper" : "bg-card text-muted"
              } ${today ? "ring-2 ring-accent ring-offset-2 ring-offset-paper" : ""}`}
            >
              {d}
            </a>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {days.map((day) => (
          <DayCard key={day.weekday} day={day} t={t} lang={lang} today={day.weekday === todayWd} />
        ))}
      </div>
    </main>
  );
}

function DayCard({ day, t, lang, today }: { day: RoutineDay; t: Dict; lang: Lang; today: boolean }) {
  return (
    <section id={`day-${day.weekday}`} className={`card scroll-mt-6 p-5 ${today ? "border-accent" : ""}`}>
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <p className={`label ${today ? "!text-accent" : ""}`}>{t.routine.days[day.weekday - 1]}</p>
          <h2 className="display mt-0.5 text-xl">{day.title}</h2>
        </div>
        <span className="shrink-0 text-xs text-muted">
          {day.exercises.length} {t.routine.exercises}
        </span>
      </div>
      {day.focus && <p className="mt-1 text-sm text-muted">{day.focus}</p>}

      {day.warmup && day.warmup.length > 0 && (
        <details className="group mt-4 rounded-lg bg-paper px-4 py-3">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
            <span>
              {t.routine.warmup}
              <span className="font-normal text-muted"> · {day.warmup_minutes} min</span>
            </span>
            <span className="text-muted transition group-open:rotate-180">⌄</span>
          </summary>
          <ul className="mt-2 divide-y divide-line">
            {day.warmup.map((w, i) => (
              <ExerciseItem key={i} compact name={w.name} right={w.reps} guide={getGuide(w.name, lang)} labels={t.routine.guide} />
            ))}
          </ul>
        </details>
      )}

      <p className="label mt-5">{t.routine.main}</p>
      <ol className="mt-1 divide-y divide-line">
        {day.exercises.map((ex, i) => (
          <ExerciseItem
            key={i}
            name={ex.name}
            right={`${ex.sets} × ${ex.reps}`}
            sub={[ex.rest_seconds > 0 ? `${ex.rest_seconds}s ${t.routine.rest}` : "", ex.notes].filter(Boolean).join(" · ")}
            guide={getGuide(ex.name, lang)}
            labels={t.routine.guide}
          />
        ))}
      </ol>
    </section>
  );
}
