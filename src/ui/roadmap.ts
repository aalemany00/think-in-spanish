import { httpsCallable } from 'firebase/functions'
import { functions } from '../firebase.ts'
import { addMyBook, deleteMyBook, getMyBooks, markBookAnalyzing, saveBookAssessment, saveBookAssessmentFailure } from '../data/myBooks.ts'
import { knownCatalogNoteFor } from '../logic/bookCatalog.ts'
import { ROADMAP_LEVELS, type RoadmapTopic } from '../content/roadmap.ts'
import { currentLevel, isLevelComplete } from '../logic/roadmap.ts'
import { STRUGGLE_OPTIONS } from './onboardingContent.ts'
import type { BookAssessment, BookLevelFit, MyBook, UserProfile } from '../types.ts'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

function focusAreaLabels(profile: UserProfile): string[] {
  return profile.focusAreas.map((id) => STRUGGLE_OPTIONS.find((o) => o.id === id)?.label ?? id)
}

const LEVEL_FIT_LABELS: Record<BookLevelFit, string> = {
  too_easy: '😌 Too easy for you right now',
  good_fit: '✅ A good fit right now',
  stretch: '🚀 A real stretch — in a good way',
  too_advanced: '⏳ Not quite yet',
}

interface AnalyzeBookRequest {
  storagePath: string
  title: string
  author?: string
  dialect: string
  level: string
  focusAreas?: string[]
  knownCatalogNote?: string
  roadmapLevelTitles: string[]
}

interface AnalyzeBookResponse {
  levelFit: BookLevelFit
  recommendation: string
  roadmapFit?: string
  stats: BookAssessment['stats']
  usedOcr: boolean
}

interface RoadmapState {
  myBooks: MyBook[]
  loading: boolean
  error: string | null
  // Upload form
  newBookTitle: string
  newBookAuthor: string
  selectedFile: File | null
  uploading: boolean
  // Book ids currently mid-analysis — a Set so more than one can run at once
  analyzingBookIds: Set<string>
}

/**
 * A learner's own uploaded book, read end to end and judged against their
 * current level — not a per-topic page citation anymore (that design read
 * as busywork; see CLAUDE.md "A real copyright boundary, revisited"). The
 * book's own text is read transiently, server-side, to produce one written
 * assessment; it's never stored or displayed, only the assessment is.
 * Storage itself isn't enabled on the real deployed project yet (see
 * firebase.ts), so — same as the pre-cataloged Library — this only
 * actually works against the local emulator until that changes.
 */
