export interface ChapterOutlineEntry {
  title: string
  page: number
  hasPracticeProblems: boolean
}

// Heading-shaped lines only — real chapter/unit titles in a textbook or
// workbook, in Spanish or English (these books come from both heritage-OER
// and mainstream-publisher sources — see CLAUDE.md "Library pillar"), not
// prose. This is a best-effort heuristic, not a guarantee: a book with no
// explicit "Chapter N"/"Capítulo N"-style wording just yields an empty
// outline, which is the honest result, not a bug to force a match for.
//
// A looser heuristic (treating a bare number followed by an ALL-CAPS line as
// an implicit chapter heading) was tried and dropped after checking it
// against a real book (*Practice Makes Perfect: Spanish Verb Tenses*): it
// mistook ordinary running page-number headers for chapter starts and
// produced entries with the wrong page/number attached — worse than an
// honest empty outline for a feature that cites page numbers as if
// verified. Explicit wording only, even though it means some real books with
// unusual formatting (a bare-number convention, or a running header instead
// of a clear heading) legitimately produce no outline at all.
const HEADING_WORD_PATTERNS = [/^(chapter|cap[ií]tulo|unidad|unit|lecci[oó]n|lesson|tema)\s+\d+/i]

// Looked for near a chapter's own start, scanning forward to the next
// detected heading — grounds "and its practice problems" in something real
// instead of inventing exercise numbers the book may not actually have.
const PROBLEM_PATTERN = /\b(ejercicios?|exercises?|practice|problems?|actividades?)\b/i

// A real finding, not a guess: checked against a real workbook (*Complete
// Spanish Step-by-Step*) and found every "Chapter N" match the word pattern
// above caught was actually its Answer Key appendix reprinting "Chapter N"
// as a running header before that chapter's answers — not the chapter's
// real start in the book's main text. Citing that page would send a
// learner to an answer key, not the lesson. A page whose own first few
// lines carry an appendix-section running header like this is excluded
// from heading detection entirely, same reasoning as NOT_A_CHAPTER_TITLE
// above.
const APPENDIX_SECTION_MARKERS = /\b(answer key|respuestas|review exercises?|verb charts?|index)\b/i

const MAX_HEADING_LINE_LENGTH = 80
const LINES_CHECKED_PER_PAGE = 5
const MAX_OUTLINE_ENTRIES = 40

/** Collapses tabs/runs of spaces so "CHAPTER\t3" and "CHAPTER 3" dedupe as the same heading. */
function normalize(line: string): string {
  return line.replace(/\s+/g, ' ').trim()
}

/**
 * Scans each page's first few lines (headings sit near the top of the page
 * they start on) for a heading-shaped line, pulling in the next line too
 * when it reads like a short title rather than prose (many books print the
 * chapter number and its name on separate lines, e.g. "Chapter 3" /
 * "Nouns and articles"). A heading that repeats (the same chapter's number
 * reprinted as a running page header on several pages) keeps only its first
 * occurrence — a real duplicate page header isn't a second chapter.
 * Practice-problem detection scans forward to the next *kept* heading.
 * Local and free — no AI call, same "stats computed locally" precedent as
 * bookStats.ts.
 */
export function extractChapterOutline(pages: string[]): ChapterOutlineEntry[] {
  const raw: { title: string; page: number }[] = []

  pages.forEach((pageText, i) => {
    // Checked against the whole page, not just the heading-detection
    // window below — an appendix section's very first page often only
    // carries its own label as a footer (confirmed: *Complete Spanish
    // Step-by-Step*'s Answer Key section opens with "Chapter 1" at the top
    // and "Answer Key" as the last line on that same page), not a header a
    // narrower check would catch.
    if (APPENDIX_SECTION_MARKERS.test(pageText)) return

    const lines = pageText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && line.length <= MAX_HEADING_LINE_LENGTH)
      .slice(0, LINES_CHECKED_PER_PAGE)

    const matchIndex = lines.findIndex((line) => HEADING_WORD_PATTERNS.some((pattern) => pattern.test(line)))
    if (matchIndex === -1) return

    const heading = lines[matchIndex]
    const nextLine = lines[matchIndex + 1]
    // A short next line with no sentence-ending punctuation reads like a
    // title continuation ("Chapter 3" / "Nouns and articles"), not prose.
    const looksLikeTitleContinuation = nextLine && nextLine.length <= 60 && !/[.!?]$/.test(nextLine)
    const title = looksLikeTitleContinuation ? `${heading} ${nextLine}` : heading
    raw.push({ title: normalize(title), page: i + 1 })
  })

  const seen = new Set<string>()
  const entries: ChapterOutlineEntry[] = []
  for (const { title, page } of raw) {
    if (seen.has(title)) continue
    seen.add(title)
    entries.push({ title, page, hasPracticeProblems: false })
  }

  for (let i = 0; i < entries.length; i++) {
    const startPage = entries[i].page
    const endPage = i + 1 < entries.length ? entries[i + 1].page : pages.length
    const rangeText = pages.slice(startPage - 1, endPage).join(' ')
    entries[i].hasPracticeProblems = PROBLEM_PATTERN.test(rangeText)
  }

  return entries.slice(0, MAX_OUTLINE_ENTRIES)
}
