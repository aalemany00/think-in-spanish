# Think in Spanish

A Spanish-learning site: reading, writing, and speaking practice, a dialect
picker covering every Spanish-speaking country, spaced repetition built from
your own mistakes, and a toggleable AI tutor. See `CLAUDE.md` for the design
reasoning and architecture.

## Run locally against the Firebase emulators (no real account needed)

```bash
npm install
npm run emulators   # separate terminal — Auth + Firestore + Storage, local only
npm run dev
```

`src/firebase.ts` points at the emulators automatically in dev mode (the
`projectId` is a "demo-" id, which the emulators run with no real Firebase
project, no login, and no billing). Sign up with any email/password and
you're in — the onboarding wizard writes a real profile to the *local*
Firestore emulator.

To try the tutor chat locally, get a free [Groq](https://console.groq.com/)
API key, then put it in `functions/.secret.local` (gitignored, never
committed):

```
GROQ_API_KEY=your-key-here
```

The Functions emulator (started by `npm run emulators`, alongside Auth and
Firestore) picks this up automatically — no `firebase functions:secrets:set`
needed for local dev, that's only for a real deployment (see below). If you
edit `functions/src/*.ts`, run `npm run build --prefix functions` before
restarting the emulators — the emulator runs the compiled `functions/lib/`,
not the TypeScript source directly.

To try shadowing's higher-quality voice locally, get a free
[ElevenLabs](https://elevenlabs.io/) API key, then add one or more voices
per dialect you want covered — every dialect gets its own voice(s), not
one generic "Spanish" voice for everything.

**Important — free-tier limitation, found the hard way:** ElevenLabs'
[Voice Library](https://elevenlabs.io/app/voice-library) (the
shared/community voices you browse and "Add to my voices") is **not
usable via the API on the free tier**, even once a voice is added —
confirmed against
[their own docs](https://elevenlabs.io/docs/overview/capabilities/voices)
and a real `402 paid_plan_required` response. Free-tier API access only
works with:
- ElevenLabs' own ~22 **premade** voices (always in your account, no
  setup — e.g. `Sarah`, `George`, `Charlie`; English-accented, no real
  Spanish accent, but genuinely different voices/people), or
- a voice you create yourself with **Voice Design** (Voice Creation →
  Voice Design — type a description like "warm, friendly, middle-aged
  Puerto Rican man" plus a Spanish preview line, and it generates a
  voice in your own account). **Free tier caps this at 3 voices, ever**
  — plan which dialects matter most before using them up.

1. Pick a mix: a Voice Design voice per deep-tier dialect for a real
   accent, plus a couple of premade voices per dialect for variety (so
   it isn't always the same person). Suggested Voice Design prompts —
   not every dialect needs one, a dialect with no voice yet just falls
   back to your browser's voice:

   | Dialect | Suggested accent prompt | | Dialect | Suggested accent prompt |
   |---|---|---|---|---|
   | `ar` Argentina | Argentinian | | `ni` Nicaragua | Nicaraguan |
   | `bo` Bolivia | Bolivian | | `pa` Panama | Panamanian |
   | `cl` Chile | Chilean | | `py` Paraguay | Paraguayan |
   | `co` Colombia | Colombian | | `pe` Peru | Peruvian |
   | `cr` Costa Rica | Costa Rican | | `pr` Puerto Rico | Puerto Rican |
   | `cu` Cuba | Cuban | | `es` Spain | Castilian / Peninsular |
   | `do` Dominican Rep. | Dominican | | `uy` Uruguay | Uruguayan |
   | `ec` Ecuador | Ecuadorian | | `ve` Venezuela | Venezuelan |
   | `sv` El Salvador | Salvadoran | | `gq` Eq. Guinea | (unlikely to exist) |
   | `gt` Guatemala | Guatemalan | | `mx` Mexico | Mexican |
   | `hn` Honduras | Honduran | | | |

2. Open "My Voices" in your ElevenLabs dashboard (My Voices tab, not
   Explore) and copy each voice's id — "⋮" → "Copy voice ID".
3. Add it to `functions/.secret.local` — `ELEVENLABS_VOICE_IDS` is one
   JSON object mapping dialect id → **a voice id, or an array of voice
   ids** for multiple speakers per dialect:
   ```
   GROQ_API_KEY=your-groq-key-here
   ELEVENLABS_API_KEY=your-elevenlabs-key-here
   ELEVENLABS_VOICE_IDS={"pr":["voice-id-1","voice-id-2"],"mx":"single-voice-id"}
   ```
   When a dialect has several ids, which one plays for a given phrase is
   picked deterministically from the phrase's text (same phrase always
   sounds like the same speaker; different phrases spread across the
   dialect's voices) — see `pickVoiceId` in `functions/src/tts.ts`. Add
   dialects to that JSON object as you go — you don't need all 21 at
   once. Restart the emulators after editing `.secret.local` (it's only
   read at startup).

Without any of this, shadowing still works — it falls back to your
browser's built-in voice (robotic, but functional) and says so on screen.

**If the tutor fails with a TLS/certificate error** (`unable to verify the
first certificate`) instead of a real reply: this machine's network (some
antivirus/corporate setups do this) re-signs HTTPS traffic with a
certificate Node's bundled CA list doesn't trust, even though Windows
itself does. Fix: set `NODE_OPTIONS=--use-system-ca` before starting the
emulators —
```powershell
$env:NODE_OPTIONS = '--use-system-ca'; npm run emulators
```
— so Node falls back to the OS's trust store. (This is a local-dev-only
concern; Firebase's own servers don't sit behind this kind of network, so
a real deployment shouldn't need it.)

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
2. Enable **Authentication** (Email/Password), **Firestore Database**
   (production mode), and **Storage** (needed only for the personal
   textbook library below — skip it if you don't want that feature).
3. Replace the placeholder values in `src/firebase.ts` with your real
   project's config, and remove the `if (import.meta.env.DEV)` emulator
   block (or leave it — it only runs in dev builds).
4. Deploy `firestore.rules` and `storage.rules` (Firebase console → Rules
   for each product, or `firebase deploy --only firestore:rules,storage`
   with the Firebase CLI).
5. Put your project's id in `.firebaserc`.
6. For the AI tutor: get a free [Groq](https://console.groq.com/) API key,
   then `cd functions && npm install` and set the secret:
   ```bash
   firebase functions:secrets:set GROQ_API_KEY
   ```
   Deploy with `firebase deploy --only functions`. The key never reaches the
   browser — the client calls the `tutorTurn` Cloud Function, which calls Groq.
7. For shadowing's higher-quality voices: get a free
   [ElevenLabs](https://elevenlabs.io/) key and your dialect→voice JSON
   (see above), then:
   ```bash
   firebase functions:secrets:set ELEVENLABS_API_KEY
   firebase functions:secrets:set ELEVENLABS_VOICE_IDS
   ```
   (paste the whole JSON object as the secret's value). Not actually
   sensitive, just account-specific — stored as a secret anyway so it
   resolves the same way as the key.
8. (Optional, later) A Google AI Studio key if you want to opt in to the
   higher-quality Gemini mode.

## Personal textbook library (optional, your own files only)

The in-app Library page (`src/ui/library.ts`) reads real textbooks, graded
readers, and research essays from Firebase Storage — scoped to your own
uid by `storage.rules`, the same per-user-isolation pattern `firestore.rules`
already uses. Nothing it reads is ever committed to this repo: the actual
files live only in `resources/textbooks/` and `resources/puerto-rico-diaspora/`
locally (gitignored — see each folder's own README), and in your own
Storage bucket once uploaded. The catalog of what's expected to be there
lives in `src/content/library.ts`; `scripts/uploadLibrary.mjs` walks those
two local folders and uploads whatever it finds.

**Try it against the local emulator first** (no real Firebase project
needed, nothing leaves your machine):
```bash
npm run emulators   # if not already running
```
Make sure you have a test account — sign up through the app itself, or
"Add user" directly in the emulator's own Auth UI at
`http://127.0.0.1:4000/auth` — then, in a new terminal (leave the emulators
running):
```powershell
$env:LIBRARY_UPLOAD_EMAIL = 'test@thinkinspanish.local'
$env:LIBRARY_UPLOAD_PASSWORD = 'Testing123!'
npm run upload-library -- --emulator
```
(the script signs in with these, same as the app would — it needs a real
session because `storage.rules` requires one, even on the emulator).
Reload the app and open Library — each "Open" button should now resolve to
a real file instead of showing "Not uploaded to your account yet."

**For your real, deployed account**, once you've completed the real-deployment
steps above: set the six `FIREBASE_*` config env vars (same six values as
`src/firebase.ts`) plus `LIBRARY_UPLOAD_EMAIL`/`LIBRARY_UPLOAD_PASSWORD` for
your own account in your own shell (never commit these), then:
```bash
npm run upload-library
```
It signs in exactly like the app does, so `storage.rules`' per-uid check
applies the same way — your files land under your own account automatically,
nobody else's.

## Deploy

Push to a GitHub repo and enable GitHub Pages for the built site, same as
the other artifacts. `firestore.rules`, `storage.rules`, and `functions/`
deploy separately via the Firebase CLI (step 4 and step 6 above).

## Status

See `LOG.md` for the plans/changes log.
