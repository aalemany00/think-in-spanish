import { describe, expect, it } from 'vitest'
import { isBookDialectMismatched, needsBookDialectDecision, referenceBookDecision, shouldShowBook } from './referenceBookDecisions.ts'
import type { ReadingRecommendation } from '../content/reference.ts'
import type { UserProfile } from '../types.ts'

const baseProfile: UserProfile = {
  uid: 'u1',
  dialect: 'mx',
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

const prBook: ReadingRecommendation = {
  id: 'cuando-era-puertorriquena',
  title: 'Cuando era puertorriqueña',
  author: 'Esmeralda Santiago',
  level: 'intermediate',
  format: 'memoir',
  dialect: 'pr',
  description: 'Test description.',
}

const neutralBook: ReadingRecommendation = {
  id: 'easy-spanish-reader',
  title: 'Easy Spanish Reader',
  author: 'William T. Tardy',
  level: 'beginner',
  format: 'graded reader',
  description: 'Test description.',
}

describe('referenceBookDecisions', () => {
  it('referenceBookDecision reads undefined when nothing decided, including on a profile predating the field', () => {
    expect(referenceBookDecision(baseProfile, prBook.id)).toBeUndefined()
    const { referenceBookDecisions: _omitted, ...withoutField } = baseProfile
    expect(referenceBookDecision(withoutField as UserProfile, prBook.id)).toBeUndefined()
  })

  it('isBookDialectMismatched is true only for a book tagged with a different dialect than the learner studies', () => {
    expect(isBookDialectMismatched(prBook, baseProfile)).toBe(true)
    expect(isBookDialectMismatched(prBook, { ...baseProfile, dialect: 'pr' })).toBe(false)
    expect(isBookDialectMismatched(neutralBook, baseProfile)).toBe(false)
  })

  it('needsBookDialectDecision is true only for a mismatched, undecided book', () => {
    expect(needsBookDialectDecision(prBook, baseProfile)).toBe(true)
    expect(needsBookDialectDecision(prBook, { ...baseProfile, dialect: 'pr' })).toBe(false)
    expect(needsBookDialectDecision(neutralBook, baseProfile)).toBe(false)
  })

  it('needsBookDialectDecision is false once the learner has decided either way', () => {
    const kept = { ...baseProfile, referenceBookDecisions: { [prBook.id]: 'kept' as const } }
    const removed = { ...baseProfile, referenceBookDecisions: { [prBook.id]: 'removed' as const } }
    expect(needsBookDialectDecision(prBook, kept)).toBe(false)
    expect(needsBookDialectDecision(prBook, removed)).toBe(false)
  })

  it('shouldShowBook is true until the learner removes it, even if mismatched and undecided', () => {
    expect(shouldShowBook(prBook, baseProfile)).toBe(true)
    expect(shouldShowBook(prBook, { ...baseProfile, referenceBookDecisions: { [prBook.id]: 'kept' } })).toBe(true)
    expect(shouldShowBook(prBook, { ...baseProfile, referenceBookDecisions: { [prBook.id]: 'removed' } })).toBe(false)
  })

  it('a neutral, untagged book is never mismatched regardless of dialect', () => {
    expect(isBookDialectMismatched(neutralBook, { ...baseProfile, dialect: 'pr' })).toBe(false)
    expect(needsBookDialectDecision(neutralBook, { ...baseProfile, dialect: 'es' })).toBe(false)
  })
})
