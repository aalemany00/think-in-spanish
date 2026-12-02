import { describe, expect, it } from 'vitest'
import { GRAMMAR_TOPICS, READING_RECOMMENDATIONS, readingRecommendationsForDialect } from '../content/reference.ts'

// Real filenames in resources/textbooks/ (gitignored, local-only) as of the
// 2026-12-02 rename pass — kept here only so a `furtherReading` pointer can
// be checked against an actual title, not a typo'd one. Update this list if
// the folder's contents change.
const KNOWN_BOOK_TITLES = [
  'Complete Spanish Step-by-Step',
  'Complete Spanish All-in-One',
  'Practice Makes Perfect - Spanish Verb Tenses',
  '501 Spanish Verbs',
  'The Big Red Book of Spanish Verbs',
  'Practice Makes Perfect - Spanish Pronouns and Prepositions',
  'Spanish Grammar in Context',
  'Practice Makes Perfect - Spanish Subjunctive Up Close',
]

describe('GRAMMAR_TOPICS content integrity', () => {
  it('has unique ids', () => {
    const ids = GRAMMAR_TOPICS.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has non-empty title and summary for every topic', () => {
    for (const topic of GRAMMAR_TOPICS) {
      expect(topic.title.trim().length).toBeGreaterThan(0)
      expect(topic.summary.trim().length).toBeGreaterThan(0)
    }
  })

  it('every table row has exactly as many cells as the header', () => {
    for (const topic of GRAMMAR_TOPICS) {
      if (!topic.table) continue
      for (const row of topic.table.rows) {
        expect(row.length).toBe(topic.table.headers.length)
      }
    }
  })

  it('every furtherReading points at a real title in the local collection', () => {
    for (const topic of GRAMMAR_TOPICS) {
      if (!topic.furtherReading) continue
      const matchesKnownTitle = KNOWN_BOOK_TITLES.some((title) => topic.furtherReading!.includes(title))
      expect(matchesKnownTitle).toBe(true)
    }
  })

  it('skips vosotros in every conjugation table, same dialect choice as Lessons', () => {
    for (const topic of GRAMMAR_TOPICS) {
      if (!topic.table) continue
      expect(topic.table.headers.join(' ')).not.toMatch(/vosotros/i)
      for (const row of topic.table.rows) {
        expect(row[0]).not.toMatch(/vosotros/i)
      }
    }
  })
})

describe('READING_RECOMMENDATIONS content integrity', () => {
  it('has unique ids', () => {
    const ids = READING_RECOMMENDATIONS.map((r) => r.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has non-empty title, author, and description for every recommendation', () => {
    for (const rec of READING_RECOMMENDATIONS) {
      expect(rec.title.trim().length).toBeGreaterThan(0)
      expect(rec.author.trim().length).toBeGreaterThan(0)
      expect(rec.description.trim().length).toBeGreaterThan(0)
    }
  })
})

describe('readingRecommendationsForDialect', () => {
  it('surfaces the dialect-tied book first for pr', () => {
    const [first] = readingRecommendationsForDialect('pr')
    expect(first.id).toBe('cuando-era-puertorriquena')
  })

  it('surfaces the dialect-tied book first for mx', () => {
    const [first] = readingRecommendationsForDialect('mx')
    expect(first.id).toBe('como-agua-para-chocolate')
  })

  it('returns every recommendation for a dialect with no dedicated pick', () => {
    expect(readingRecommendationsForDialect('ar')).toHaveLength(READING_RECOMMENDATIONS.length)
  })
})
