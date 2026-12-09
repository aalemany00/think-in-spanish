import { createRemoteJWKSet, jwtVerify, decodeJwt } from 'jose'

export interface Env {
  FIREBASE_PROJECT_ID: string
  ENVIRONMENT: 'production' | 'development'
  GROQ_API_KEY: string
  ELEVENLABS_API_KEY: string
  ELEVENLABS_VOICE_IDS: string
}

const GOOGLE_JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'

// Verified once per Worker instance, reused across requests on the same
// isolate — createRemoteJWKSet caches the key set and handles rotation
// internally, so this doesn't refetch on every call.
let jwks: ReturnType<typeof createRemoteJWKSet> | null = null

/**
 * Verifies a Firebase Auth ID token and returns the caller's uid, or null if
 * it's missing/invalid/expired. Real signature verification against Google's
 * public JWKS in production (no Firebase Admin SDK needed — this is standard
 * library-agnostic JWT verification, same trust boundary Firestore/Storage
 * security rules already rely on, just re-implemented here since Admin SDK
 * is Node-only and this runs on Workers' V8 isolate runtime instead).
 *
 * In local dev (`wrangler dev` against the Auth emulator), the emulator
 * issues unsigned tokens — the same "don't verify a signature that was
 * never meant to be checked" trust model src/firebase.ts's own
 * `import.meta.env.DEV` split already uses for emulator vs. production.
 */
export async function verifyFirebaseToken(authHeader: string | null, env: Env): Promise<string | null> {
  if (!authHeader?.startsWith('Bearer ')) return null
  const token = authHeader.slice('Bearer '.length).trim()
  if (!token) return null

  if (env.ENVIRONMENT === 'development') {
    try {
      const payload = decodeJwt(token)
      if (typeof payload.exp === 'number' && payload.exp * 1000 < Date.now()) return null
      const uid = (payload.user_id as string | undefined) ?? (payload.sub as string | undefined)
      return uid ?? null
    } catch {
      return null
    }
  }

  try {
    jwks ??= createRemoteJWKSet(new URL(GOOGLE_JWKS_URL))
    const { payload } = await jwtVerify(token, jwks, {
      issuer: `https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}`,
      audience: env.FIREBASE_PROJECT_ID,
    })
    return typeof payload.sub === 'string' ? payload.sub : null
  } catch {
    return null
  }
}
