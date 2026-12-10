import { describe, expect, it } from 'vitest'
import { completeImmersion, immersionDue } from './immersion.ts'
import { DAILY_HABITS, LEARNER_STORIES, METHODS } from '../content/immersion.ts'
import type { UserProfile } from '../types.ts'

const baseProfile: UserProfile = {
  uid: 'u1',
  dialect: 'pr',
  level: 'intermediate',
  stage: 'guided',
  motivations: [],
  goals: [],
  focusAreas: [],
  timeCommitment: 'fifteen_to_twenty',
  skillsAtStart: { reading: 3, writing: 2, listening: 2, speaking: 3 },
  proficiencyScore: 35,
  lessonsCompleted: 0,
  completedLessonIds: [],
  completedShadowingIds: [],
  completedCultureIds: [],
  completedTranslationIds: [],
  immersionCompleted: false,
  lessonPerformance: {},
  dialectExampleDecisions: {},
  referenceBookDecisions: {},
  streakCount: 0,
  lastActiveDate: '2026-11-27',
  createdAt: '2026-11-27T00:00:00.000Z',
  updatedAt: '2026-11-27T00:00:00.000Z',
}

describe('Immersion content integrity', () => {
  it('grades every daily habit with a real evidence strength and a source', () => {
    for (const habit of DAILY_HABITS) {
      expect(['strong', 'modest', 'weak', 'anecdote']).toContain(habit.strength)
      expect(habit.summary.trim().length).toBeGreaterThan(0)
      expect(habit.source.trim().length).toBeGreaterThan(0)
    }
  })

  it('has unique habit, method, and story ids', () => {
    expect(new Set(DAILY_HABITS.map((h) => h.id)).size).toBe(DAILY_HABITS.length)
    expect(new Set(METHODS.map((m) => m.id)).size).toBe(METHODS.length)
    expect(new Set(LEARNER_STORIES.map((s) => s.id)).size).toBe(LEARNER_STORIES.length)
  })

  it('gives every method and learner story a real, non-empty source URL or citation', () => {
    for (const method of METHODS) {
      expect(method.source.trim().length).toBeGreaterThan(0)
    }
    for (const story of LEARNER_STORIES) {
      expect(story.url.startsWith('https://')).toBe(true)
    }
  })
})

describe('immersionDue', () => {
  it('is due when not yet completed', () => {
    expect(immersionDue(false)).toBe(true)
  })

  it('is not due once completed', () => {
    expect(immersionDue(true)).toBe(false)
  })
})

describe('completeImmersion', () => {
  const now = new Date('2026-11-27T12:00:00.000Z')

  it('flips the flag and bumps the score by the immersion delta', () => {
    const patch = completeImmersion(baseProfile, now)
    expect(patch.immersionCompleted).toBe(true)
    expect(patch.proficiencyScore).toBe(37)
    expect(patch.stage).toBe('guided')
  })

  it("doesn't double-count a second completion", () => {
    const already = { ...baseProfile, immersionCompleted: true, proficiencyScore: 37 }
    const patch = completeImmersion(already, now)
    expect(patch.proficiencyScore).toBe(37)
  })

  it('can flip guided to open when it crosses the threshold', () => {
    const almostOpen = { ...baseProfile, proficiencyScore: 39 }
    const patch = completeImmersion(almostOpen, now)
    expect(patch.proficiencyScore).toBe(41)
    expect(patch.stage).toBe('open')
  })
})
