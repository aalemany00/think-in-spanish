import { describe, expect, it } from 'vitest'
import type { OnboardingAnswers } from '../types.ts'
import { computeInitialProfile } from './onboarding.ts'

const now = new Date('2026-11-27T12:00:00.000Z')

const base: OnboardingAnswers = {
  dialectGoal: 'mx',
  motivations: ['conversation'],
  skills: { reading: 0, writing: 0, listening: 0, speaking: 0 },
  goals: ['hold_conversation'],
  struggles: ['confidence'],
  timeCommitment: 'fifteen_to_twenty',
}

describe('computeInitialProfile', () => {
  it('starts a true beginner in guided mode at a zero score', () => {
    const profile = computeInitialProfile('u1', base, now)
    expect(profile.level).toBe('beginner')
    expect(profile.proficiencyScore).toBe(0)
    expect(profile.stage).toBe('guided')
  })

  it("seeds a false beginner (Adrian's own case) above zero but still guided", () => {
    const profile = computeInitialProfile(
      'u2',
      {
        ...base,
        dialectGoal: 'pr',
        motivations: ['family'],
        skills: { reading: 2, writing: 2, listening: 1, speaking: 0 },
      },
      now,
    )
    expect(profile.level).toBe('false_beginner')
    expect(profile.proficiencyScore).toBeGreaterThan(0)
    expect(profile.stage).toBe('guided')
    expect(profile.dialect).toBe('pr')
  })

  it('drops a uniformly high-skill learner straight into open mode', () => {
    const profile = computeInitialProfile(
      'u3',
      {
        ...base,
        dialectGoal: 'es',
        motivations: ['media'],
        skills: { reading: 4, writing: 4, listening: 4, speaking: 4 },
      },
      now,
    )
    expect(profile.level).toBe('advanced')
    expect(profile.stage).toBe('open')
  })

  it('carries goals, struggles, and time commitment through onto the profile untouched', () => {
    const profile = computeInitialProfile(
      'u4',
      {
        ...base,
        dialectGoal: 'pr',
        motivations: ['family', 'media'],
        goals: ['connect_with_family', 'understand_media'],
        struggles: ['freeze_speaking', 'vocab_gaps'],
        timeCommitment: 'thirty_plus',
      },
      now,
    )
    expect(profile.uid).toBe('u4')
    expect(profile.motivations).toEqual(['family', 'media'])
    expect(profile.goals).toEqual(['connect_with_family', 'understand_media'])
    expect(profile.focusAreas).toEqual(['freeze_speaking', 'vocab_gaps'])
    expect(profile.timeCommitment).toBe('thirty_plus')
    expect(profile.skillsAtStart).toEqual(base.skills)
    expect(profile.lessonsCompleted).toBe(0)
    expect(profile.streakCount).toBe(0)
    expect(profile.lastActiveDate).toBe('2026-11-27')
  })

  it('carries the free-text "other" details through onto the profile — nothing typed gets dropped', () => {
    const profile = computeInitialProfile(
      'u5',
      {
        ...base,
        motivations: ['other'],
        motivationOther: 'Want to watch telenovelas without subtitles',
        goals: ['other'],
        goalOther: 'Pass a heritage-speaker placement exam',
        struggles: ['other'],
        struggleOther: 'Mixing up preterite and imperfect',
      },
      now,
    )
    expect(profile.motivationOther).toBe('Want to watch telenovelas without subtitles')
    expect(profile.goalOther).toBe('Pass a heritage-speaker placement exam')
    expect(profile.struggleOther).toBe('Mixing up preterite and imperfect')
  })
})
