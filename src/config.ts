/**
 * Phase 1 of going live ships Auth + Firestore + Storage + static hosting
 * only — all free (Spark plan), no billing. Tutor Chat and Shadowing's
 * ElevenLabs voices are backed by Cloud Functions, which Firebase only lets
 * you deploy on the paid Blaze plan (even though actual usage should stay
 * within the free tier). Flip this to `true` once Blaze is enabled and
 * `firebase deploy --only functions` has actually been run — see README
 * "Setup for a real deployment," step 6.
 *
 * Shadowing doesn't need this flag: it already falls back to browser TTS
 * when `ttsSpeak` fails for any reason (see src/ui/shadowing.ts), so it
 * works, just with a lower-quality voice, whether or not functions are
 * deployed. Tutor Chat has no such fallback — without this flag it would
 * show a raw SDK error instead of an honest "not live yet" state.
 */
export const CLOUD_FUNCTIONS_LIVE = false
