# HealthBerry Intake

Digital patient-intake for **HealthBerry by Riddhi Punamiya**. Replaces the paper
"Personal Summary Form" (B-1001): patients fill it on a tablet in the waiting
area, and the nutritionist reviews submissions on her laptop or iPad.

## What's built

- **Patient kiosk** (`/` → `/intake`) — a touch-friendly, step-by-step form
  generated from the digitized B-1001, with photo capture, finger signature,
  auto-calculated age, and conditional sections (e.g. women's health only shows
  for female patients; alcohol details only when relevant).
- **Clinician dashboard** (`/clinician`) — list of submissions, full readable
  summary per patient, plus a staff-only panel to record body measurements
  (height / weight / BMR …), change the chosen plan, add private notes, and mark
  reviewed.
- **The form itself** lives as data in `src/lib/form-schema.ts` — the single
  source of truth that both the patient form and clinician view render from.
  This is what the future "edit questions yourself" feature will drive.

## Running locally

```bash
npm install
cp .env.example .env  # then fill in your Neon URLs + a password/secret
npx prisma db push    # creates the tables in your Neon database
npm run dev           # http://localhost:3000
```

The app uses **Postgres (Neon)** for both dev and production. Point the `.env`
`DATABASE_URL`/`DIRECT_URL` at your Neon database (create a separate Neon branch
if you want dev data isolated from production). The form seeds itself on first
visit — no manual data setup.

To test on a real tablet, open the **Network** URL printed by `npm run dev`
(e.g. `http://192.168.x.x:3000`) on a tablet connected to the same Wi-Fi.

## Stack

- **Next.js 16** (App Router) + **Tailwind v4** — one codebase for tablet + laptop.
- **Prisma** ORM on **Postgres** (Neon serverless).

## Deploying to Vercel

1. **Create a Neon database** at [neon.tech](https://neon.tech). From its
   **Connect** panel copy both connection strings: the **pooled** one (host
   contains `-pooler`) → `DATABASE_URL`, and the **direct** one → `DIRECT_URL`.
2. **Create the tables:** with those values in your local `.env`, run
   `npx prisma db push`.
3. **Push this repo to GitHub**, then **import it into Vercel**
   ([vercel.com/new](https://vercel.com/new)). Framework auto-detects as Next.js.
4. **Set Environment Variables** in Vercel (Project → Settings): `DATABASE_URL`,
   `DIRECT_URL`, `CLINICIAN_PASSWORD`, `AUTH_SECRET` (see `.env.example`).
5. **Deploy.** Vercel runs `prisma generate && next build` automatically. Future
   `git push`es redeploy.

## Staff login

`/clinician/*` and the patient-data APIs are protected by a shared staff
password (`CLINICIAN_PASSWORD` in `.env`) via `src/proxy.ts`. The patient
submission endpoint stays public so the tablet can save without logging in.
**Change `CLINICIAN_PASSWORD` and `AUTH_SECRET` before real use.**

## Form editor

`/clinician/form` lets the nutritionist edit questions (labels, help, required,
type, options; add/remove/reorder sections and questions) with no code. Saving
creates a new active template version. Each submission stores a snapshot of the
form as it was, so past records always render correctly.

## Kiosk lockdown

The staff area is password-gated, so a patient on the tablet can't reach it. For
full lockdown (prevent leaving the form / switching apps) use the tablet OS:
**iPad → Guided Access**, **Android → Screen Pinning**.

## Still to do (next iterations)

- Search / filter on the dashboard; return-visit forms.
- Richer PDF layout (current export uses the browser's print-to-PDF).
- Editing grid/repeater internals in the form editor (labels/reorder/delete work
  today; their rows/columns are preserved but not yet restructured in the UI).

## Source form

The original paper form scans are in `docs/form-source/` (pages 1–9).
