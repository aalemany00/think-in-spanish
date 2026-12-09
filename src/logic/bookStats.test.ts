import { describe, expect, it } from 'vitest'
import { computeBookStats, sampleExcerpts } from './bookStats'

describe('computeBookStats', () => {
  it('counts words and sentences over the whole text', () => {
    const stats = computeBookStats('Hola amigo. ¿Cómo estás? Muy bien, gracias.')
    expect(stats.wordCount).toBe(7)
    expect(stats.sentenceCount).toBe(3)
    expect(stats.distinctWordCount).toBe(7)
    expect(stats.averageSentenceLength).toBeCloseTo(7 / 3)
  })

  it('never divides by zero on empty text', () => {
    const stats = computeBookStats('')
    expect(stats.wordCount).toBe(0)
    expect(stats.sentenceCount).toBe(1)
    expect(stats.averageWordLength).toBe(0)
  })
})

describe('sampleExcerpts', () => {
  it('returns nothing for an all-blank book', () => {
    expect(sampleExcerpts(['', '   ', '\n'])).toEqual([])
  })

  it('spreads excerpts across the whole page range, not just the start', () => {
    const pages = Array.from({ length: 20 }, (_, i) => `page ${i + 1} text here`)
    const excerpts = sampleExcerpts(pages)
    expect(excerpts.length).toBe(7)
    expect(excerpts[0]).toContain('page 1 ')
    expect(excerpts[excerpts.length - 1]).not.toContain('page 1 ')
  })
})
