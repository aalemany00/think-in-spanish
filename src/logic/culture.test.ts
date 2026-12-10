import { describe, expect, it } from 'vitest'
import { completeCulture, nextCultureEntry } from './culture.ts'
import { CULTURE_ENTRIES, cultureEntryForDialect } from '../content/culture.ts'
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

describe('CULTURE_ENTRIES content integrity', () => {
  it('has one entry per deep-tier dialect, no duplicates', () => {
    const dialects = CULTURE_ENTRIES.map((e) => e.dialect)
    expect(new Set(dialects).size).toBe(dialects.length)
    expect(dialects.sort()).toEqual(['es', 'mx', 'pr'])
  })

  it('has non-empty history, phrases, reflection prompt, and sources for every entry', () => {
    for (const entry of CULTURE_ENTRIES) {
      expect(entry.history.length).toBeGreaterThan(0)
      for (const section of entry.history) {
        expect(section.heading.trim().length).toBeGreaterThan(0)
        expect(section.text.trim().length).toBeGreaterThan(0)
      }
      expect(entry.phrases.length).toBeGreaterThan(0)
      for (const phrase of entry.phrases) {
        expect(phrase.spanish.trim().length).toBeGreaterThan(0)
        expect(phrase.english.trim().length).toBeGreaterThan(0)
      }
      expect(entry.reflectionPrompt.trim().length).toBeGreaterThan(0)
      expect(entry.sources.length).toBeGreaterThan(0)
    }
  })
})

describe('cultureEntryForDialect', () => {
  it('finds a deep-tier dialect entry', () => {
    expect(cultureEntryForDialect('mx')?.dialect).toBe('mx')
  })

  it("returns null for a 'light' tier dialect with no researched content yet", () => {
    expect(cultureEntryForDialect('ar')).toBeNull()
  })
})

describe('nextCultureEntry', () => {
  it('returns the entry when the dialect has one and it is not yet completed', () => {
    const entry = cultureEntryForDialect('pr')
    expect(nextCultureEntry(entry, [])?.dialect).toBe('pr')
  })

  it('returns null once that dialect is completed', () => {
    const entry = cultureEntryForDialect('pr')
    expect(nextCultureEntry(entry, ['pr'])).toBeNull()
  })

  it('returns null when the dialect has no entry at all', () => {
    expect(nextCultureEntry(null, [])).toBeNull()
  })
})

describe('completeCulture', () => {
  const now = new Date('2026-11-27T12:00:00.000Z')

  it('adds the dialect id and bumps the score by the culture delta', () => {
    const patch = completeCulture(baseProfile, 'pr', now)
    expect(patch.completedCultureIds).toEqual(['pr'])
    expect(patch.proficiencyScore).toBe(37)
    expect(patch.stage).toBe('guided')
  })

  it("doesn't double-count a dialect completed twice", () => {
    const already = { ...baseProfile, completedCultureIds: ['pr'], proficiencyScore: 37 }
    const patch = completeCulture(already, 'pr', now)
    expect(patch.completedCultureIds).toEqual(['pr'])
    expect(patch.proficiencyScore).toBe(37)
  })

  it('can flip guided to open when it crosses the threshold', () => {
    const almostOpen = { ...baseProfile, proficiencyScore: 39 }
    const patch = completeCulture(almostOpen, 'pr', now)
    expect(patch.proficiencyScore).toBe(41)
    expect(patch.stage).toBe('open')
  })
})
