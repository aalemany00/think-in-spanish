import { LIBRARY_ITEMS } from '../content/library.ts'
import { READING_RECOMMENDATIONS } from '../content/reference.ts'

function normalizeTitle(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * If an uploaded book's title exactly matches one already researched for
 * this course's own Library catalog or Reference reading list, hand that
 * research to the book-assessment Cloud Function as grounding — this is
 * the "reviews and papers on its effectiveness" angle, without needing a
 * live web-search API (which would need a paid key) at analysis time. Only
 * covers the ~28 titles already in Adrian's own collection; an upload with
 * no match just gets Groq's own general knowledge of the book, if any.
 */
export function knownCatalogNoteFor(title: string): string | undefined {
  const normalized = normalizeTitle(title)
  const notes: string[] = []

  const libraryMatch = LIBRARY_ITEMS.find((item) => normalizeTitle(item.title) === normalized)
  if (libraryMatch) {
    notes.push(`This course's own library catalog notes: "${libraryMatch.note}"`)
  }

  const readingMatch = READING_RECOMMENDATIONS.find((item) => normalizeTitle(item.title) === normalized)
  if (readingMatch) {
    notes.push(
      `This course's reading list already tags it as ${readingMatch.level}-level ${readingMatch.format}: "${readingMatch.description}"`,
    )
  }

  return notes.length > 0 ? notes.join(' ') : undefined
}
