import { describe, expect, it } from 'vitest'
import { createCardFromMistake, scheduleNextReview, STARTING_EASE_FACTOR } from './srs.ts'

describe('scheduleNextReview', () => {
  const fresh = { repetitions: 0, easeFactor: STARTING_EASE_FACTOR, intervalDays: 0 }
  const now = new Date('2026-11-27T00:00:00.000Z')

  it('schedules a first correct recall for tomorrow', () => {
    const result = scheduleNextReview(fresh, 4, now)
    expect(result.intervalDays).toBe(1)
    expect(result.repetitions).toBe(1)
    expect(result.dueAt).toBe('2026-11-28T00:00:00.000Z')
  })

  it('schedules a second correct recall six days out', () => {
    const afterFirst = scheduleNextReview(fresh, 4, now)
    const result = scheduleNextReview(afterFirst, 4, now)
    expect(result.intervalDays).toBe(6)
    expect(result.repetitions).toBe(2)
  })

  it('grows the interval by the ease factor on later correct recalls', () => {
    let state = scheduleNextReview(fresh, 4, now)
    state = scheduleNextReview(state, 4, now)
    const third = scheduleNextReview(state, 4, now)
    expect(third.intervalDays).toBe(Math.round(state.intervalDays * state.easeFactor))
  })

  it('resets repetitions and interval to 1 day on a failed recall', () => {
    let state = scheduleNextReview(fresh, 4, now)
    state = scheduleNextReview(state, 4, now)
    const failed = scheduleNextReview(state, 1, now)
    expect(failed.repetitions).toBe(0)
    expect(failed.intervalDays).toBe(1)
  })

  it('never lets the ease factor drop below the SM-2 floor', () => {
    let state = { repetitions: 3, easeFactor: 1.35, intervalDays: 10 }
    for (let i = 0; i < 5; i++) {
      state = scheduleNextReview(state, 0, now)
    }
    expect(state.easeFactor).toBeGreaterThanOrEqual(1.3)
  })

  it('rewards an effortless recall (grade 5) with a higher ease factor than a bare pass (grade 3)', () => {
    const easy = scheduleNextReview(fresh, 5, now)
    const bare = scheduleNextReview(fresh, 3, now)
    expect(easy.easeFactor).toBeGreaterThan(bare.easeFactor)
  })
})

describe('createCardFromMistake', () => {
  it('seeds a new card due immediately with the standard starting ease factor', () => {
    const now = new Date('2026-11-27T00:00:00.000Z')
    const card = createCardFromMistake(
      { id: 'c1', front: 'ir', back: 'to go', dialect: 'pr', source: 'tutor_chat' },
      now,
    )
    expect(card.repetitions).toBe(0)
    expect(card.easeFactor).toBe(STARTING_EASE_FACTOR)
    expect(card.intervalDays).toBe(0)
    expect(card.dueAt).toBe(now.toISOString())
    expect(card.createdAt).toBe(now.toISOString())
  })
})
