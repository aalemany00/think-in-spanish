import { describe, expect, it } from 'vitest'
import { completeLesson, nextLesson } from './curriculum.ts'
import { LESSONS, lessonsForDialect } from '../content/lessons.ts'
import type { UserProfile } from '../types.ts'

describe('LESSONS content integrity', () => {
  it('has unique ids', () => {
    const ids = LESSONS.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has non-empty title, objective, input, and productionPrompts for every lesson', () => {
    for (const lesson of LESSONS) {
      expect(lesson.title.trim().length).toBeGreaterThan(0)
      expect(lesson.objective.trim().length).toBeGreaterThan(0)
      expect(lesson.input.length).toBeGreaterThan(0)
      for (const paragraph of lesson.input) {
        expect(paragraph.trim().length).toBeGreaterThan(0)
      }
      expect(lesson.productionPrompts.length).toBeGreaterThan(0)
      for (const prompt of lesson.productionPrompts) {
        expect(prompt.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('has at least 3 non-empty checks (prompt, answer, explanation) for every lesson', () => {
    for (const lesson of LESSONS) {
      expect(lesson.checks.length).toBeGreaterThanOrEqual(3)
      for (const check of lesson.checks) {
        expect(check.prompt.trim().length).toBeGreaterThan(0)
        expect(check.answer.trim().length).toBeGreaterThan(0)
        expect(check.explanation.trim().length).toBeGreaterThan(0)
        if (check.options) {
          expect(check.options.length).toBeGreaterThanOrEqual(2)
          expect(check.options).toContain(check.answer)
        }
      }
    }
  })
})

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
  streakCount: 0,
  lastActiveDate: '2026-11-27',
  createdAt: '2026-11-27T00:00:00.000Z',
  updatedAt: '2026-11-27T00:00:00.000Z',
}

describe('nextLesson', () => {
  it('returns the first lesson when nothing is completed', () => {
    const available = lessonsForDialect('pr')
    expect(nextLesson(available, [])?.id).toBe('ser-vs-tener')
  })

  it('skips completed lessons in order', () => {
    const available = lessonsForDialect('pr')
    expect(nextLesson(available, ['ser-vs-tener'])?.id).toBe('present-tense-three-families')
  })

  it('returns null once every available lesson is completed', () => {
    const available = lessonsForDialect('pr')
    const allIds = available.map((l) => l.id)
    expect(nextLesson(available, allIds)).toBeNull()
  })
})

describe('lessonsForDialect', () => {
  const SHARED_LESSON_IDS = [
    'ser-vs-tener',
    'present-tense-three-families',
    'asking-questions',
    'common-irregular-verbs',
    'gustar-and-friends',
    'talking-about-family',
    'describing-people-ser-estar',
    'preterite-basics',
    'imperfect-basics',
    'making-plans-ir-a-infinitive',
    'reflexive-daily-routine',
    'ordering-food-small-talk',
  ]

  it('gives Puerto Rico every shared lesson plus its own dialect-flavor lessons', () => {
    const prLessons = lessonsForDialect('pr')
    expect(prLessons.map((l) => l.id)).toEqual([
      ...SHARED_LESSON_IDS,
      'pr-greetings-and-everyday-words',
      'pr-pronunciation-patterns',
    ])
  })

  it("gives a 'light' tier dialect only the shared lessons, no fabricated dialect content", () => {
    const arLessons = lessonsForDialect('ar')
    expect(arLessons.map((l) => l.id)).toEqual(SHARED_LESSON_IDS)
  })
})

describe('completeLesson', () => {
  const now = new Date('2026-11-27T12:00:00.000Z')

  it('adds the lesson id, bumps lessonsCompleted and the score', () => {
    const patch = completeLesson(baseProfile, 'ser-vs-tener', now)
    expect(patch.completedLessonIds).toEqual(['ser-vs-tener'])
    expect(patch.lessonsCompleted).toBe(1)
    expect(patch.proficiencyScore).toBe(39)
    expect(patch.stage).toBe('guided')
  })

  it('flips guided to open once a second lesson pushes the score past the threshold', () => {
    const afterFirst = completeLesson(baseProfile, 'ser-vs-tener', now)
    const afterSecond = completeLesson({ ...baseProfile, ...afterFirst }, 'present-tense-three-families', now)
    expect(afterSecond.proficiencyScore).toBe(43)
    expect(afterSecond.stage).toBe('open')
    expect(afterSecond.completedLessonIds).toEqual(['ser-vs-tener', 'present-tense-three-families'])
  })

  it("doesn't double-count a lesson completed twice", () => {
    const already = { ...baseProfile, completedLessonIds: ['ser-vs-tener'], lessonsCompleted: 1, proficiencyScore: 39 }
    const patch = completeLesson(already, 'ser-vs-tener', now)
    expect(patch.completedLessonIds).toEqual(['ser-vs-tener'])
    expect(patch.lessonsCompleted).toBe(1)
    expect(patch.proficiencyScore).toBe(39)
  })
})
