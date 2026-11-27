import { describe, expect, it } from 'vitest'
import { applyProgressEvent, computeStage, OPEN_STAGE_THRESHOLD } from './stage.ts'

describe('computeStage', () => {
  it('keeps a brand-new learner in guided mode', () => {
    expect(computeStage(0)).toBe('guided')
  })

  it('stays guided just under the threshold', () => {
    expect(computeStage(OPEN_STAGE_THRESHOLD - 0.1)).toBe('guided')
  })

  it('opens up at and above the threshold', () => {
    expect(computeStage(OPEN_STAGE_THRESHOLD)).toBe('open')
    expect(computeStage(OPEN_STAGE_THRESHOLD + 10)).toBe('open')
  })
})

describe('applyProgressEvent', () => {
  it('rewards a completed lesson more than a single correct review', () => {
    expect(applyProgressEvent(0, 'lesson_completed')).toBeGreaterThan(
      applyProgressEvent(0, 'review_correct'),
    )
  })

  it('penalizes a missed review', () => {
    expect(applyProgressEvent(10, 'review_incorrect')).toBeLessThan(10)
  })

  it('never drops the score below zero', () => {
    expect(applyProgressEvent(0.2, 'review_incorrect')).toBe(0)
  })
})
