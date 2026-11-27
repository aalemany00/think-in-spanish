import { describe, expect, it } from 'vitest'
import { computeRoute } from './route.ts'
import type { UserProfile } from '../types.ts'

const profile = { uid: 'u1' } as UserProfile

describe('computeRoute', () => {
  it('sends a signed-out visitor to auth', () => {
    expect(computeRoute(null, null)).toBe('auth')
  })

  it('sends a signed-in user with no saved profile to onboarding', () => {
    expect(computeRoute({ uid: 'u1' }, null)).toBe('onboarding')
  })

  it('sends a signed-in user with a saved profile home', () => {
    expect(computeRoute({ uid: 'u1' }, profile)).toBe('home')
  })
})
