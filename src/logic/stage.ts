import type { Stage } from '../types.ts'

/**
 * Drives the "strict early, free later" design principle: the home screen's
 * guided-vs-open layout is a function of this score, never a toggle the
 * learner has to flip themselves.
 */
export const OPEN_STAGE_THRESHOLD = 40

export function computeStage(proficiencyScore: number): Stage {
  return proficiencyScore >= OPEN_STAGE_THRESHOLD ? 'open' : 'guided'
}

export type ProgressEventKind =
  | 'lesson_completed'
  | 'shadowing_completed'
  | 'culture_completed'
  | 'translation_completed'
  | 'immersion_completed'
  | 'review_correct'
  | 'review_incorrect'

const SCORE_DELTA: Record<ProgressEventKind, number> = {
  lesson_completed: 4,
  shadowing_completed: 3, // a bit less than a lesson — shorter activity, one phrase at a time
  translation_completed: 3, // same weight as shadowing — a real two-direction production exercise, just shorter than a full lesson
  culture_completed: 2, // "light engagement" (Adrian's own framing) — reading + a one-line reflection, not a full production task
  immersion_completed: 2, // same "light engagement" weight as Culture — reading + a one-line reflection, not a full production task
  review_correct: 1,
  review_incorrect: -0.5,
}

/** Rounds to one decimal and floors at 0 so a bad streak can't go negative. */
export function applyProgressEvent(proficiencyScore: number, kind: ProgressEventKind): number {
  const next = proficiencyScore + SCORE_DELTA[kind]
  return Math.max(0, Math.round(next * 10) / 10)
}
