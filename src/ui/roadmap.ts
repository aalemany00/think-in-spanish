import { deleteBookLink, getBookLinks, setBookLink } from '../data/bookLinks.ts'
import { getLibraryFileUrl } from '../data/library.ts'
import { addMyBook, deleteMyBook, getMyBooks } from '../data/myBooks.ts'
import { ROADMAP_LEVELS, type RoadmapTopic } from '../content/roadmap.ts'
import { currentLevel, isLevelComplete } from '../logic/roadmap.ts'
import type { BookLink, MyBook, UserProfile } from '../types.ts'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

interface RoadmapState {
  myBooks: MyBook[]
  bookLinks: Record<string, BookLink>
  loading: boolean
  error: string | null
  // Upload form
  newBookTitle: string
  newBookAuthor: string
  selectedFile: File | null
  uploading: boolean
  // Per-topic "link a book" inline form — only one open at a time
  linkingTopicId: string | null
  linkBookId: string
  linkPage: string
  savingLink: boolean
  openingBookPath: string | null
}

/**
 * A learner's own uploaded book, linked to a topic's exact page — never this
 * app's content. See types.ts's MyBook/BookLink doc comments and CLAUDE.md
 * "A real copyright boundary" for why this exists instead of baking any
 * textbook's real prose into roadmap.ts/lessons.ts. Storage itself isn't
 * enabled on the real deployed project yet (see firebase.ts), so — same as
 * the pre-cataloged Library — this only actually works against the local
 * emulator until that changes.
 */
