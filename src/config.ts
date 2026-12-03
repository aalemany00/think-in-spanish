/**
 * Decided 2026-12-03: Tutor Chat is local-only, permanently — not a
 * "Phase 2, coming later" placeholder. Cloud Functions (`tutorTurn`,
 * `ttsSpeak`) only deploy on Firebase's paid Blaze plan, and Adrian doesn't
 * want a card on file. The deployed site (GitHub Pages) will never have a
 * real `functions/` backend behind it. Locally, `npm run emulators` runs
 * the real Functions emulator with a real Groq key (see README), so Tutor
 * Chat genuinely works there — this flag just needs to track dev vs. a
 * production build, not a manual on/off switch waiting for a deploy that
 * isn't going to happen.
 *
 * Shadowing doesn't need this flag: it already falls back to browser TTS
 * when `ttsSpeak` fails for any reason (see src/ui/shadowing.ts), so it
 * works everywhere, just with a lower-quality voice outside the emulator.
 * Tutor Chat has no such fallback — without this flag it would show a raw
 * SDK error on the deployed site instead of an honest "not available here"
 * state.
 */
export const CLOUD_FUNCTIONS_LIVE = import.meta.env.DEV
