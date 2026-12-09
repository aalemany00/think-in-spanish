/**
 * The Cloudflare Worker relay's base URL (see `cf-worker/` and CLAUDE.md
 * "Card-free deployment") — replaces the Firebase Cloud Functions this
 * project used before 2026-12-09. Unlike Cloud Functions (which need the
 * paid Blaze plan, which Adrian has ruled out — "no card, ever"), this
 * relay is genuinely live on the deployed GitHub Pages site, not a
 * dev-only feature: Tutor Chat, Shadowing's real voices, and the
 * book-reading features all work there now.
 *
 * In dev, `npm run dev` (in `cf-worker/`) runs `wrangler dev` on its
 * default port, 8787. In production, this is the real URL `wrangler
 * deploy` printed on 2026-12-09, Adrian's own Cloudflare subdomain.
 */
export const WORKER_URL = import.meta.env.DEV
  ? 'http://127.0.0.1:8787'
  : 'https://think-in-spanish-relay.adrian-alemany2-ae1.workers.dev'
