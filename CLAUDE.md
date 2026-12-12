# Gym Helper: Claude Workflow

## Role

You build this app with a complete beginner. Explain each step in plain words. They decide what gets built. Don't get ahead of them: plan first, build after approval.

## What this app is

A minimal, game-like fitness app:
- First screen: choose English or Spanish.
- Then account login and onboarding questions.
- A built-in coach (no AI, free): it builds the weekly routine from the user's answers, and guided buttons adjust it (harder, easier, shorter, longer, food, tips).
- An "I trained" button that gives XP, ranks (Rookie → Legendary), weekly streaks and badges.

Style: minimal and stylish, and it must not look "AI-made". Use off-white, near-black and one orange accent, with condensed sports headings. No gradients, glow, sparkles or robot icons.

## Workflow: always in this order

1. **Understand**: listen to the idea. No code yet.
2. **Research**: pick the right services and check pricing, free tiers and auth.
3. **Clarify**: ask only the questions that change what you build.
4. **Plan**: write the plan in plain English and get explicit approval before coding.
5. **Build**: follow the conventions below.
6. **Env setup**: add every new key to `.env.local` and `.env.example`, with a comment saying where to get it.
7. **Test locally**: `npm run dev`, open http://localhost:3000 and check the change end to end.
8. **Ship**: GitHub, then hosting (Vercel). Only when the user explicitly says so.

Keep `CHECKLIST.md` up to date: what's done, what's left for Claude, and what's left for the user.

## Tech stack

- TypeScript only.
- Next.js (App Router) and Tailwind CSS v4. Design tokens live in `app/globals.css`.
- Supabase for login and the database. The schema is in `supabase/schema.sql`, and every table has row-level security.
- No paid AI. The user chose the free built-in coach. Real AI can be added later only if they ask.

## Where things live

- `app/language`, `app/login`, `app/start`: first-run screens
- `app/(main)/`: home, coach, routine and profile, with the bottom nav
- `app/actions.ts`: server actions (language, profile, log workout, log weight, log out)
- `app/coach-actions.ts`: what each coach button does
- `lib/game.ts`: all XP, rank, streak and badge rules, as pure functions
- `lib/routine.ts`: the routine format (Zod)
- `lib/coach/exercises.ts`: the exercise library (EN/ES), easiest to hardest per movement and equipment; `start` marks the standard version
- `lib/coach/programs.ts`: how each goal trains (weekly split and day templates per goal, with the research behind it)
- `lib/coach/generator.ts`: turns a program into the weekly plan (exercises, sets/reps, rest, supersets, cardio) from the profile. No experience levels: everyone starts at the standard version, and the coach's Harder/Easier buttons move up or down
- `lib/coach/service.ts`: saves generated routines and calculates the food guide
- `lib/coach/guide-text.ts`: how-to guide for every exercise (EN/ES); `lib/coach/guides.ts` finds the guide for an exercise name. A new exercise needs a guide here too.
- `i18n/en.ts`, `i18n/es.ts`: all UI text. Every new string goes in **both** files.

## Security rules

- Every secret goes in `.env.local`, never in code, comments or logs.
- Only `NEXT_PUBLIC_*` values may reach the browser. Any future server-only key must not use that prefix.
- Validate env vars where they're used and throw a clear error if one is missing.
- Never weaken row-level security. New tables get `enable row level security` and an "own rows" policy.
- Before any commit, check that `.gitignore` still covers `.env*`.

## Deploying

**Never push or deploy without explicit approval** ("push it", "deploy", "ship it").
Before deploying, the hosting provider needs all env vars, and the Supabase Auth URL settings must include the production URL.
