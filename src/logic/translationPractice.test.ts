import { describe, expect, it } from 'vitest'
import { completeTranslation, nextTranslationItem } from './translationPractice.ts'
import { TRANSLATION_ITEMS, translationItemsForDialect } from '../content/translationPractice.ts'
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

describe('TRANSLATION_ITEMS content integrity', () => {
  it('has unique ids', () => {
    const ids = TRANSLATION_ITEMS.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has non-empty topic and spanish text for every item', () => {
    for (const item of TRANSLATION_ITEMS) {
      expect(item.topic.trim().length).toBeGreaterThan(0)
      expect(item.spanish.trim().length).toBeGreaterThan(0)
    }
  })
})

describe('translationItemsForDialect', () => {
  it('gives Puerto Rico the shared items plus its own dialect-flavor ones', () => {
    const prItems = translationItemsForDialect('pr')
    expect(prItems.length).toBe(4) // 2 shared + 2 pr
  })

  it("gives a 'light' tier dialect only the shared items", () => {
    const arItems = translationItemsForDialect('ar')
    expect(arItems.every((item) => item.scope === 'shared')).toBe(true)
    expect(arItems.length).toBeLessThan(TRANSLATION_ITEMS.length)
  })
})

describe('nextTranslationItem', () => {
  it('returns the first item when nothing is completed', () => {
    const available = translationItemsForDialect('pr')
    expect(nextTranslationItem(available, [])?.id).toBe('familia-cena')
  })

  it('skips completed items in order', () => {
    const available = translationItemsForDialect('pr')
    expect(nextTranslationItem(available, ['familia-cena'])?.id).toBe('rutina-manana')
  })

  it('returns null once every available item is completed', () => {
    const available = translationItemsForDialect('pr')
    expect(nextTranslationItem(available, available.map((item) => item.id))).toBeNull()
  })
})

describe('completeTranslation', () => {
  const now = new Date('2026-11-27T12:00:00.000Z')

  it('adds the item id and bumps the score by the translation delta', () => {
    const patch = completeTranslation(baseProfile, 'familia-cena', now)
    expect(patch.completedTranslationIds).toEqual(['familia-cena'])
    expect(patch.proficiencyScore).toBe(38)
    expect(patch.stage).toBe('guided')
  })

  it("doesn't double-count an item completed twice", () => {
    const already = { ...baseProfile, completedTranslationIds: ['familia-cena'], proficiencyScore: 38 }
    const patch = completeTranslation(already, 'familia-cena', now)
    expect(patch.completedTranslationIds).toEqual(['familia-cena'])
    expect(patch.proficiencyScore).toBe(38)
  })
})
