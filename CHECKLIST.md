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
- [x] Each goal trains differently, based on research: Build muscle (each muscle twice a week, 10-20 sets, big lifts + isolation), Get stronger (one heavy main lift per day: squat, bench, deadlift, overhead press), Lose fat (supersets + interval finishers + cardio days), Calisthenics (skill first, bodyweight progressions, added weight at the gym), General fitness (full-body strength + ~150 min cardio + balance)
- [x] No more beginner / intermediate / advanced: everyone starts at the standard version; the coach's Harder / Easier buttons (6 steps) and each exercise's "Easier / Harder" option adjust it
- [x] Installable app: home-screen icon, opens full-screen (Add to Home Screen)
- [x] Weight log per exercise on today's workout, with next-step suggestions (heavier, more reps, or the harder version)
- [x] Choosing a gym always means weights (barbell, dumbbells, machines), whatever the goal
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
- [x] Forgot password (email link) and Change password (Profile), in English and Spanish, tested in a browser
- [x] Security check: no secrets in GitHub or on the live site; database locked to logged-in owners only (extra permissions removed); safety headers on every page; profile answers checked against allowed lists; links can't send people to other sites
- [x] Personal email removed from the GitHub history (commits use a private GitHub address)

## To do: me
- [ ] For other people to get reset emails: set up a free email sender (e.g. Resend) in Supabase. The built-in one only emails you, the project owner, and only a few per hour

## To do: you (I'll walk you through it)
- [x] Turned off "Confirm email" in Supabase
- [ ] In Supabase → Authentication → URL Configuration, set Site URL to https://gym-helper-ochre.vercel.app (needed for the reset-password email link)
- [ ] In GitHub → Settings → Emails, tick "Keep my email addresses private" and "Block command line pushes that expose my email"
- [ ] (Optional) Turn on two-step login for Vercel and GitHub

## Tested (all pass)
- [x] Full run in English and in Spanish
- [x] The coach builds a routine and "Make it harder" changes it
- [x] "I trained" gives +100 XP, and a second press the same day is blocked
- [x] The "First rep" badge appears

## Online
- [x] Pushed to GitHub: https://github.com/nvbcrack/gym-helper
- [x] Online on Vercel: https://gym-helper-ochre.vercel.app (tested: sign-up, onboarding, I trained, coach, routine, profile, Spanish)
