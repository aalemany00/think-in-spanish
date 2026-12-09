import * as pdfjs from 'pdfjs-dist'
import type { TextItem } from 'pdfjs-dist/types/src/display/api'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url'
import { createWorker } from 'tesseract.js'

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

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

// OCR is CPU-heavy and now runs in the learner's own browser tab (moved
// here from a Cloud Function — see CLAUDE.md "Card-free deployment" — so
// there's no server time limit anymore, but a very long scanned book would
// still make someone's browser tab churn for a long time with no feedback.
// Same deliberate, honest cap as before: see bookOutline.ts/CLAUDE.md for
// why a capped sample beats a silent, unbounded wait.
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

/**
 * pdf.js's text content is a flat list of positioned runs, not lines — group
 * runs that share roughly the same vertical position into one line (reading
 * top to bottom), same shape pdf-parse produced server-side, since
 * bookOutline.ts's heading heuristic depends on splitting per-page text by
 * newline.
 */
function joinTextItemsAsLines(items: TextItem[]): string {
  const lines: { y: number; parts: { x: number; text: string }[] }[] = []
  const Y_TOLERANCE = 2
  for (const item of items) {
    if (!item.str) continue
    const y = item.transform[5]
    const x = item.transform[4]
    let line = lines.find((l) => Math.abs(l.y - y) <= Y_TOLERANCE)
    if (!line) {
      line = { y, parts: [] }
      lines.push(line)
    }
    line.parts.push({ x, text: item.str })
  }
  return lines
    .sort((a, b) => b.y - a.y)
    .map((l) =>
      l.parts
        .sort((a, b) => a.x - b.x)
        .map((p) => p.text)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .join('\n')
}

async function renderPageToBlob(page: pdfjs.PDFPageProxy): Promise<Blob> {
  const viewport = page.getViewport({ scale: 2 })
  const canvas = document.createElement('canvas')
  canvas.width = viewport.width
  canvas.height = viewport.height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Could not get a 2D canvas context for OCR rendering.')
  await page.render({ canvasContext: context, viewport, canvas }).promise
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Canvas toBlob failed.'))), 'image/png')
  })
}

async function ocrPages(doc: pdfjs.PDFDocumentProxy, pageNumbers: number[]): Promise<string[]> {
  const worker = await createWorker('spa')
  try {
    const texts: string[] = []
    for (const pageNumber of pageNumbers) {
      const page = await doc.getPage(pageNumber)
      const blob = await renderPageToBlob(page)
      const { data } = await worker.recognize(blob)
      texts.push(data.text)
    }
    return texts
  } finally {
    await worker.terminate()
  }
}

/**
 * Reads a PDF's complete text, entirely in the browser — moved off a
 * Firebase Cloud Function (see CLAUDE.md "Card-free deployment") so this
 * works on the deployed GitHub Pages site with no server at all; the file
 * never leaves the learner's own device. Falls back to OCR (tesseract.js,
 * no external API/cloud OCR service — stays card-free) only when the real
 * text layer is too sparse to be the book's actual prose, i.e. a scanned
 * document — capped to a representative page sample for the reason above.
 */
export async function extractBookText(file: Blob | ArrayBuffer): Promise<ExtractedBook> {
  const data = file instanceof ArrayBuffer ? file : await file.arrayBuffer()
  const loadingTask = pdfjs.getDocument({ data })
  const doc = await loadingTask.promise
  try {
    const totalPages = doc.numPages
    const pageTexts: string[] = []
    let totalChars = 0
    for (let i = 1; i <= totalPages; i++) {
      const page = await doc.getPage(i)
      const content = await page.getTextContent()
      const text = joinTextItemsAsLines(content.items as TextItem[])
      pageTexts.push(text)
      totalChars += text.replace(/\s/g, '').length
    }
    const avgCharsPerPage = totalPages > 0 ? totalChars / totalPages : 0

    if (avgCharsPerPage >= MIN_CHARS_PER_PAGE_FOR_TEXT_LAYER) {
      return { text: pageTexts.join('\n\n'), pages: pageTexts, totalPages, usedOcr: false }
    }

    const samplePageNumbers = pickSamplePages(totalPages, MAX_OCR_PAGES)
    const ocrTexts = await ocrPages(doc, samplePageNumbers)
    return { text: ocrTexts.join('\n\n'), pages: ocrTexts, totalPages, usedOcr: true }
  } finally {
    await loadingTask.destroy()
  }
}
