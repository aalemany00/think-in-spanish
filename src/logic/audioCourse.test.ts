import { describe, expect, it } from 'vitest'
import { AUDIO_COURSE_UNITS } from '../content/audioCourse.ts'
import { LIBRARY_ITEMS } from '../content/library.ts'

describe('AUDIO_COURSE_UNITS content integrity', () => {
  const fsiPaths = new Set(LIBRARY_ITEMS.find((item) => item.id === 'fsi-headstart-pr')?.files.map((f) => f.storagePath))

  it('has 11 real units — one per unit in the FSI course (Module I-III x3, Module IV x2)', () => {
    expect(AUDIO_COURSE_UNITS.length).toBe(11)
  })

  it('has unique ids', () => {
    const ids = AUDIO_COURSE_UNITS.map((u) => u.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('every audio sub-track storagePath matches a real file in the Library catalog — guards against drift', () => {
    for (const unit of AUDIO_COURSE_UNITS) {
      expect(unit.audioFiles.length).toBeGreaterThan(0)
      for (const file of unit.audioFiles) {
        expect(fsiPaths.has(file.storagePath)).toBe(true)
      }
    }
  })

  it('every unit has a non-empty bilingual conversation', () => {
    for (const unit of AUDIO_COURSE_UNITS) {
      expect(unit.conversation.length).toBeGreaterThan(0)
      for (const line of unit.conversation) {
        expect(line.es.trim().length).toBeGreaterThan(0)
        expect(line.en.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('covers all 4 modules', () => {
    const modules = new Set(AUDIO_COURSE_UNITS.map((u) => u.moduleNumber))
    expect(modules).toEqual(new Set([1, 2, 3, 4]))
  })
})
