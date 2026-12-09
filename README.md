# Think in Spanish

A Spanish-learning site: reading, writing, and speaking practice, a dialect
picker covering every Spanish-speaking country, spaced repetition built from
your own mistakes, and a toggleable AI tutor. See `CLAUDE.md` for the design
reasoning and architecture.

## Run locally against the Firebase emulators (no real account needed)

```bash
npm install
npm run emulators   # separate terminal — Auth + Firestore, local only
npm run dev
```

`src/firebase.ts` points at the emulators automatically in dev mode (the
`projectId` is a "demo-" id, which the emulators run with no real Firebase
project, no login, and no billing). Sign up with any email/password and
you're in — the onboarding wizard writes a real profile to the *local*
Firestore emulator.

To try the tutor chat, shadowing's premium voices, and the book-reading
features locally, you also need the Cloudflare Worker relay running — see
`cf-worker/README.md` for the one-time account setup, then:

```bash
cd cf-worker && npm install && npm run dev   # separate terminal, port 8787
```

Put a free [Groq](https://console.groq.com/) API key and (optionally) a
free [ElevenLabs](https://elevenlabs.io/) key + voice map in a gitignored
`cf-worker/.dev.vars` file (see `cf-worker/README.md` for the exact format
and how to pick/configure ElevenLabs voices per dialect). Without the
Worker running, Tutor Chat and the book-reading features simply show a
network error; Shadowing still works either way — it falls back to your
browser's built-in voice (robotic, but functional) and says so on screen.

## Test the backend logic

```bash
npm test
```

Runs the deterministic, model-free logic: SRS scheduling (SM-2), onboarding
seeding, the guided→open stage progression, routing, PDF/text extraction
stats, and the chapter-outline heuristic.

## Card-free deployment

**Decided 2026-12-03, reaffirmed 2026-12-09: no card, ever.** Firebase
only lets you deploy Cloud Functions or enable Storage on the paid Blaze
plan, even for free-tier-sized usage — so this project uses neither.
Instead:

- **Auth + Firestore** (Firebase's free Spark plan) for accounts and
  synced progress/profile data.
- **A Cloudflare Worker** (`cf-worker/`, genuinely free, no card) as a
  thin relay to Groq/ElevenLabs — replaces what used to be Firebase Cloud
  Functions. See `cf-worker/README.md` for one-time setup (you'll need
  your own free Cloudflare account — account/API-key creation is always
  your own action, never done for you).
- **Per-device file storage (IndexedDB)**, not Firebase Storage, for both
  a learner's own uploaded books and the personal Library collection. A
  file you upload or load lives only on the device you used — not synced
  across your other devices, the one deliberate tradeoff of this design
  (your progress and profile still sync normally).

This means Tutor Chat, Shadowing's real voices, and the book-reading
features are genuinely live on the deployed GitHub Pages site now, not a
local-dev-only feature — as long as the Worker is deployed (see below).

## Setup for a real deployment (one-time, do this yourself)

1. Create a free [Firebase](https://firebase.google.com/) project.
2. Enable **Authentication** (Email/Password) and **Firestore Database**
   (production mode, Standard edition) — both free on the Spark plan.
3. Replace the placeholder values in `src/firebase.ts` with your real
   project's config (Project settings → General → Your apps → add a web
   app). Safe to paste directly — see the comment in that file for why.
4. Deploy `firestore.rules`:
   ```bash
   firebase deploy --only firestore:rules
   ```
5. Put your project's id in `.firebaserc`.
6. Deploy the Cloudflare Worker relay — see `cf-worker/README.md` for the
   full one-time setup (Cloudflare account, `wrangler login`, secrets).
   Put the resulting `https://....workers.dev` URL in `src/config.ts`'s
   `WORKER_URL`.
7. Build and deploy the static site to GitHub Pages — see "Deploy" below.

## Personal textbook library (optional, your own files only)

The in-app Library page (`src/ui/library.ts`) reads real textbooks, graded
readers, and research essays straight from your own device's local
storage (IndexedDB) — never uploaded anywhere, never committed to this
repo. The actual files live only in `resources/textbooks/` and
`resources/puerto-rico-diaspora/` locally (gitignored — see each folder's
own README). The catalog of what's expected to be there lives in
`src/content/library.ts`.

To load them: open the Library page in the app and use "Load files from
this device" — pick files with your OS's own file picker (multiple files
at once, or repeat for each subfolder); the app matches each selected
file's name against the catalog and stores it locally. Nothing is
uploaded to any server. Do this again on any other device/browser where
you want the Library available — it doesn't sync automatically.

## Deploy

A GitHub Actions workflow (`.github/workflows/deploy.yml`) builds and
deploys the static site to GitHub Pages automatically on every push to
`master` — tests run first, so a broken build never goes live. One-time
setup: repo Settings → Pages → Source → **GitHub Actions** (not "Deploy
from a branch"). `vite.config.ts` already sets the right base path
(`/think-in-spanish/`) for the project's GitHub Pages URL
(`aalemany00.github.io/think-in-spanish/`).

`firestore.rules` is **not** part of this workflow — it deploys separately
via the Firebase CLI, run by hand from your own machine (step 4 above),
since it touches your Firebase project, not GitHub. The Cloudflare Worker
(`cf-worker/`) also deploys separately, via `wrangler deploy` from your
own machine — see `cf-worker/README.md`.

## Status

See `LOG.md` for the plans/changes log.
