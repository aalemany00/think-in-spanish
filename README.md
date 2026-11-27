# Think in Spanish

A Spanish-learning site: reading, writing, and speaking practice, a dialect
picker covering every Spanish-speaking country, spaced repetition built from
your own mistakes, and a toggleable AI tutor. See `CLAUDE.md` for the design
reasoning and architecture.

## Run locally

```bash
npm install
npm run dev
```

## Test the backend logic

```bash
npm test
```

Runs the deterministic, model-free logic: SRS scheduling (SM-2), onboarding
seeding, and the guided→open stage progression.

## Setup (one-time, do this yourself)

The UI still doesn't call any of this yet (no sign-in screen, no tutor chat
UI) — this is what the backend pieces already in the repo need once it does:

1. Create a free [Firebase](https://firebase.google.com/) project.
2. Enable **Authentication** (Email/Password) and **Firestore Database**
   (production mode).
3. Copy your Firebase web app config into `src/firebase.ts` (see the
   placeholder in that file).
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
