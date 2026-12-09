import { PDFParse } from 'pdf-parse'
import { createWorker } from 'tesseract.js'

export interface ExtractedBook {
  /** Full text, every extracted/OCR'd page concatenated in order. */
  text: string
  /** Per-page text, in page order — lets the caller sample excerpts from specific spots in the book. */
  pages: string[]
  totalPages: number
  usedOcr: boolean
}

// Below this, a page is treated as having no real text layer (a scan, or a
// page that's mostly a full-page image) rather than just a short page.
const MIN_CHARS_PER_PAGE_FOR_TEXT_LAYER = 20

// OCR is CPU-heavy and this runs inside a single Cloud Function invocation —
// OCR'ing every page of a long scanned book risks the function's time limit.
// A capped, evenly-spread sample is an honest, deliberate tradeoff (see
// CLAUDE.md "A real copyright boundary, revisited"), not silently truncating
// without saying so.
const MAX_OCR_PAGES = 24

/** Evenly-spaced page numbers (1-indexed) across the whole document, capped at maxPages. */
function pickSamplePages(totalPages: number, maxPages: number): number[] {
  if (totalPages <= maxPages) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const pages = new Set<number>()
  for (let i = 0; i < maxPages; i++) {
    const page = Math.min(totalPages, Math.max(1, Math.round((i * totalPages) / maxPages) + 1))
    pages.add(page)
  }
  return Array.from(pages).sort((a, b) => a - b)
}

async function ocrPages(parser: PDFParse, pageNumbers: number[]): Promise<string[]> {
  const screenshots = await parser.getScreenshot({ partial: pageNumbers, scale: 2, imageDataUrl: false })
  const worker = await createWorker('spa')
  try {
    const texts: string[] = []
    for (const page of screenshots.pages) {
      const { data } = await worker.recognize(Buffer.from(page.data))
      texts.push(data.text)
    }
    return texts
  } finally {
    await worker.terminate()
  }
}

/**
 * Reads a PDF's complete text — the whole book, not a sample (sampling for
 * the AI call happens later, in bookAnalysis.ts, for Groq's free-tier token
 * budget; extraction itself covers every page). Falls back to OCR (via
 * tesseract.js, no external API/cloud OCR service — stays card-free) only
 * when the real text layer is too sparse to be the book's actual prose,
 * i.e. a scanned document — capped to a representative page sample for the
 * reason above.
 */
export async function extractBookText(pdfBuffer: Buffer): Promise<ExtractedBook> {
  const parser = new PDFParse({ data: pdfBuffer })
  try {
    const textResult = await parser.getText()
    const totalPages = textResult.total
    const totalChars = textResult.pages.reduce((sum, p) => sum + p.text.replace(/\s/g, '').length, 0)
    const avgCharsPerPage = totalPages > 0 ? totalChars / totalPages : 0

    if (avgCharsPerPage >= MIN_CHARS_PER_PAGE_FOR_TEXT_LAYER) {
      const pages = textResult.pages.map((p) => p.text)
      return { text: pages.join('\n\n'), pages, totalPages, usedOcr: false }
    }

    const samplePageNumbers = pickSamplePages(totalPages, MAX_OCR_PAGES)
    const pages = await ocrPages(parser, samplePageNumbers)
    return { text: pages.join('\n\n'), pages, totalPages, usedOcr: true }
  } finally {
    await parser.destroy()
  }
}
