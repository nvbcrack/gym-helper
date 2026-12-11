"use client";

import { useState, useTransition } from "react";
import { saveProfile, type ProfileInput } from "@/app/actions";
import type { Dict } from "@/i18n/en";
import type { Equipment, Experience, Goal, Profile, Sex, Units } from "@/lib/types";

const CM_PER_IN = 2.54;
const KG_PER_LB = 0.45359237;

export function Onboarding({ t, initial }: { t: Dict["onboarding"]; initial: Profile | null }) {
  const imperialStart = initial?.units === "imperial";
  const [step, setStep] = useState(0);
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(initial?.name ?? "");
  const [age, setAge] = useState(initial?.age?.toString() ?? "");
  const [sex, setSex] = useState<Sex | null>(initial?.sex ?? null);
  const [units, setUnits] = useState<Units>(initial?.units ?? "metric");
  const [heightCm, setHeightCm] = useState(initial?.height_cm?.toString() ?? "");
  const totalIn = initial?.height_cm ? Math.round(Number(initial.height_cm) / CM_PER_IN) : null;
  const [ft, setFt] = useState(totalIn ? Math.floor(totalIn / 12).toString() : "");
  const [inch, setInch] = useState(totalIn ? (totalIn % 12).toString() : "");
  const [weight, setWeight] = useState(
    initial?.weight_kg
      ? (imperialStart ? Math.round(Number(initial.weight_kg) / KG_PER_LB) : Number(initial.weight_kg)).toString()
      : "",
  );
  const [days, setDays] = useState<number | null>(initial?.days_per_week ?? null);
  const [goal, setGoal] = useState<Goal | null>(initial?.goal ?? null);
  const [experience, setExperience] = useState<Experience | null>(initial?.experience ?? null);
  const [equipment, setEquipment] = useState<Equipment | null>(initial?.equipment ?? null);
  const [minutes, setMinutes] = useState<number | null>(initial?.session_minutes ?? null);
  const [limits, setLimits] = useState(initial?.limitations ?? "");

  const heightValue = units === "metric" ? Number(heightCm) : (Number(ft) * 12 + Number(inch || 0)) * CM_PER_IN;
  const weightValue = units === "metric" ? Number(weight) : Number(weight) * KG_PER_LB;

  const steps: { title: string; valid: boolean; body: React.ReactNode }[] = [
    {
      title: t.name,
      valid: name.trim().length > 0,
      body: <TextInput value={name} onChange={setName} placeholder={t.namePh} autoFocus />,
    },
    {
      title: t.age,
      valid: Number(age) >= 10 && Number(age) <= 100 && sex !== null,
      body: (
        <div className="flex flex-col gap-8">
          <TextInput value={age} onChange={setAge} inputMode="numeric" placeholder="25" big />
          <div>
            <Label>{t.sex}</Label>
            <Choices
              value={sex}
              onChange={setSex}
              options={(["male", "female", "other"] as const).map((v) => [v, t.sexes[v]])}
            />
          </div>
        </div>
      ),
    },
    {
      title: t.body,
      valid: heightValue >= 100 && heightValue <= 250 && weightValue >= 25 && weightValue <= 350,
      body: (
        <div className="flex flex-col gap-8">
          <Choices
            value={units}
            onChange={setUnits}
            row
            options={(["metric", "imperial"] as const).map((v) => [v, t.units[v]])}
          />
          <div>
            <Label>{t.height}</Label>
            {units === "metric" ? (
              <TextInput value={heightCm} onChange={setHeightCm} inputMode="numeric" placeholder="175" suffix="cm" big />
            ) : (
              <div className="flex gap-4">
                <TextInput value={ft} onChange={setFt} inputMode="numeric" placeholder="5" suffix="ft" big />
                <TextInput value={inch} onChange={setInch} inputMode="numeric" placeholder="10" suffix="in" big />
              </div>
            )}
          </div>
          <div>
            <Label>{t.weight}</Label>
            <TextInput
              value={weight}
              onChange={setWeight}
              inputMode="decimal"
              placeholder={units === "metric" ? "72" : "160"}
              suffix={units === "metric" ? "kg" : "lb"}
              big
            />
          </div>
        </div>
      ),
    },
    {
      title: t.days,
      valid: days !== null,
      body: (
        <div className="grid grid-cols-7 gap-2">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setDays(n)}
              className={`display aspect-square rounded-lg border text-2xl font-semibold transition ${
                days === n ? "border-ink bg-ink text-paper" : "border-line"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: t.goal,
      valid: goal !== null,
      body: (
        <Choices
          value={goal}
          onChange={setGoal}
          options={(["muscle", "calisthenics", "fatloss", "strength", "general"] as const).map((v) => [v, t.goals[v]])}
        />
      ),
    },
    {
      title: t.experience,
      valid: experience !== null,
      body: (
        <Choices
          value={experience}
          onChange={setExperience}
          options={(["beginner", "intermediate", "advanced"] as const).map((v) => [v, t.experiences[v]])}
        />
      ),
    },
    {
      title: t.equipment,
      valid: equipment !== null,
      body: (
        <Choices
          value={equipment}
          onChange={setEquipment}
          options={(["gym", "home", "bodyweight"] as const).map((v) => [v, t.equipments[v]])}
        />
      ),
    },
    {
      title: t.session,
      valid: minutes !== null,
      body: (
        <Choices
          value={minutes}
          onChange={setMinutes}
          options={[30, 45, 60, 75, 90].map((m) => [m, `${m} ${t.minutes}`])}
        />
      ),
    },
    {
      title: t.limits,
      valid: true,
      body: (
        <textarea
          value={limits}
          onChange={(e) => setLimits(e.target.value)}
          placeholder={t.limitsPh}
          rows={4}
          maxLength={500}
          className="w-full resize-none border-b-2 border-ink bg-transparent py-2 text-lg placeholder:text-muted/60"
        />
      ),
    },
  ];

  const current = steps[step];
  const last = step === steps.length - 1;

  function next() {
    if (!current.valid) return;
    if (!last) return setStep(step + 1);
    const input: ProfileInput = {
      name: name.trim(),
      age: Number(age),
      sex,
      height_cm: Math.round(heightValue),
      weight_kg: Math.round(weightValue * 10) / 10,
      units,
      days_per_week: days,
      goal,
      experience,
      equipment,
      session_minutes: minutes,
      limitations: limits,
    };
    startTransition(() => saveProfile(input));
  }

  return (
    <main className="flex min-h-dvh flex-col px-6 py-8">
      <div className="flex gap-1">
        {steps.map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-ink" : "bg-line"}`} />
        ))}
      </div>
      <p className="mt-4 text-xs font-semibold tracking-[0.08em] text-muted uppercase">
        {t.step} {step + 1} {t.of} {steps.length}
      </p>
      <form
        key={step}
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
        className="animate-rise flex flex-1 flex-col"
      >
        <h1 className="display mt-6 mb-10 text-3xl font-semibold">{current.title}</h1>
        <div className="flex-1">{current.body}</div>
        <div className="mt-10 flex gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="display rounded-lg border border-ink px-6 py-4 text-lg font-semibold"
            >
              {t.back}
            </button>
          )}
          <button
            disabled={!current.valid || pending}
            className={`display flex-1 rounded-lg py-4 text-lg font-semibold text-paper transition disabled:opacity-30 ${
              last ? "bg-accent" : "bg-ink"
            }`}
          >
            {last ? t.finish : t.next}
          </button>
        </div>
      </form>
    </main>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 text-xs font-semibold tracking-[0.08em] text-muted uppercase">{children}</p>;
}

