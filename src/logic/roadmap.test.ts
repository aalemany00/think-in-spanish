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

  it("every lessonId reference points at a real lesson (Levels 0-3 only, today)", () => {
    const realIds = new Set(LESSONS.map((l) => l.id))
    for (const level of ROADMAP_LEVELS) {
      for (const topic of level.topics) {
        if (topic.lessonId) expect(realIds.has(topic.lessonId)).toBe(true)
      }
    }
  })

  it('Levels 0-3 have a lessonId on every topic; Levels 4+ do not yet', () => {
    const built = ROADMAP_LEVELS.filter((l) => l.order <= 3)
    for (const level of built) {
      for (const topic of level.topics) expect(topic.lessonId).toBeDefined()
    }
    for (const level of ROADMAP_LEVELS.filter((l) => l.order >= 4)) {
      for (const topic of level.topics) expect(topic.lessonId).toBeUndefined()
    }
  })
})

describe('isLevelComplete / currentLevel', () => {
  const footing = ROADMAP_LEVELS.find((l) => l.id === 'footing')!
  const allFootingLessonIds = footing.topics.map((t) => t.lessonId!)

  it('a level with no lessons done is not complete', () => {
    expect(isLevelComplete(footing, [])).toBe(false)
  })

  it('a level is complete once every one of its lessons is done', () => {
    expect(isLevelComplete(footing, allFootingLessonIds)).toBe(true)
  })

  it('a level with no lesson content yet (order 4+) can never be complete', () => {
    const noContentYet = ROADMAP_LEVELS.find((l) => l.order === 4)!
    expect(isLevelComplete(noContentYet, allFootingLessonIds)).toBe(false)
  })

  it('currentLevel is Level 0 until all its lessons are done', () => {
    expect(currentLevel([]).id).toBe('footing')
    expect(currentLevel(allFootingLessonIds.slice(0, 3)).id).toBe('footing')
  })

  it('currentLevel moves to Level 1 once Level 0 is fully done', () => {
    expect(currentLevel(allFootingLessonIds).id).toBe('real-conversations')
  })

  it('currentLevel moves to Level 2 once Levels 0 and 1 are both fully done', () => {
    const realConversations = ROADMAP_LEVELS.find((l) => l.id === 'real-conversations')!
    const allLevel1LessonIds = realConversations.topics.map((t) => t.lessonId!)
    const level2 = ROADMAP_LEVELS.find((l) => l.order === 2)!
    expect(currentLevel([...allFootingLessonIds, ...allLevel1LessonIds]).id).toBe(level2.id)
  })

  it('currentLevel moves to Level 3 once Levels 0, 1, and 2 are all fully done', () => {
    const realConversations = ROADMAP_LEVELS.find((l) => l.id === 'real-conversations')!
    const allLevel1LessonIds = realConversations.topics.map((t) => t.lessonId!)
    const level2 = ROADMAP_LEVELS.find((l) => l.order === 2)!
    const allLevel2LessonIds = level2.topics.map((t) => t.lessonId!)
    const level3 = ROADMAP_LEVELS.find((l) => l.order === 3)!
    expect(currentLevel([...allFootingLessonIds, ...allLevel1LessonIds, ...allLevel2LessonIds]).id).toBe(level3.id)
  })

  it('currentLevel moves to Level 4 once Levels 0-3 are all fully done', () => {
    const realConversations = ROADMAP_LEVELS.find((l) => l.id === 'real-conversations')!
    const allLevel1LessonIds = realConversations.topics.map((t) => t.lessonId!)
    const level2 = ROADMAP_LEVELS.find((l) => l.order === 2)!
    const allLevel2LessonIds = level2.topics.map((t) => t.lessonId!)
    const level3 = ROADMAP_LEVELS.find((l) => l.order === 3)!
    const allLevel3LessonIds = level3.topics.map((t) => t.lessonId!)
    const level4 = ROADMAP_LEVELS.find((l) => l.order === 4)!
    expect(
      currentLevel([...allFootingLessonIds, ...allLevel1LessonIds, ...allLevel2LessonIds, ...allLevel3LessonIds]).id,
    ).toBe(level4.id)
  })
})
