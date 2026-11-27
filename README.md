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

## Test the backend logic

```bash
npm test
```

Runs the deterministic, model-free logic: SRS scheduling (SM-2), onboarding
seeding, the guided→open stage progression, and routing.

## Setup for a real deployment (one-time, do this yourself)

The app runs fully against the emulators above with zero setup. To actually
deploy it for real people to use:

1. Create a free [Firebase](https://firebase.google.com/) project.
2. Enable **Authentication** (Email/Password) and **Firestore Database**
   (production mode).
3. Replace the placeholder values in `src/firebase.ts` with your real
   project's config, and remove the `if (import.meta.env.DEV)` emulator
   block (or leave it — it only runs in dev builds).
4. Deploy `firestore.rules` (Firebase console → Firestore → Rules, or
   `firebase deploy --only firestore:rules` with the Firebase CLI).
5. Put your project's id in `.firebaserc`.
6. For the AI tutor: get a free [Groq](https://console.groq.com/) API key,
   then `cd functions && npm install` and set the secret:
   ```bash
   firebase functions:secrets:set GROQ_API_KEY
   ```
   Deploy with `firebase deploy --only functions`. The key never reaches the
   browser — the client calls the `tutorTurn` Cloud Function, which calls Groq.
7. (Optional, later) A Google AI Studio key if you want to opt in to the
   higher-quality Gemini mode.

## Deploy

Push to a GitHub repo and enable GitHub Pages for the built site, same as
the other artifacts. `firestore.rules` and `functions/` deploy separately
via the Firebase CLI (step 6 above).

## Status

See `LOG.md` for the plans/changes log.