export function mountRoadmap(root: HTMLElement, profile: UserProfile, onBack: () => void): void {
  const state: RoadmapState = {
    myBooks: [],
    loading: true,
    error: null,
    newBookTitle: '',
    newBookAuthor: '',
    selectedFile: null,
    uploading: false,
    analyzingBookIds: new Set(),
  }

  const analyzeBookFn = httpsCallable<AnalyzeBookRequest, AnalyzeBookResponse>(functions, 'analyzeBook')

  async function refresh() {
    try {
      state.myBooks = await getMyBooks(profile.uid)
      state.error = null
    } catch (err) {
      state.error = err instanceof Error ? err.message : String(err)
    }
    state.loading = false
    render()
  }

  async function runAnalysis(book: MyBook) {
    state.analyzingBookIds.add(book.id)
    render()
    try {
      await markBookAnalyzing(profile.uid, book.id)
      const roadmapLevelTitles = [...ROADMAP_LEVELS].sort((a, b) => a.order - b.order).map((l) => l.title)
      const result = await analyzeBookFn({
        storagePath: book.storagePath,
        title: book.title,
        author: book.author,
        dialect: profile.dialect,
        level: profile.level.replace('_', ' '),
        focusAreas: focusAreaLabels(profile),
        knownCatalogNote: knownCatalogNoteFor(book.title),
        roadmapLevelTitles,
      })
      const assessment: BookAssessment = {
        levelFit: result.data.levelFit,
        recommendation: result.data.recommendation,
        roadmapFit: result.data.roadmapFit,
        stats: result.data.stats,
        usedOcr: result.data.usedOcr,
        analyzedAt: new Date().toISOString(),
      }
      await saveBookAssessment(profile.uid, book.id, assessment)
    } catch (err) {
      await saveBookAssessmentFailure(profile.uid, book.id, err instanceof Error ? err.message : String(err)).catch(() => {})
    } finally {
      state.analyzingBookIds.delete(book.id)
      await refresh()
    }
  }

  function renderBookAssessment(book: MyBook): string {
    if (state.analyzingBookIds.has(book.id) || book.assessmentStatus === 'analyzing') {
      return `<p class="quiet" style="margin:6px 0 0;">Reading the whole book and judging where it fits for you — this can take a minute…</p>`
    }
    if (book.assessmentStatus === 'failed') {
      return `
        <p class="hint error" style="margin:6px 0 0;">Couldn't analyze this book${book.assessmentError ? `: ${escapeHtml(book.assessmentError)}` : '.'}</p>
        <button type="button" class="secondary" data-role="analyze-book" data-book="${book.id}" style="margin-top:4px;">Try again</button>
      `
    }
    if (book.assessmentStatus === 'ready' && book.assessment) {
      const a = book.assessment
      return `
        <p style="margin:6px 0 2px; font-weight:700;">${LEVEL_FIT_LABELS[a.levelFit]}${a.roadmapFit ? ` — ${escapeHtml(a.roadmapFit)}` : ''}</p>
        <p style="margin:0 0 4px;">${escapeHtml(a.recommendation)}</p>
        <p class="quiet" style="margin:0 0 4px; font-size:0.85em;">
          ${a.usedOcr ? 'Read via OCR (no selectable text layer in this file) — ' : ''}${a.stats.wordCount.toLocaleString()} words across the book, avg. sentence length ${a.stats.averageSentenceLength.toFixed(1)} words.
        </p>
        <button type="button" class="secondary" data-role="analyze-book" data-book="${book.id}">Re-analyze</button>
      `
    }
    return `<button type="button" class="secondary" data-role="analyze-book" data-book="${book.id}">Analyze this book</button>`
  }

  function renderMyBooks(): string {
    return `
      <div class="note-card" style="margin-bottom:16px;">
        <div class="small-label">Your own books</div>
        <p class="quiet" style="margin:4px 0 10px;">Upload a book you already own — a textbook, workbook, novel, whatever — and this reads it end to end and tells you honestly how it fits where you are right now: too easy, a good stretch, or better saved for later. This app only ever stores the file itself, never its text.</p>
        ${
          state.loading
            ? '<p class="hint">Loading…</p>'
            : state.myBooks.length === 0
              ? '<p class="quiet">No books uploaded yet.</p>'
              : state.myBooks
                .map(
                  (b) => `
              <div style="margin:4px 0 14px; padding-bottom:10px; border-bottom:1px solid var(--line);">
                <p style="margin:0;">
                  📖 <strong>${escapeHtml(b.title)}</strong>${b.author ? ` — ${escapeHtml(b.author)}` : ''}
                  <button type="button" class="secondary" data-role="delete-book" data-book="${b.id}">Delete</button>
                </p>
                ${renderBookAssessment(b)}
              </div>
            `,
                )
                .join('')
        }
        <details style="margin-top:10px;">
          <summary style="cursor:pointer; font-weight:800; color:var(--secondary);">＋ Upload a book</summary>
          <div style="margin-top:8px;">
            <label class="field">
              <span>Title</span>
              <input type="text" data-role="new-book-title" value="${escapeHtml(state.newBookTitle)}" />
            </label>
            <label class="field">
              <span>Author (optional)</span>
              <input type="text" data-role="new-book-author" value="${escapeHtml(state.newBookAuthor)}" />
            </label>
            <label class="field">
              <span>File</span>
              <input type="file" data-role="new-book-file" />
            </label>
            <button type="button" data-role="upload-book" ${state.uploading ? 'disabled' : ''}>${state.uploading ? 'Uploading…' : 'Upload'}</button>
          </div>
        </details>
        ${state.error ? `<p class="hint error">${escapeHtml(state.error)}</p>` : ''}
      </div>
    `
  }

  function renderTopic(topic: RoadmapTopic, completedLessonIds: string[], isUpNext: boolean): string {
    const done = topic.lessonId !== undefined && completedLessonIds.includes(topic.lessonId)
    const builtYet = topic.lessonId !== undefined
    const status = done ? '✓ done' : !builtYet ? 'not built yet' : isUpNext ? 'up next' : 'later in this level'
    return `
      <div class="note-card" style="margin-bottom:10px;">
        <p class="quiet" style="margin:0 0 2px;">${escapeHtml(status)}</p>
        <h3 style="margin:0 0 4px;">${escapeHtml(topic.title)}</h3>
        <p style="margin:0;">${escapeHtml(topic.summary)}</p>
        ${topic.resourceNote ? `<p class="quiet" style="margin:6px 0 0;">Deeper practice: ${escapeHtml(topic.resourceNote)}</p>` : ''}
      </div>
    `
  }

  function render(): void {
    const sorted = [...ROADMAP_LEVELS].sort((a, b) => a.order - b.order)
    const active = currentLevel(profile.completedLessonIds)
    const activeIndex = sorted.findIndex((l) => l.id === active.id)
    const upNextTopic = active.topics.find((t) => !(t.lessonId && profile.completedLessonIds.includes(t.lessonId)))

    root.innerHTML = `
      <div class="subhead">
        <div class="eyebrow">Tu camino · your path</div>
        <h1>El viaje completo.</h1>
        <p>Where you are, and what's still ahead — a little at a time, not all at once.</p>
      </div>

      <div class="editorial-grid">
        <article class="article-main">
          ${renderMyBooks()}
          ${sorted
            .map((level, i) => {
              if (i < activeIndex) {
                return `<div class="note-card" style="margin-bottom:10px;"><p style="margin:0;">✓ <strong>${escapeHtml(level.title)}</strong> — done</p></div>`
              }
              if (i === activeIndex) {
                const complete = isLevelComplete(level, profile.completedLessonIds)
                return `
                  <div class="note-card" style="margin-bottom:14px; border-width:2px;">
                    <div class="small-label">Right now</div>
                    <h2 style="margin:4px 0 2px;">${escapeHtml(level.title)}</h2>
                    <p class="quiet" style="margin:0 0 12px;">${escapeHtml(level.blurb)}</p>
                    ${
                      level.topics.every((t) => !t.lessonId)
                        ? `<p class="quiet">This level's actual lessons haven't been built yet — the topics below are the real plan, not filler.</p>`
                        : ''
                    }
                    ${level.topics.map((t) => renderTopic(t, profile.completedLessonIds, !complete && t.id === upNextTopic?.id)).join('')}
                  </div>
                `
              }
              return `
                <div class="note-card" style="margin-bottom:10px; opacity:0.7;">
                  <p class="quiet" style="margin:0 0 2px;">Later</p>
                  <h3 style="margin:0 0 4px;">${escapeHtml(level.title)}</h3>
                  <p style="margin:0;">${escapeHtml(level.blurb)}</p>
                </div>
              `
            })
            .join('')}
        </article>
      </div>

      <button type="button" class="secondary" data-role="back" style="margin-top:20px;">← Back</button>
    `

    root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)

    // --- Upload-a-book form ---
    const titleInput = root.querySelector<HTMLInputElement>('[data-role="new-book-title"]')
    const authorInput = root.querySelector<HTMLInputElement>('[data-role="new-book-author"]')
    const fileInput = root.querySelector<HTMLInputElement>('[data-role="new-book-file"]')
    titleInput?.addEventListener('input', () => {
      state.newBookTitle = titleInput.value
    })
    authorInput?.addEventListener('input', () => {
      state.newBookAuthor = authorInput.value
    })
    fileInput?.addEventListener('change', () => {
      state.selectedFile = fileInput.files?.[0] ?? null
    })
    root.querySelector('[data-role="upload-book"]')?.addEventListener('click', () => {
      const title = state.newBookTitle.trim()
      const file = state.selectedFile
      if (!title || !file) {
        state.error = 'A title and a file are both required.'
        render()
        return
      }
      state.uploading = true
      state.error = null
      render()
      addMyBook(profile.uid, title, state.newBookAuthor.trim() || undefined, file)
        .then(async (bookId) => {
          state.newBookTitle = ''
          state.newBookAuthor = ''
          state.selectedFile = null
          state.uploading = false
          await refresh()
          const book = state.myBooks.find((b) => b.id === bookId)
          if (book) void runAnalysis(book)
        })
        .catch((err: unknown) => {
          state.error = err instanceof Error ? err.message : String(err)
          state.uploading = false
          render()
        })
    })
    root.querySelectorAll<HTMLButtonElement>('[data-role="delete-book"]').forEach((button) => {
      button.addEventListener('click', () => {
        const book = state.myBooks.find((b) => b.id === button.dataset.book)
        if (!book) return
        void deleteMyBook(profile.uid, book)
          .then(refresh)
          .catch((err: unknown) => {
            state.error = err instanceof Error ? err.message : String(err)
            render()
          })
      })
    })
    root.querySelectorAll<HTMLButtonElement>('[data-role="analyze-book"]').forEach((button) => {
      button.addEventListener('click', () => {
        const book = state.myBooks.find((b) => b.id === button.dataset.book)
        if (book) void runAnalysis(book)
      })
    })
  }

  render()
  void refresh()
}