function TextInput(props: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  inputMode?: "numeric" | "decimal";
  suffix?: string;
  big?: boolean;
  autoFocus?: boolean;
}) {
  return (
    <label className="flex flex-1 items-baseline gap-2 border-b-2 border-ink">
      <input
        value={props.value}
        autoFocus={props.autoFocus}
        inputMode={props.inputMode}
        placeholder={props.placeholder}
        onChange={(e) => props.onChange(e.target.value)}
        className={`w-full min-w-0 bg-transparent py-2 placeholder:text-muted/40 ${
          props.big ? "display text-6xl font-semibold" : "text-2xl"
        }`}
      />
      {props.suffix && <span className="text-muted">{props.suffix}</span>}
    </label>
  );
}

function Choices<T extends string | number>(props: {
  value: T | null;
  onChange: (v: T) => void;
  options: [T, string][];
  row?: boolean;
}) {
  return (
    <div className={props.row ? "flex gap-2" : "flex flex-col"}>
      {props.options.map(([v, label]) => {
        const on = props.value === v;
        return props.row ? (
          <button
            key={String(v)}
            type="button"
            onClick={() => props.onChange(v)}
            className={`flex-1 rounded-lg border px-3 py-3 text-sm font-semibold ${on ? "border-ink bg-ink text-paper" : "border-line"}`}
          >
            {label}
          </button>
        ) : (
          <button
            key={String(v)}
            type="button"
            onClick={() => props.onChange(v)}
            className="flex items-center justify-between border-b border-line py-4 text-left first:border-t"
          >
            <span className={`text-xl ${on ? "font-bold" : ""}`}>{label}</span>
            <span
              className={`h-4 w-4 rounded-full border-2 transition ${on ? "border-accent bg-accent" : "border-line"}`}
            />
          </button>
        );
      })}
    </div>
  );
}
