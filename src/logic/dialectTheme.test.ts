import { describe, expect, it } from 'vitest'
import { DIALECT_THEME, themeForDialect } from './dialectTheme.ts'
import { DIALECTS, CONTENT_TIER } from './dialects.ts'

describe('DIALECT_THEME', () => {
  it('has a distinct accent color for every one of the 21 dialects', () => {
    const accents = DIALECTS.map((d) => DIALECT_THEME[d.id].accent)
    expect(new Set(accents).size).toBe(DIALECTS.length)
  })

  it('only gives real imagery to deep-tier dialects', () => {
    for (const { id } of DIALECTS) {
      const hasImage = Boolean(DIALECT_THEME[id].heroImage)
      if (CONTENT_TIER[id] === 'light') {
        expect(hasImage).toBe(false)
      }
    }
  })

  it('themeForDialect returns the same entry as the map', () => {
    expect(themeForDialect('pr')).toBe(DIALECT_THEME.pr)
  })
})
