import type { UserProfile } from '../types.ts'

export type AppRoute = 'auth' | 'onboarding' | 'home'

/**
 * Pure routing decision, independent of Firebase, so it's testable without
 * a real or emulated backend: no signed-in user -> auth screen; signed in
 * but no saved profile yet -> onboarding; otherwise -> home.
 */
export function computeRoute(user: { uid: string } | null, profile: UserProfile | null): AppRoute {
  if (!user) return 'auth'
  if (!profile) return 'onboarding'
  return 'home'
}
