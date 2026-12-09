# think-in-spanish relay (Cloudflare Worker)

Replaces the old Firebase Cloud Functions (`functions/`, now removed) as the
thin, secret-holding relay between the browser and Groq/ElevenLabs. Moved
here specifically so the deployed GitHub Pages site can use Tutor Chat,
Shadowing's real voices, and the book-reading features — Firebase Cloud
Functions/Storage both require the paid Blaze plan, which this project
deliberately avoids ("no card, ever" — see root `CLAUDE.md`). Cloudflare
Workers' free tier needs no card at all.

This Worker never touches a book's file or any persistent storage — it's
purely: verify the caller's real Firebase ID token, build a prompt from
whatever the browser already computed, call Groq/ElevenLabs, return the
result. All PDF extraction, OCR, and chapter-outline detection run in the
browser (`src/logic/bookText.ts` etc.) before anything reaches this Worker.

## One-time setup (Adrian's own Cloudflare account)

1. Create a free Cloudflare account at <https://dash.cloudflare.com/sign-up>
   if you don't have one (no card required for Workers).
2. `cd cf-worker && npm install`
3. `npx wrangler login` — opens a browser to authorize the CLI against your
   account.
4. Set the real secrets (never committed):
   ```
   npx wrangler secret put GROQ_API_KEY
   npx wrangler secret put ELEVENLABS_API_KEY
   npx wrangler secret put ELEVENLABS_VOICE_IDS
   ```
   (Same values as the old `functions/.secret.local` — see root README for
   where those come from.)
5. `npm run deploy` — publishes to `https://think-in-spanish-relay.<your-subdomain>.workers.dev`.
   Put that URL in `src/config.ts`'s `WORKER_URL` on the client.

## Local development

`npm run dev` (from this directory) runs `wrangler dev` against the
`development` environment in `wrangler.toml`, which trusts the Firebase
Auth emulator's unsigned tokens instead of verifying a real signature (see
`src/auth.ts`). Create a gitignored `.dev.vars` file here with the same
three secrets above for local testing:

```
GROQ_API_KEY=...
ELEVENLABS_API_KEY=...
ELEVENLABS_VOICE_IDS={"pr":["..."], ...}
```

Run this alongside `npm run dev` (Vite) and `firebase emulators:start
--only auth,firestore` (Auth + Firestore only now — Storage/Functions
emulators are no longer needed) from the repo root.
