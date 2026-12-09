import { auth } from '../firebase.ts'
import { WORKER_URL } from '../config.ts'

/** Replaces `httpsCallable` now that the backend is a plain Cloudflare Worker endpoint, not a Firebase Callable Function — see CLAUDE.md "Card-free deployment". Every call site here only runs once a learner is signed in (same assumption the rest of the app already makes once past `computeRoute`), so `auth.currentUser` is always set in practice. */
export async function callWorker<TResponse>(path: string, body: unknown): Promise<TResponse> {
  const user = auth.currentUser
  if (!user) throw new Error('Sign in required.')
  const token = await user.getIdToken()
  const response = await fetch(`${WORKER_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })
  const data = await response.json()
  if (!response.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `Request to ${path} failed (${response.status}).`)
  }
  return data as TResponse
}
