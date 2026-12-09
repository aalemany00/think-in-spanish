import { verifyFirebaseToken, type Env } from './auth'
import { handleTutorTurn } from './tutorTurn'
import { handleTtsSpeak } from './ttsSpeak'
import { handleAnalyzeBook } from './analyzeBook'
import { handleRecommendTopicReading } from './recommendTopicReading'

// Known origins only, not a wildcard — this relay holds real API keys
// behind it, so even though every route also requires a valid Firebase ID
// token, there's no reason to let an arbitrary page's script read a
// response from here. Add a new origin here if the deployed site ever
// moves (see vite.config.ts's `base` for the GitHub Pages path).
const ALLOWED_ORIGINS = new Set([
  'https://aalemany00.github.io',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])

function corsHeaders(origin: string | null): HeadersInit {
  const allowed = origin && ALLOWED_ORIGINS.has(origin) ? origin : ''
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    Vary: 'Origin',
  }
}

const ROUTES: Record<string, (request: Request, env: Env) => Promise<Response>> = {
  '/tutorTurn': handleTutorTurn,
  '/ttsSpeak': handleTtsSpeak,
  '/analyzeBook': handleAnalyzeBook,
  '/recommendTopicReading': handleRecommendTopicReading,
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin')
    const cors = corsHeaders(origin)

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: cors })
    }

    const url = new URL(request.url)
    const handler = ROUTES[url.pathname]
    if (!handler || request.method !== 'POST') {
      return new Response('Not found', { status: 404, headers: cors })
    }

    // Same gate every one of these calls had as a Firebase Callable
    // Function (`if (!request.auth) throw unauthenticated`) — re-implemented
    // here since this relay isn't a Firebase Callable anymore, just a plain
    // HTTP endpoint any script could otherwise hit directly.
    const uid = await verifyFirebaseToken(request.headers.get('Authorization'), env)
    if (!uid) {
      return Response.json({ error: 'Sign in required.' }, { status: 401, headers: cors })
    }

    try {
      const response = await handler(request, env)
      const merged = new Headers(response.headers)
      for (const [key, value] of Object.entries(cors)) merged.set(key, value)
      return new Response(response.body, { status: response.status, headers: merged })
    } catch (err) {
      return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500, headers: cors })
    }
  },
}
