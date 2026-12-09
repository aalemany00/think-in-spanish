import { describe, expect, it } from 'vitest'
import { extractChapterOutline } from './bookOutline'

describe('extractChapterOutline', () => {
  it('detects a word-pattern heading with a title continuation line', () => {
    const pages = ['front matter', 'Chapter 1\nNouns and articles\nSome prose about nouns.']
    const entries = extractChapterOutline(pages)
    expect(entries).toEqual([{ title: 'Chapter 1 Nouns and articles', page: 2, hasPracticeProblems: false }])
  })

  it('excludes a page whose text carries an appendix-section marker, even as a footer', () => {
    const pages = ['Chapter 1\nNouns and articles\nAnswer Key']
    expect(extractChapterOutline(pages)).toEqual([])
  })

  it('dedupes a heading that repeats verbatim as a running header across pages', () => {
    // Only an EXACT repeated title dedupes (see bookOutline.ts's own
    // documented limitation) — "Chapter 2" bare and "Chapter 2 Verbs" are
    // different strings and both survive, matching a real finding against
    // Schaum's Outline of Spanish Grammar (see LOG.md 2026-12-09).
    const pages = ['Chapter 2', 'Chapter 2', 'Chapter 2']
    const entries = extractChapterOutline(pages)
    expect(entries).toHaveLength(1)
    expect(entries[0].page).toBe(1)
  })

  it('flags practice problems only when the pattern appears before the next heading', () => {
    const pages = ['Chapter 1\nVerbs\nEjercicios: conjugate these.', 'Chapter 2\nNouns\nJust some prose.']
    const entries = extractChapterOutline(pages)
    expect(entries[0].hasPracticeProblems).toBe(true)
    expect(entries[1].hasPracticeProblems).toBe(false)
  })

  it('returns an honest empty outline when nothing matches', () => {
    expect(extractChapterOutline(['just some prose', 'more prose, no headings'])).toEqual([])
  })
})
