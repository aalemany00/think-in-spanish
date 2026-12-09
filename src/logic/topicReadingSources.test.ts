import { describe, expect, it } from 'vitest'
import { isLibraryBookId, libraryBookId, libraryBookSources, rawLibraryItemId } from './topicReadingSources.ts'
import { LIBRARY_ITEMS } from '../content/library.ts'

describe('libraryBookSources', () => {
  const sources = libraryBookSources()

  it('only includes grammar and heritage-oer items', () => {
    for (const source of sources) {
      const item = LIBRARY_ITEMS.find((i) => i.id === source.itemId)
      expect(item?.category === 'grammar' || item?.category === 'heritage-oer').toBe(true)
    }
  })

  it('excludes readers, novels, diaspora essays, and the audio course', () => {
    const excludedIds = new Set(sources.map((s) => s.itemId))
    const readerOrDiaspora = LIBRARY_ITEMS.filter((i) => i.category === 'reader' || i.category === 'diaspora-essay' || i.category === 'audio-course')
    expect(readerOrDiaspora.length).toBeGreaterThan(0)
    for (const item of readerOrDiaspora) {
      expect(excludedIds.has(item.id)).toBe(false)
    }
  })

  it('every source resolves to a real single-pdf-file catalog item', () => {
    for (const source of sources) {
      const item = LIBRARY_ITEMS.find((i) => i.id === source.itemId)
      expect(item).toBeTruthy()
      expect(item?.files.length).toBe(1)
      expect(item?.files[0].kind).toBe('pdf')
      expect(source.storagePath).toBe(item?.files[0].storagePath)
    }
  })

  it('includes at least one real grammar book (regression guard)', () => {
    expect(sources.some((s) => s.itemId === '501-spanish-verbs')).toBe(true)
  })
})

describe('library bookId namespacing', () => {
  it('round-trips an item id through libraryBookId/rawLibraryItemId', () => {
    const id = libraryBookId('501-spanish-verbs')
    expect(isLibraryBookId(id)).toBe(true)
    expect(rawLibraryItemId(id)).toBe('501-spanish-verbs')
  })

  it('a plain MyBook id (no prefix) is never mistaken for a Library id', () => {
    expect(isLibraryBookId('some-mybook-uuid')).toBe(false)
  })
})
