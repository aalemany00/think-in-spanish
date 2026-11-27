import type { CardSource, DialectId, ReviewGrade, SrsCard } from '../types.ts'

/**
 * SuperMemo SM-2 scheduling (the algorithm Anki itself started from) — picked
 * deliberately plain-code, not model-owned: the model (tutor chat) decides
 * *what* goes on a card, this decides *when* you see it again.
 */
export interface ScheduleState {
  repetitions: number
  easeFactor: number
  intervalDays: number
}

export const MIN_EASE_FACTOR = 1.3
export const STARTING_EASE_FACTOR = 2.5

export function scheduleNextReview(
  state: ScheduleState,
  grade: ReviewGrade,
  now: Date = new Date(),
): ScheduleState & { dueAt: string } {
  let { repetitions, easeFactor, intervalDays } = state

  if (grade < 3) {
    repetitions = 0
    intervalDays = 1
  } else {
    if (repetitions === 0) intervalDays = 1
    else if (repetitions === 1) intervalDays = 6
    else intervalDays = Math.round(intervalDays * easeFactor)
    repetitions += 1
  }

  const easeDelta = 0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)
  easeFactor = Math.max(MIN_EASE_FACTOR, easeFactor + easeDelta)

  const dueAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000).toISOString()
  return { repetitions, easeFactor, intervalDays, dueAt }
}

export function createCardFromMistake(
  input: {
    id: string
    front: string
    back: string
    dialect: DialectId
    source: CardSource
    note?: string
  },
  now: Date = new Date(),
): SrsCard {
  return {
    ...input,
    repetitions: 0,
    easeFactor: STARTING_EASE_FACTOR,
    intervalDays: 0,
    dueAt: now.toISOString(),
    createdAt: now.toISOString(),
  }
}
