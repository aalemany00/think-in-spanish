import { callWorker } from '../data/workerClient.ts'
import { addMyBook, deleteMyBook, getMyBooks, markBookAnalyzing, saveBookAssessment, saveBookAssessmentFailure } from '../data/myBooks.ts'
import { getLocalFile } from '../data/localFiles.ts'
import { getTopicReadingRec, saveTopicReadingRec } from '../data/topicReadingRecs.ts'
import { getLibraryFileBlob, getLibraryOutline, isLibraryFileLoaded, saveLibraryOutline } from '../data/library.ts'
import { knownCatalogNoteFor } from '../logic/bookCatalog.ts'
import { extractBookText } from '../logic/bookText.ts'
import { computeBookStats, sampleExcerpts } from '../logic/bookStats.ts'
import { extractChapterOutline } from '../logic/bookOutline.ts'
import { ROADMAP_LEVELS, type RoadmapTopic } from '../content/roadmap.ts'
import { currentLevel, isLevelComplete } from '../logic/roadmap.ts'
import { isLibraryBookId, libraryBookId, libraryBookSources, rawLibraryItemId } from '../logic/topicReadingSources.ts'
import { dialectAdjective } from '../logic/dialects.ts'
import { STRUGGLE_OPTIONS } from './onboardingContent.ts'
import type { BookAssessment, BookKind, BookLevelFit, ChapterOutlineEntry, MyBook, TopicReadingRec, UserProfile } from '../types.ts'

/** A Library grammar/heritage-OER book loaded on this device, with its (cached) chapter outline — a reading-recommendation source alongside "your own books" (Adrian: "learning the heritage is just as important as learning the language"). Built fresh each scan, not stored in Firestore — the Library catalog itself is static content, not per-user data. */
interface LibraryBookCandidate {
  id: string
  title: string
  author?: string
  outline: ChapterOutlineEntry[]
}

const BOOK_KIND_LABELS: Record<BookKind, string> = {
  textbook: 'Textbook',
  workbook: 'Workbook',
  novel: 'Novel or reading book',
}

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

interface AnalyzeBookResponse {
  levelFit: BookLevelFit
  recommendation: string
  roadmapFit?: string
}

interface RecommendTopicReadingResponse {
  recommendation: string
  sources: { bookId: string; chapterTitle: string; pageRange: string; hasPracticeProblems: boolean }[]
}

interface RoadmapState {
  myBooks: MyBook[]
  loading: boolean
  error: string | null
  // Upload form
  newBookTitle: string
  newBookAuthor: string
  newBookKind: BookKind
  selectedFile: File | null
  uploading: boolean
  // Book ids currently mid-analysis — a Set so more than one can run at once
  analyzingBookIds: Set<string>
  // Per-topic reading recommendations, keyed by topic id — undefined means
  // "not loaded this session yet" (triggers a lazy fetch-or-compute); a
  // loaded TopicReadingRec may still have an empty `sources` array (an
  // honest "nothing fits well" answer), which is not the same as undefined.
  topicReadingRecs: Record<string, TopicReadingRec | undefined>
  loadingTopicReadingIds: Set<string>
}

/**
 * A learner's own uploaded book, read end to end and judged against their
 * current level — not a per-topic page citation anymore (that design read
 * as busywork; see CLAUDE.md "A real copyright boundary, revisited"). The
 * file itself lives only in this device's IndexedDB (src/data/localFiles.ts)
 * — its text is extracted right here in the browser and sent only as far
 * as the Cloudflare Worker relay for one written assessment; the file
 * itself, and its full extracted text, are never uploaded anywhere.
 */
