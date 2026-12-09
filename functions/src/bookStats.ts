export interface BookStats {
  wordCount: number
  sentenceCount: number
  averageSentenceLength: number
  averageWordLength: number
  distinctWordCount: number
}

/** Computed over the book's entire extracted text — cheap, deterministic, no AI, covers every page (unlike the sampled excerpts Groq actually reads). */
export function computeBookStats(fullText: string): BookStats {
  const words = fullText.match(/\p{L}+/gu) ?? []
  const wordCount = words.length
  const sentenceCount = Math.max(1, (fullText.match(/[.!?…]+/g) ?? []).length)
  const averageWordLength = wordCount > 0 ? words.reduce((sum, w) => sum + w.length, 0) / wordCount : 0
  const distinctWordCount = new Set(words.map((w) => w.toLowerCase())).size
  return {
    wordCount,
    sentenceCount,
    averageSentenceLength: wordCount / sentenceCount,
    averageWordLength,
    distinctWordCount,
  }
}

const EXCERPT_COUNT = 7
const EXCERPT_WORDS = 450

/**
 * Evenly-spread excerpts across the whole book (not just its opening pages)
 * — this is how "read in its entirety" stays true for the part Groq
 * actually sees, within a free-tier-safe token budget. See bookAnalysis.ts
 * for why this isn't literally the full text.
 */
export function sampleExcerpts(pages: string[]): string[] {
  const nonEmpty = pages.map((p) => p.trim()).filter((p) => p.length > 0)
  if (nonEmpty.length === 0) return []
  const count = Math.min(EXCERPT_COUNT, nonEmpty.length)
  const excerpts: string[] = []
  for (let i = 0; i < count; i++) {
    const idx = Math.floor((i * nonEmpty.length) / count)
    const words = nonEmpty[idx].split(/\s+/).slice(0, EXCERPT_WORDS)
    excerpts.push(words.join(' '))
  }
  return excerpts
}
