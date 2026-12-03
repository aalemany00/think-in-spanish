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
needed, since this never gets deployed for real (see "Local-only features"
below for why). If you edit `functions/src/*.ts`, run
`npm run build --prefix functions` before restarting the emulators — the
emulator runs the compiled `functions/lib/`, not the TypeScript source
directly.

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

The app runs fully against the emulators above with zero setup. Firebase
only lets you deploy Cloud Functions or enable Storage on the paid
**Blaze** plan — even though actual usage should stay within the free
tier, it needs a card on file. **Decided 2026-12-03: no card, ever.** So
this deployment covers Auth + Firestore + the static site only (all free,
Spark plan) — Tutor Chat, Shadowing's ElevenLabs voices, and the personal
Library are **local-only by design, permanently**, not a pending step.
See "Local-only features" below for what that means in practice.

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
6. Build and deploy the static site to GitHub Pages — see "Deploy" below.

## Local-only features (Tutor Chat, Shadowing's premium voices, Library)

These three depend on Cloud Functions or Storage, which both require
Blaze. Since that's declined, they only ever work when you run the app
locally against the emulator suite (`npm run emulators` + `npm run dev`,
with your own Groq/ElevenLabs keys in `functions/.secret.local` — see
"Run locally" above) — **never** on the deployed GitHub Pages site. This
isn't a gap to eventually fix; it's the actual, final shape of this
artifact.

- `src/config.ts`'s `CLOUD_FUNCTIONS_LIVE` is `import.meta.env.DEV` — true
  only in a local dev server (where the emulator genuinely backs it),
  automatically `false` in a production build, so Tutor Chat is excluded
  from the nav/home tile entirely on the deployed site instead of shipping
  a dead link. Shadowing needs no such flag — it already falls back to
  browser TTS on any `ttsSpeak` failure, so it works everywhere, just with
  a lower-quality voice outside the emulator. The Library page shows "Not
  uploaded to your account yet" rather than erroring.
- To demo Tutor Chat (e.g. for the portfolio card), run it locally and
  record a screenshot/clip — see `LOG.md`'s 2026-12-03 entries for a real
  transcript already captured this way.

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

**Local-only, like Tutor Chat and the premium voices** (see above) — Storage
requires Blaze, which is declined, so this only ever runs against the
local emulator, never a real deployed bucket:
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
since it touches your Firebase project, not GitHub. `storage.rules` and
`functions/` are never deployed at all — see "Local-only features" above.

## Status

See `LOG.md` for the plans/changes log.
