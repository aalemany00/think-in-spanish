import { describe, expect, it } from 'vitest'
import {
  LIBRARY_CATEGORY_LABELS,
  LIBRARY_ITEMS,
  LIBRARY_LICENSE_LABELS,
  libraryItemsByCategory,
} from '../content/library.ts'
import { DIALECTS } from './dialects.ts'

describe('LIBRARY_ITEMS content integrity', () => {
  it('has unique ids', () => {
    const ids = LIBRARY_ITEMS.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has non-empty title and note for every item', () => {
    for (const item of LIBRARY_ITEMS) {
      expect(item.title.trim().length).toBeGreaterThan(0)
      expect(item.note.trim().length).toBeGreaterThan(0)
    }
  })

  it('every item has at least one file', () => {
    for (const item of LIBRARY_ITEMS) {
      expect(item.files.length).toBeGreaterThan(0)
    }
  })

  it('every storagePath is globally unique — no two items point at the same file', () => {
    const paths = LIBRARY_ITEMS.flatMap((item) => item.files.map((f) => f.storagePath))
    expect(new Set(paths).size).toBe(paths.length)
  })

  it("every file's kind matches its real extension", () => {
    for (const item of LIBRARY_ITEMS) {
      for (const file of item.files) {
        if (file.storagePath.endsWith('.pdf')) expect(file.kind).toBe('pdf')
        if (file.storagePath.endsWith('.mp3')) expect(file.kind).toBe('audio')
      }
    }
  })

  it('a multi-file item labels every one of its files', () => {
    for (const item of LIBRARY_ITEMS) {
      if (item.files.length <= 1) continue
      for (const file of item.files) {
        expect(file.label?.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('every item belongs to a category with a real label', () => {
    for (const item of LIBRARY_ITEMS) {
      expect(LIBRARY_CATEGORY_LABELS[item.category]).toBeTruthy()
    }
  })

  it('every item has a real license with a real label', () => {
    for (const item of LIBRARY_ITEMS) {
      expect(LIBRARY_LICENSE_LABELS[item.license]).toBeTruthy()
    }
  })
})

describe('libraryItemsByCategory', () => {
  it('returns only items in the requested category', () => {
    const readers = libraryItemsByCategory('reader')
    expect(readers.length).toBeGreaterThan(0)
    for (const item of readers) {
      expect(item.category).toBe('reader')
    }
  })

  it('surfaces the FSI audio course under audio-course, with all 31 files', () => {
    const [fsi] = libraryItemsByCategory('audio-course')
    expect(fsi.id).toBe('fsi-headstart-pr')
    expect(fsi.files.length).toBe(31)
  })
})

describe('LIBRARY_ITEMS dialect tags', () => {
  const dialectIds = new Set(DIALECTS.map((d) => d.id))

  it('every tagged item names a real dialect id', () => {
    for (const item of LIBRARY_ITEMS) {
      if (item.dialect !== undefined) expect(dialectIds.has(item.dialect)).toBe(true)
    }
  })

  it('every item explicitly written for one dialect in its own note is tagged with that dialect (regression guard)', () => {
    const expected: Record<string, string> = {
      'estamos-aqui-cap5': 'pr',
      'fsi-headstart-pr': 'pr',
      'speaking-boricua': 'pr',
      'sin-noticias-de-gurb': 'es',
      marina: 'es',
      'como-agua-para-chocolate': 'mx',
      'cuando-era-puertorriquena': 'pr',
      'diaspora-u1l1c': 'pr',
      'diaspora-u1l2c': 'pr',
      'diaspora-u3l1c': 'pr',
      'diaspora-u4l2c': 'pr',
    }
    for (const [id, dialect] of Object.entries(expected)) {
      const item = LIBRARY_ITEMS.find((i) => i.id === id)
      expect(item?.dialect).toBe(dialect)
    }
  })

  it('general, dialect-neutral grammar references and readers stay untagged', () => {
    const neutralIds = ['501-spanish-verbs', 'schaums-outline', 'easy-spanish-reader', 'asi-me-expreso', 'reflexiones-sobre-nuestra-lengua']
    for (const id of neutralIds) {
      const item = LIBRARY_ITEMS.find((i) => i.id === id)
      expect(item?.dialect).toBeUndefined()
    }
  })
})
