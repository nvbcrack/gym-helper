# Gym Helper: Checklist

## Done
- [x] Read CLAUDE.md and set up the project
- [x] Removed Trigger.dev (as you asked)
- [x] Plan written and approved
- [x] Installed Next.js, React, Tailwind and Supabase
- [x] `.gitignore` keeps secrets (`.env.local`) out of git
- [x] `.env.example` and `.env.local` with comments on where to get each key
- [x] Database tables and security rules: `supabase/schema.sql`
- [x] Game rules (XP, ranks, streaks, badges): `lib/game.ts`
- [x] English and Spanish text: `i18n/en.ts`, `i18n/es.ts`
- [x] Professional redesign: clean cards, calm typography, navigation icons, one orange accent
- [x] Screen 1: language choice (`/language`)
- [x] Screen 2: log in / sign up (`/login`), plus the email confirmation link
- [x] Screen 3: onboarding questions, one per screen (`/start`)
- [x] Screen 4: home with rank, XP bar, streak, today's workout and the "I trained" button
- [x] Rank-up screen, badge "stamp" animation, XP count-up
- [x] Screen 6: routine (weekly plan)
- [x] Screen 7: profile (badges, weight log and chart, edit answers, language switch, log out)
- [x] Screen 5: free built-in coach with guided buttons (build, harder, easier, shorter, longer, food guide, tips)
- [x] Routine builder: exercise library in EN/ES; the routine is built automatically after onboarding and redone in the new language when you switch
- [x] Beginners and intermediates only get simple, well-known exercises (65: squats, push-ups, lunges, crunches, planks, glute bridges, rows, curls…). Anything technical (handstands, crow pose, pike holds, pull-ups without help, jump lunges, Nordic curls, L-sits) is for advanced users only
- [x] Calisthenics always uses bodyweight exercises, even with gym equipment
- [x] Tap any exercise or warm-up drill (Home or Routine) to see a how-to guide: muscles worked, 3 steps and a key tip, in English and Spanish (every exercise has one)
- [x] Warm-up before every session (light cardio, mobility, core) that scales with session length: about 5 min for 30-min sessions, up to 12 min for 90-min sessions
- [x] Browser test of the full flow (sign-up → onboarding → I trained → coach → routine → Spanish), with screenshots checked
- [x] Removed Claude/Anthropic (you didn't want to pay)
- [x] Type check and production build pass
- [x] Game math checked with test dates (XP, weekly bonus, streak, badges)
- [x] CLAUDE.md rewritten without Trigger.dev
- [x] App starts locally
- [x] Supabase keys in `.env.local` (I fixed the URL)
- [x] Database tables created in Supabase, protected so each user sees only their own data
- [x] Automatic test with 2 temporary accounts: login, pages, saving, duplicate-day block and privacy all pass (test accounts deleted)

## To do: me
- [ ] Once your keys are in: click through every screen and fix anything that breaks

## To do: you (I'll walk you through it)
- [ ] (Optional) In Supabase, turn off "Confirm email" under Authentication → Sign In / Providers → Email, for faster testing
- [ ] Open http://localhost:3000 and try the whole app

## To test together
- [ ] Full run in English and in Spanish
- [ ] The coach builds a routine and "Make it harder" changes it
- [ ] "I trained" gives +100 XP, and a second press the same day is blocked
- [ ] The "First rep" badge appears

## Later (not now)
- [x] Pushed to GitHub: https://github.com/nvbcrack/gym-helper
- [ ] Put the app online (Vercel)
