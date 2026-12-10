import { describe, expect, it } from 'vitest'
import { exampleDecision, isExampleDialectMismatched, needsDialectDecision, shouldShowExample } from './dialectExamples.ts'
import type { RealWorldExample } from '../content/lessons.ts'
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

const prExample: RealWorldExample = {
  sourceDialect: 'pr',
  sourceNote: 'Test source note.',
  es: 'Prueba.',
  en: 'Test.',
}

describe('dialectExamples', () => {
  it('exampleDecision reads undefined when nothing decided, including on a profile predating the field', () => {
    expect(exampleDecision(baseProfile, 'some-lesson')).toBeUndefined()
    const { dialectExampleDecisions: _omitted, ...withoutField } = baseProfile
    expect(exampleDecision(withoutField as UserProfile, 'some-lesson')).toBeUndefined()
  })

  it('isExampleDialectMismatched is true when the example is sourced from a different dialect than the learner studies', () => {
    expect(isExampleDialectMismatched(prExample, baseProfile)).toBe(true)
    expect(isExampleDialectMismatched(prExample, { ...baseProfile, dialect: 'pr' })).toBe(false)
  })

  it('needsDialectDecision is true only for a mismatched, undecided example', () => {
    expect(needsDialectDecision(prExample, baseProfile, 'lesson-a')).toBe(true)
    expect(needsDialectDecision(prExample, { ...baseProfile, dialect: 'pr' }, 'lesson-a')).toBe(false)
    expect(needsDialectDecision(undefined, baseProfile, 'lesson-a')).toBe(false)
  })

  it('needsDialectDecision is false once the learner has decided either way', () => {
    const kept = { ...baseProfile, dialectExampleDecisions: { 'lesson-a': 'kept' as const } }
    const removed = { ...baseProfile, dialectExampleDecisions: { 'lesson-a': 'removed' as const } }
    expect(needsDialectDecision(prExample, kept, 'lesson-a')).toBe(false)
    expect(needsDialectDecision(prExample, removed, 'lesson-a')).toBe(false)
  })

  it('shouldShowExample is true until the learner removes it, even if mismatched and undecided', () => {
    expect(shouldShowExample(prExample, baseProfile, 'lesson-a')).toBe(true)
    expect(shouldShowExample(prExample, { ...baseProfile, dialectExampleDecisions: { 'lesson-a': 'kept' } }, 'lesson-a')).toBe(true)
    expect(shouldShowExample(prExample, { ...baseProfile, dialectExampleDecisions: { 'lesson-a': 'removed' } }, 'lesson-a')).toBe(false)
  })

  it('shouldShowExample is false when there is no example at all', () => {
    expect(shouldShowExample(undefined, baseProfile, 'lesson-a')).toBe(false)
  })
})
