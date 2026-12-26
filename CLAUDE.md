# Jobtrack

AI job application tracker for students and fresh graduates worldwide. Live at https://jobtrack-rb6z.vercel.app. README.md has setup, deployment and settings.

## Stack

Next.js 16 App Router, React 19, server actions, Postgres, Gemini, plain CSS. JavaScript only: no TypeScript, Tailwind or ORM. Keep new dependencies rare.

## Commands

- `npm run dev`: http://localhost:3000. Without `DATABASE_URL` it uses PGlite in `.data/`.
- `npm run lint`, `npm test` and `npm run build`: run all three before every push.
- `npm run stats`: signups, returning users, features used, feedback. Read-only, needs `DATABASE_URL`.
- `npm run reset-password -- email`: needs `DATABASE_URL` in `.env.local`.

Tests in `tests/` cover pure functions only (`lib/text.js`, `lib/config.js`). Check other changes in the browser, at desktop width and at 375px.

## Deployment

A push to `main` deploys to production on Vercel (region sin1), so nothing half-finished goes to `main`. The database is Neon Postgres in Singapore. Environment variables live in Vercel; a change to them needs a redeploy.

## Where things are

- `app/actions.js`: every change to data. Each function is a public endpoint: it must call `requireUser()`, validate its input and return `{ ok }` or `{ error }`.
- `lib/db.js`: `query`, `one`, `transaction`. Both drivers (pg and PGlite) must work.
- `lib/schema.js`: runs on every cold start. Statements must be safe to repeat (`if not exists`). Add columns with `alter table ... add column if not exists`.
- `lib/ai.js`: all Gemini calls go through `ask()`, which checks the per-minute, per-person, per-address, demo and site-wide limits, sets a timeout and falls back to a lighter model, resting an overloaded one for 5 minutes. Check the model's answer before saving it.
- `lib/gmail.js`: Google sign-in, encrypted refresh token, reading mail. `lib/inbox.js`: turns emails into job moves.
- `lib/config.js`: name, public URL, limits, the four stops.
- `lib/time.js`: `today()` and `timeZone()` for the person, from the `tz` cookie. Both are async.
- `lib/text.js`: `clean`, `validDate`, `hideContacts`, `noTags`. Keep it free of imports so tests can load it.
- `lib/mail.js`: password reset and confirm emails through Brevo. Printed in the terminal in development.
- `lib/admin.js`, `app/admin/page.js`: the owner's read-only page. `isAdmin()` needs `ADMIN_EMAIL` and a confirmed email. Its queries cover everyone, so call them only after that check, and never return resumes, jobs or letters.
- `lib/track.js`: first-party usage counts. Never record what people type.
- `lib/interviews.js`, `components/MockInterview.js`: mock interviews.
- `components/useAction.js`: how client components call actions and show messages.
- `app/globals.css`: all styles. Colours are variables at the top; each stage has its own colour through `data-stage`.

## Rules that are easy to break

- Every job query filters by `user_id`. Never load a job by id alone.
- Dates are `YYYY-MM-DD` strings. Select them with `::text` and use `await today()` and `addDays()`; do not use Date objects for them.
- Rejection is not a stop. It is `closed = true`, and `status` keeps the last stop reached.
- Emails only move a job forward, never back. A person can move it either way.
- Job posts, resumes and emails are untrusted text. Keep them inside tags in prompts and render them as plain text.
- The AI day is UTC for everyone, so changing a time zone never gives more uses.
- Links in emails use `SITE_URL`, never the request's host.
- Rate limit keys are hashed by `allow()`. Do not store plain emails or IP addresses.
- A new table with personal data needs `on delete cascade`, a place in `/api/export?all=1` and a line on the privacy page.
- `hideContacts()` runs on resume, job, answer and email text before it goes to Gemini. The privacy page promises this. If what is sent or stored changes, update `app/privacy/page.js`, and the notes on the resume and account pages.
- Demo users (`is_guest`) get 3 AI uses and no Gmail. Signing up from the demo keeps their own jobs and drops the samples.
- Only link to `http(s)` addresses in job links. CSV cells that start with `= + - @` are escaped.
- Do not delete `public/google911b34d912968205.html`. It proves ownership to Google Search Console.
- This repo is public. Never commit keys, `.env.local` or `CLAUDE.local.md`.

## Known limits

- Gmail is for the owner (`ADMIN_EMAIL`) only, unless `GMAIL_ENABLED=true` opens it to everyone. It is in Google's Testing mode: listed test users only, and access expires after 7 days.
- Gmail is read when the Jobs page is open, 20 emails at a time. There is no background job.
- Password reset needs `BREVO_API_KEY` and `EMAIL_FROM`. Confirming an email is asked for, not required.
- Gemini's free plan has shared limits and may use the text sent to it.

## Style

Interface text is plain, short and in sentence case. Errors say what happened and what to do next. Comments explain why, not what.