export function mountRoadmap(root: HTMLElement, profile: UserProfile, onBack: () => void): void {
  const state: RoadmapState = {
    myBooks: [],
    bookLinks: {},
    loading: true,
    error: null,
    newBookTitle: '',
    newBookAuthor: '',
    selectedFile: null,
    uploading: false,
    linkingTopicId: null,
    linkBookId: '',
    linkPage: '',
    savingLink: false,
    openingBookPath: null,
  }

  async function refresh() {
    try {
      const [myBooks, bookLinks] = await Promise.all([getMyBooks(profile.uid), getBookLinks(profile.uid)])
      state.myBooks = myBooks
      state.bookLinks = bookLinks
      state.error = null
    } catch (err) {
      state.error = err instanceof Error ? err.message : String(err)
    }
    state.loading = false
    render()
  }

  function renderMyBooks(): string {
    return `
      <div class="note-card" style="margin-bottom:16px;">
        <div class="small-label">Your own books</div>
        <p class="quiet" style="margin:4px 0 10px;">Upload a book you already own, then link any topic below to the exact page where it covers that topic — this app only ever stores the file and a page number, never the book's own text.</p>
        ${
          state.loading
            ? '<p class="hint">Loading…</p>'
            : state.myBooks.length === 0
              ? '<p class="quiet">No books uploaded yet.</p>'
              : state.myBooks
                .map(
                  (b) => `
              <p style="margin:4px 0;">
                📖 <strong>${escapeHtml(b.title)}</strong>${b.author ? ` — ${escapeHtml(b.author)}` : ''}
                <button type="button" class="secondary" data-role="delete-book" data-book="${b.id}">Delete</button>
              </p>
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

  function renderBookLinkSection(topic: RoadmapTopic): string {
    const link = state.bookLinks[topic.id]
    const linkedBook = link ? state.myBooks.find((b) => b.id === link.bookId) : undefined

    if (link && linkedBook) {
      return `
        <p class="quiet" style="margin:6px 0 0;">
          📖 Your book: <strong>${escapeHtml(linkedBook.title)}</strong>, p. ${link.page}
          <button type="button" class="secondary" data-role="open-book-link" data-topic="${topic.id}" ${state.openingBookPath === linkedBook.storagePath ? 'disabled' : ''}>${state.openingBookPath === linkedBook.storagePath ? 'Opening…' : 'Open'}</button>
          <button type="button" class="secondary" data-role="unlink-book" data-topic="${topic.id}">Unlink</button>
        </p>
      `
    }

    if (state.linkingTopicId !== topic.id) {
      return `<button type="button" class="secondary" data-role="start-link-book" data-topic="${topic.id}" style="margin-top:6px;">+ Link your own book</button>`
    }

    if (state.myBooks.length === 0) {
      return `<p class="quiet" style="margin:6px 0 0;">Upload a book above first, then come back here to link it. <button type="button" class="secondary" data-role="cancel-book-link">Cancel</button></p>`
    }

    return `
      <div class="note-card" style="margin-top:8px;">
        <label class="field">
          <span>Book</span>
          <select data-role="link-book-select">
            ${state.myBooks.map((b) => `<option value="${b.id}" ${state.linkBookId === b.id ? 'selected' : ''}>${escapeHtml(b.title)}</option>`).join('')}
          </select>
        </label>
        <label class="field">
          <span>Page</span>
          <input type="number" min="1" data-role="link-page-input" value="${escapeHtml(state.linkPage)}" />
        </label>
        <div class="nav">
          <button type="button" data-role="save-book-link" data-topic="${topic.id}" ${state.savingLink ? 'disabled' : ''}>${state.savingLink ? 'Saving…' : 'Save'}</button>
          <button type="button" class="secondary" data-role="cancel-book-link">Cancel</button>
        </div>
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
        ${renderBookLinkSection(topic)}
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
        .then(() => {
          state.newBookTitle = ''
          state.newBookAuthor = ''
          state.selectedFile = null
          state.uploading = false
          return refresh()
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

    // --- Per-topic book-link controls ---
    root.querySelectorAll<HTMLButtonElement>('[data-role="start-link-book"]').forEach((button) => {
      button.addEventListener('click', () => {
        state.linkingTopicId = button.dataset.topic!
        state.linkBookId = state.myBooks[0]?.id ?? ''
        state.linkPage = ''
        render()
      })
    })
    root.querySelector('[data-role="cancel-book-link"]')?.addEventListener('click', () => {
      state.linkingTopicId = null
      render()
    })
    const linkSelect = root.querySelector<HTMLSelectElement>('[data-role="link-book-select"]')
    linkSelect?.addEventListener('change', () => {
      state.linkBookId = linkSelect.value
    })
    const linkPageInput = root.querySelector<HTMLInputElement>('[data-role="link-page-input"]')
    linkPageInput?.addEventListener('input', () => {
      state.linkPage = linkPageInput.value
    })
    root.querySelector('[data-role="save-book-link"]')?.addEventListener('click', (e) => {
      const topicId = (e.currentTarget as HTMLElement).dataset.topic!
      const page = Number(state.linkPage)
      if (!state.linkBookId || !Number.isInteger(page) || page < 1) {
        state.error = 'Pick a book and a real page number.'
        render()
        return
      }
      state.savingLink = true
      state.error = null
      render()
      setBookLink(profile.uid, topicId, state.linkBookId, page)
        .then(() => {
          state.linkingTopicId = null
          state.savingLink = false
          return refresh()
        })
        .catch((err: unknown) => {
          state.error = err instanceof Error ? err.message : String(err)
          state.savingLink = false
          render()
        })
    })
    root.querySelectorAll<HTMLButtonElement>('[data-role="unlink-book"]').forEach((button) => {
      button.addEventListener('click', () => {
        void deleteBookLink(profile.uid, button.dataset.topic!)
          .then(refresh)
          .catch((err: unknown) => {
            state.error = err instanceof Error ? err.message : String(err)
            render()
          })
      })
    })
    root.querySelectorAll<HTMLButtonElement>('[data-role="open-book-link"]').forEach((button) => {
      button.addEventListener('click', () => {
        const link = state.bookLinks[button.dataset.topic!]
        const book = link ? state.myBooks.find((b) => b.id === link.bookId) : undefined
        if (!book) return
        state.openingBookPath = book.storagePath
        render()
        getLibraryFileUrl(profile.uid, book.storagePath)
          .then((url) => {
            window.open(url, '_blank', 'noopener')
            state.openingBookPath = null
            render()
          })
          .catch((err: unknown) => {
            state.error = err instanceof Error ? err.message : String(err)
            state.openingBookPath = null
            render()
          })
      })
    })
  }

  render()
  void refresh()
}
