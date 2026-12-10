import { describe, expect, it } from 'vitest'
import { completeShadowing, nextShadowingPhrase } from './shadowing.ts'
import { SHADOWING_PHRASES, shadowingPhrasesForDialect } from '../content/shadowing.ts'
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

describe('SHADOWING_PHRASES content integrity', () => {
  it('has unique ids', () => {
    const ids = SHADOWING_PHRASES.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has non-empty spanish and english for every phrase', () => {
    for (const phrase of SHADOWING_PHRASES) {
      expect(phrase.spanish.trim().length).toBeGreaterThan(0)
      expect(phrase.english.trim().length).toBeGreaterThan(0)
    }
  })
})

describe('shadowingPhrasesForDialect', () => {
  it('gives Puerto Rico the shared phrases plus its own dialect-flavor ones', () => {
    const prPhrases = shadowingPhrasesForDialect('pr')
    expect(prPhrases.length).toBe(SHADOWING_PHRASES.length)
  })

  it("gives a 'light' tier dialect only the shared phrases", () => {
    const arPhrases = shadowingPhrasesForDialect('ar')
    expect(arPhrases.every((p) => p.scope === 'shared')).toBe(true)
    expect(arPhrases.length).toBeLessThan(SHADOWING_PHRASES.length)
  })
})

describe('nextShadowingPhrase', () => {
  it('returns the first phrase when nothing is completed', () => {
    const available = shadowingPhrasesForDialect('pr')
    expect(nextShadowingPhrase(available, [])?.id).toBe('como-estas')
  })

  it('skips completed phrases in order', () => {
    const available = shadowingPhrasesForDialect('pr')
    expect(nextShadowingPhrase(available, ['como-estas'])?.id).toBe('buenos-dias-durmio')
  })

  it('returns null once every available phrase is completed', () => {
    const available = shadowingPhrasesForDialect('pr')
    expect(nextShadowingPhrase(available, available.map((p) => p.id))).toBeNull()
  })
})

describe('completeShadowing', () => {
  const now = new Date('2026-11-27T12:00:00.000Z')

  it('adds the phrase id and bumps the score by the shadowing delta', () => {
    const patch = completeShadowing(baseProfile, 'como-estas', now)
    expect(patch.completedShadowingIds).toEqual(['como-estas'])
    expect(patch.proficiencyScore).toBe(38)
    expect(patch.stage).toBe('guided')
  })

  it("doesn't double-count a phrase completed twice", () => {
    const already = { ...baseProfile, completedShadowingIds: ['como-estas'], proficiencyScore: 38 }
    const patch = completeShadowing(already, 'como-estas', now)
    expect(patch.completedShadowingIds).toEqual(['como-estas'])
    expect(patch.proficiencyScore).toBe(38)
  })
})
