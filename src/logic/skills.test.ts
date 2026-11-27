import { describe, expect, it } from 'vitest'
import { deriveLevel } from './skills.ts'

describe('deriveLevel', () => {
  it('reads all-zero skills as a true beginner', () => {
    expect(deriveLevel({ reading: 0, writing: 0, listening: 0, speaking: 0 })).toBe('beginner')
  })

  it("reads a lopsided profile (can read/write, can't speak) as a false beginner", () => {
    // Adrian's own stated case: years of classroom Spanish, no real conversation.
    expect(deriveLevel({ reading: 2, writing: 2, listening: 1, speaking: 0 })).toBe('false_beginner')
  })

  it('reads a balanced middling profile as intermediate', () => {
    expect(deriveLevel({ reading: 3, writing: 2, listening: 2, speaking: 3 })).toBe('intermediate')
  })

  it('reads a uniformly high profile as advanced', () => {
    expect(deriveLevel({ reading: 4, writing: 4, listening: 4, speaking: 4 })).toBe('advanced')
  })
})
