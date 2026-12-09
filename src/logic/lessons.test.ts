import { describe, expect, it } from 'vitest'
import { LESSONS } from '../content/lessons.ts'

describe('Lesson.realWorldExample content integrity', () => {
  const withExamples = LESSONS.filter((l) => l.realWorldExample)

  it('at least one lesson carries a real-world example (regression guard — this feature should never silently disappear)', () => {
    expect(withExamples.length).toBeGreaterThan(0)
  })

  it('every real-world example has non-empty es/en/sourceNote, and a real sourceDialect', () => {
    for (const lesson of withExamples) {
      const ex = lesson.realWorldExample!
      expect(ex.es.trim().length).toBeGreaterThan(0)
      expect(ex.en.trim().length).toBeGreaterThan(0)
      expect(ex.sourceNote.trim().length).toBeGreaterThan(0)
      expect(ex.sourceDialect).toBeTruthy()
    }
  })

  it('a real-world example only ever appears on a shared lesson — a dialect-flavor lesson has no mismatch to flag', () => {
    for (const lesson of withExamples) {
      expect(lesson.scope).toBe('shared')
    }
  })
})
