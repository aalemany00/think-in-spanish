import { describe, expect, it } from 'vitest'
import { currentLevel, isLevelComplete } from './roadmap.ts'
import { ROADMAP_LEVELS } from '../content/roadmap.ts'
import { LESSONS } from '../content/lessons.ts'

describe('ROADMAP_LEVELS content integrity', () => {
  it('has unique level ids, in order starting at 0', () => {
    const ids = ROADMAP_LEVELS.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
    const orders = [...ROADMAP_LEVELS].map((l) => l.order).sort((a, b) => a - b)
    expect(orders).toEqual(orders.map((_, i) => i))
  })

  it('has unique topic ids across every level', () => {
    const topicIds = ROADMAP_LEVELS.flatMap((l) => l.topics.map((t) => t.id))
    expect(new Set(topicIds).size).toBe(topicIds.length)
  })

  it('every topic has a non-empty title and summary', () => {
    for (const level of ROADMAP_LEVELS) {
      expect(level.title.trim().length).toBeGreaterThan(0)
      expect(level.blurb.trim().length).toBeGreaterThan(0)
      for (const topic of level.topics) {
        expect(topic.title.trim().length).toBeGreaterThan(0)
        expect(topic.summary.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it("every lessonId reference points at a real lesson (Levels 0-5 only, today)", () => {
    const realIds = new Set(LESSONS.map((l) => l.id))
    for (const level of ROADMAP_LEVELS) {
      for (const topic of level.topics) {
        if (topic.lessonId) expect(realIds.has(topic.lessonId)).toBe(true)
      }
    }
  })

  it('Levels 0-5 have a lessonId on every topic; Levels 6+ do not yet', () => {
    const built = ROADMAP_LEVELS.filter((l) => l.order <= 5)
    for (const level of built) {
      for (const topic of level.topics) expect(topic.lessonId).toBeDefined()
    }
    for (const level of ROADMAP_LEVELS.filter((l) => l.order >= 6)) {
      for (const topic of level.topics) expect(topic.lessonId).toBeUndefined()
    }
  })
})

/** Every real lessonId belonging to levels with order < upToOrder (exclusive) — a built-up "already done" id list, for testing currentLevel's progression without repeating the same lookup chain for every level. */
function lessonIdsThroughOrder(upToOrder: number): string[] {
  return ROADMAP_LEVELS.filter((l) => l.order < upToOrder)
    .flatMap((l) => l.topics)
    .map((t) => t.lessonId!)
}

describe('isLevelComplete / currentLevel', () => {
  const footing = ROADMAP_LEVELS.find((l) => l.id === 'footing')!
  const allFootingLessonIds = footing.topics.map((t) => t.lessonId!)

  it('a level with no lessons done is not complete', () => {
    expect(isLevelComplete(footing, [])).toBe(false)
  })

  it('a level is complete once every one of its lessons is done', () => {
    expect(isLevelComplete(footing, allFootingLessonIds)).toBe(true)
  })

  it('a level with no lesson content yet (order 6+) can never be complete', () => {
    const noContentYet = ROADMAP_LEVELS.find((l) => l.order === 6)!
    expect(isLevelComplete(noContentYet, allFootingLessonIds)).toBe(false)
  })

  it('currentLevel is Level 0 until all its lessons are done', () => {
    expect(currentLevel([]).id).toBe('footing')
    expect(currentLevel(allFootingLessonIds.slice(0, 3)).id).toBe('footing')
  })

  it.each([1, 2, 3, 4, 5, 6])('currentLevel advances to Level %i once every earlier level is fully done', (order) => {
    const level = ROADMAP_LEVELS.find((l) => l.order === order)!
    expect(currentLevel(lessonIdsThroughOrder(order)).id).toBe(level.id)
  })
})
