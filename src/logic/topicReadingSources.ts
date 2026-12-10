import { LIBRARY_ITEMS } from '../content/library.ts'
import type { DialectId } from './dialects.ts'

export interface LibraryBookSource {
  itemId: string
  title: string
  author?: string
  storagePath: string
  /** Carried through so a caller with the learner's own profile can exclude a book written for a different dialect (e.g. Speaking Boricua for a non-PR learner) — see `src/ui/roadmap.ts`'s `scanLibraryBookCandidates`. */
  dialect?: DialectId
}

/**
 * Grammar references + heritage-learner textbooks are real per-topic
 * reading-recommendation candidates alongside "your own books" (Adrian:
 * "learning the heritage is just as important as learning the language") —
 * readers/novels/diaspora essays/the audio course are extensive reading,
 * not citation sources, same reasoning MyBook already applies to exclude
 * novels. Only single-PDF-file items are real candidates for a chapter
 * outline at all. Doesn't itself filter by dialect — this module has no
 * profile to compare against; the caller does that.
 */
export function libraryBookSources(): LibraryBookSource[] {
  return LIBRARY_ITEMS.filter((item) => item.category === 'grammar' || item.category === 'heritage-oer')
    .filter((item) => item.files.length === 1 && item.files[0].kind === 'pdf')
    .map((item) => ({ itemId: item.id, title: item.title, author: item.author, storagePath: item.files[0].storagePath, dialect: item.dialect }))
}

/** Namespaced so a Library candidate's bookId can never collide with a real MyBook id in the same /recommendTopicReading request/response. */
export function libraryBookId(itemId: string): string {
  return `library:${itemId}`
}

export function isLibraryBookId(bookId: string): boolean {
  return bookId.startsWith('library:')
}

export function rawLibraryItemId(bookId: string): string {
  return bookId.slice('library:'.length)
}
