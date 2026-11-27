import { describe, expect, it } from 'vitest'
import { computeInitialProfile } from './onboarding.ts'

describe('computeInitialProfile', () => {
  const now = new Date('2026-11-27T12:00:00.000Z')

  it('starts a true beginner in guided mode at a zero score', () => {
    const profile = computeInitialProfile(
      'u1',
      { priorExposure: 'beginner', dialectGoal: 'mx', motivations: ['conversation'] },
      now,
    )
    expect(profile.proficiencyScore).toBe(0)
    expect(profile.stage).toBe('guided')
  })

  it("seeds a false beginner (Adrian's own case) above zero but still guided", () => {
    const profile = computeInitialProfile(
      'u2',
      { priorExposure: 'false_beginner', dialectGoal: 'pr', motivations: ['family'] },
      now,
    )
    expect(profile.proficiencyScore).toBeGreaterThan(0)
    expect(profile.stage).toBe('guided')
    expect(profile.dialect).toBe('pr')
  })

  it('drops a self-reported advanced learner straight into open mode', () => {
    const profile = computeInitialProfile(
      'u3',
      { priorExposure: 'advanced', dialectGoal: 'es', motivations: ['media'] },
      now,
    )
    expect(profile.stage).toBe('open')
  })

  it('carries the onboarding answers through untouched', () => {
    const profile = computeInitialProfile(
      'u4',
      { priorExposure: 'intermediate', dialectGoal: 'pr', motivations: ['family', 'media'] },
      now,
    )
    expect(profile.uid).toBe('u4')
    expect(profile.motivations).toEqual(['family', 'media'])
    expect(profile.lessonsCompleted).toBe(0)
    expect(profile.streakCount).toBe(0)
    expect(profile.lastActiveDate).toBe('2026-11-27')
  })
})