export function mountRoadmap(root: HTMLElement, profile: UserProfile, onBack: () => void): void {
  const state: RoadmapState = {
    myBooks: [],
    loading: true,
    error: null,
    newBookTitle: '',
    newBookAuthor: '',
    newBookKind: 'textbook',
    selectedFile: null,
    uploading: false,
    analyzingBookIds: new Set(),
    topicReadingRecs: {},
    loadingTopicReadingIds: new Set(),
  }

  // Scanned once per mount (memoized), not per topic — a Library book's
  // text only needs extracting once per device; see getLibraryOutline's
  // own cache for why repeat visits across sessions are instant too.
  let libraryCandidatesPromise: Promise<LibraryBookCandidate[]> | null = null

  /**
   * Only a book actually loaded on this device is a candidate — same
   * honest, silent degradation as everywhere else (nothing nags you to go
   * load one); see the "not loaded" scoping decision in LOG.md. A book
   * written for a different dialect than this learner's own (e.g. Speaking
   * Boricua for a non-PR learner) is excluded the same way, before even
   * checking whether it's loaded — citing a different dialect's grammar as
   * "your" reading material would be a real mismatch, same reasoning as the
   * Library page's own "loaded sources in a different dialect" callout and
   * Reference's reading-list decision, just silent here since there's
   * nothing for the learner to decide on a recommendation they never saw.
   */
  async function scanLibraryBookCandidates(): Promise<LibraryBookCandidate[]> {
    const candidates: LibraryBookCandidate[] = []
    for (const source of libraryBookSources()) {
      if (source.dialect !== undefined && source.dialect !== profile.dialect) continue
      if (!(await isLibraryFileLoaded(source.storagePath))) continue
      let cached = await getLibraryOutline(source.itemId)
      if (!cached) {
        const blob = await getLibraryFileBlob(source.storagePath)
        if (!blob) continue
        const extracted = await extractBookText(blob)
        cached = { outline: extractChapterOutline(extracted.pages), usedOcr: extracted.usedOcr, extractedAt: new Date().toISOString() }
        await saveLibraryOutline(source.itemId, cached)
      }
      if (cached.outline.length > 0) candidates.push({ id: source.itemId, title: source.title, author: source.author, outline: cached.outline })
    }
    return candidates
  }

  function getLibraryBookCandidates(): Promise<LibraryBookCandidate[]> {
    if (!libraryCandidatesPromise) libraryCandidatesPromise = scanLibraryBookCandidates()
    return libraryCandidatesPromise
  }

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
      const blob = await getLocalFile(book.localFileKey)
      if (!blob) throw new Error("Couldn't find this book's file on this device — it may have only been uploaded on a different device or browser.")

      // Reading, stats, excerpt sampling, and the chapter outline all run
      // right here in the browser now (see src/logic/bookText.ts/
      // bookStats.ts/bookOutline.ts) — the Worker relay never sees the
      // book's file at all, only the already-extracted text. Novels never
      // get an outline (never a recommendation source — see BookKind).
      const extracted = await extractBookText(blob)
      const stats = computeBookStats(extracted.text)
      const excerpts = sampleExcerpts(extracted.pages)
      const outline = book.kind === 'novel' ? [] : extractChapterOutline(extracted.pages)

      const roadmapLevelTitles = [...ROADMAP_LEVELS].sort((a, b) => a.order - b.order).map((l) => l.title)
      const result = await callWorker<AnalyzeBookResponse>('/analyzeBook', {
        title: book.title,
        author: book.author,
        kind: book.kind,
        dialectAdjective: dialectAdjective(profile.dialect),
        level: profile.level.replace('_', ' '),
        focusAreas: focusAreaLabels(profile),
        knownCatalogNote: knownCatalogNoteFor(book.title),
        roadmapLevelTitles,
        stats,
        excerpts,
      })
      const assessment: BookAssessment = {
        levelFit: result.levelFit,
        recommendation: result.recommendation,
        roadmapFit: result.roadmapFit,
        stats,
        usedOcr: extracted.usedOcr,
        outline,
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

  /** Novels are never a source (Adrian: "for normal books for reading, no need for recommendations") — only a textbook/workbook with a successful, non-empty outline is actually useful to recommend from. */
  function eligibleBooksForReading(): MyBook[] {
    return state.myBooks.filter(
      (b) => b.kind !== 'novel' && b.assessmentStatus === 'ready' && (b.assessment?.outline.length ?? 0) > 0,
    )
  }

  /**
   * The topic right before this one in the whole roadmap's order — not this
   * topic itself. By definition the up-next topic has no recorded
   * performance yet (that's why it needs a reading recommendation before
   * attempting it); the real "how are they doing" signal is how they did on
   * what they *just* finished, which shapes whether to prep lightly or
   * reinforce first (see Adrian's own framing: "if you picked up a topic
   * really quickly... if you're struggling, then it could have you reread").
   */
  function previousTopic(topic: RoadmapTopic): RoadmapTopic | undefined {
    const allTopics = [...ROADMAP_LEVELS].sort((a, b) => a.order - b.order).flatMap((l) => l.topics)
    const index = allTopics.findIndex((t) => t.id === topic.id)
    return index > 0 ? allTopics[index - 1] : undefined
  }

  /** A fingerprint of everything that could change the right answer for this topic — if this still matches a cached rec, there's no need to call Groq again. A Library candidate's own fingerprint is just its id: once loaded+extracted on this device its outline never silently changes (unlike a MyBook, which can be re-analyzed). */
  function basisFor(
    myBooks: MyBook[],
    libraryBooks: LibraryBookCandidate[],
    performance: { correct: number; total: number } | undefined,
  ): string {
    const myBookPart = myBooks
      .map((b) => `${b.id}:${b.assessment?.analyzedAt}`)
      .sort()
      .join(',')
    const libraryPart = libraryBooks
      .map((b) => b.id)
      .sort()
      .join(',')
    const perfPart = performance ? `${performance.correct}/${performance.total}` : 'none'
    return `${myBookPart}|${libraryPart}|${perfPart}`
  }

  async function ensureTopicReadingRec(topic: RoadmapTopic, force = false): Promise<void> {
    if (!force && (state.topicReadingRecs[topic.id] !== undefined || state.loadingTopicReadingIds.has(topic.id))) return
    if (force && state.loadingTopicReadingIds.has(topic.id)) return
    state.loadingTopicReadingIds.add(topic.id)
    render()
    try {
      const myBooks = eligibleBooksForReading()
      const libraryBooks = await getLibraryBookCandidates()
      if (myBooks.length === 0 && libraryBooks.length === 0) return // nothing to recommend from — no network call needed
      const priorLessonId = previousTopic(topic)?.lessonId
      const performance = priorLessonId ? profile.lessonPerformance[priorLessonId] : undefined
      const basis = basisFor(myBooks, libraryBooks, performance)
      const cached = force ? null : await getTopicReadingRec(profile.uid, topic.id)
      if (cached && cached.basis === basis) {
        state.topicReadingRecs[topic.id] = cached
        render()
        return
      }
      const result = await callWorker<RecommendTopicReadingResponse>('/recommendTopicReading', {
        topicTitle: topic.title,
        topicSummary: topic.summary,
        dialectAdjective: dialectAdjective(profile.dialect),
        level: profile.level.replace('_', ' '),
        performance,
        books: [
          ...myBooks.map((b) => ({
            bookId: b.id,
            title: b.title,
            author: b.author,
            kind: b.kind as 'textbook' | 'workbook',
            outline: b.assessment?.outline ?? [],
          })),
          ...libraryBooks.map((b) => ({
            bookId: libraryBookId(b.id),
            title: b.title,
            author: b.author,
            kind: 'textbook' as const,
            outline: b.outline,
          })),
        ],
      })
      const rec: TopicReadingRec = {
        topicId: topic.id,
        recommendation: result.recommendation,
        sources: result.sources.map((s) => {
          const fromLibrary = isLibraryBookId(s.bookId)
          const rawId = fromLibrary ? rawLibraryItemId(s.bookId) : s.bookId
          const bookTitle = fromLibrary
            ? (libraryBooks.find((b) => b.id === rawId)?.title ?? rawId)
            : (myBooks.find((b) => b.id === rawId)?.title ?? rawId)
          return { ...s, bookTitle, fromLibrary }
        }),
        basis,
        computedAt: new Date().toISOString(),
      }
      await saveTopicReadingRec(profile.uid, topic.id, rec)
      state.topicReadingRecs[topic.id] = rec
    } catch (err) {
      // An honest, non-blocking failure — the rest of the topic card still
      // renders fine; just no reading recommendation this time.
      state.topicReadingRecs[topic.id] = {
        topicId: topic.id,
        recommendation: `Couldn't generate a reading recommendation: ${err instanceof Error ? err.message : String(err)}`,
        sources: [],
        basis: '',
        computedAt: new Date().toISOString(),
      }
    } finally {
      state.loadingTopicReadingIds.delete(topic.id)
      render()
    }
  }

  function renderTopicReading(topic: RoadmapTopic): string {
    if (state.loadingTopicReadingIds.has(topic.id)) {
      return `<p class="quiet" style="margin:8px 0 0;">📚 Checking your books and loaded Library references for what to read before this topic…</p>`
    }
    const rec = state.topicReadingRecs[topic.id]
    if (!rec) return '' // not kicked off yet this render — ensureTopicReadingRec below will trigger it
    return `
      <div class="note-card" style="margin:8px 0 0;">
        <div class="small-label">📚 Recommended reading</div>
        <p style="margin:4px 0 4px;">${escapeHtml(rec.recommendation)}</p>
        ${rec.sources
          .map(
            (s) => `
          <p class="quiet" style="margin:0 0 2px; font-size:0.9em;">
            — <strong>${escapeHtml(s.bookTitle)}</strong>${s.fromLibrary ? ' <span title="From your loaded Library references">📚 Library</span>' : ''}: ${escapeHtml(s.chapterTitle)}${s.pageRange ? ` (${escapeHtml(s.pageRange)})` : ''}${s.hasPracticeProblems ? ' — includes practice problems' : ''}
          </p>
        `,
          )
          .join('')}
        <button type="button" class="secondary" data-role="refresh-topic-reading" data-topic="${topic.id}" style="margin-top:6px;">Refresh</button>
      </div>
    `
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
        <p class="quiet" style="margin:4px 0 10px;">Upload a book you already own — a textbook, workbook, novel, whatever — and this reads it end to end and tells you honestly how it fits where you are right now: too easy, a good stretch, or better saved for later. This app only ever stores the file itself, never its text. The per-topic reading recommendation below also draws from any grammar reference or heritage-learner textbook you've already loaded in the Library — tagged "📚 Library" when it's the source.</p>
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
                  <span class="quiet" style="font-size:0.85em;">· ${escapeHtml(BOOK_KIND_LABELS[b.kind])}</span>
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
              <span>What kind of book is this?</span>
              <select data-role="new-book-kind">
                ${(Object.keys(BOOK_KIND_LABELS) as BookKind[])
                  .map((k) => `<option value="${k}" ${state.newBookKind === k ? 'selected' : ''}>${escapeHtml(BOOK_KIND_LABELS[k])}</option>`)
                  .join('')}
              </select>
              <span class="quiet" style="font-size:0.85em;">Textbooks/workbooks can get per-topic reading recommendations below; novels only get the overall fit assessment above.</span>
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
        ${isUpNext ? renderTopicReading(topic) : ''}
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

    // Lazy, on-demand per-topic reading recommendation for the current
    // up-next topic only — never precomputed for the whole roadmap.
    // Deferred past this call stack (ensureTopicReadingRec runs synchronously
    // up to its first await) so it can't trigger a reentrant render() call
    // while this render() is still attaching its own listeners below, which
    // would otherwise double every listener on the page.
    if (upNextTopic) queueMicrotask(() => void ensureTopicReadingRec(upNextTopic))

    // --- Upload-a-book form ---
    const titleInput = root.querySelector<HTMLInputElement>('[data-role="new-book-title"]')
    const authorInput = root.querySelector<HTMLInputElement>('[data-role="new-book-author"]')
    const kindSelect = root.querySelector<HTMLSelectElement>('[data-role="new-book-kind"]')
    const fileInput = root.querySelector<HTMLInputElement>('[data-role="new-book-file"]')
    titleInput?.addEventListener('input', () => {
      state.newBookTitle = titleInput.value
    })
    authorInput?.addEventListener('input', () => {
      state.newBookAuthor = authorInput.value
    })
    kindSelect?.addEventListener('change', () => {
      state.newBookKind = kindSelect.value as BookKind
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
      addMyBook(profile.uid, title, state.newBookAuthor.trim() || undefined, state.newBookKind, file)
        .then(async (bookId) => {
          state.newBookTitle = ''
          state.newBookAuthor = ''
          state.newBookKind = 'textbook'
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
    root.querySelectorAll<HTMLButtonElement>('[data-role="refresh-topic-reading"]').forEach((button) => {
      button.addEventListener('click', () => {
        const topicId = button.dataset.topic
        const topic = sorted.flatMap((l) => l.topics).find((t) => t.id === topicId)
        if (topic) void ensureTopicReadingRec(topic, true)
      })
    })
  }

  render()
  void refresh()
}
