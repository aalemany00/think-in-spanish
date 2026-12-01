import { addJournalEntry, getJournalEntries } from '../data/journal.ts'
import type { JournalEntry, JournalEntryKind, UserProfile } from '../types.ts'

const FILTERS: { id: JournalEntryKind | 'all'; label: string }[] = [
  { id: 'all', label: 'All entries' },
  { id: 'expression', label: 'Expressions' },
  { id: 'correction', label: 'Tutor notes' },
  { id: 'reflection', label: 'Reflections' },
  { id: 'milestone', label: 'Milestones' },
]

interface JournalState {
  entries: JournalEntry[]
  filter: JournalEntryKind | 'all'
  loading: boolean
  error: string | null
  writing: boolean
  newTitle: string
  newBody: string
  saving: boolean
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function mountJournal(root: HTMLElement, profile: UserProfile, onBack: () => void): void {
  const state: JournalState = {
    entries: [],
    filter: 'all',
    loading: true,
    error: null,
    writing: false,
    newTitle: '',
    newBody: '',
    saving: false,
  }

  async function refresh() {
    try {
      state.entries = await getJournalEntries(profile.uid)
      state.error = null
    } catch (err) {
      state.error = err instanceof Error ? err.message : String(err)
    }
    state.loading = false
    render()
  }

  function render() {
    const visible = state.entries.filter((e) => state.filter === 'all' || e.kind === state.filter)

    root.innerHTML = `
      <div class="onboarding">
        <div class="nav">
          <button type="button" data-role="back">Back</button>
        </div>
        <div class="subhead">
          <div class="eyebrow">Mi diario · your personal notebook</div>
          <h1>Las palabras que llevo.</h1>
          <p>A quiet record of everything you are learning — lesson completions, tutor corrections, and your own reflections, saved automatically as you go.</p>
        </div>

        <div class="journal-top">
          <div class="journal-cover">
            <div class="small-label">A note to yourself</div>
            <h2>No tienes que empezar de cero.</h2>
            <p>Every conversation, every mistake, every little discovery belongs here.</p>
          </div>
          <div class="panel">
            <div class="small-label">Your collection</div>
            <h2 style="margin:10px 0;">${state.entries.length} ${state.entries.length === 1 ? 'entry' : 'entries'}</h2>
            <p class="quiet">Auto-saved plus your own written notes.</p>
            <button type="button" class="secondary" data-role="toggle-write" style="margin-top:12px;">${state.writing ? 'Cancel' : '＋ Write a note'}</button>
          </div>
        </div>

        ${
          state.writing
            ? `
          <div class="writing-paper">
            <div class="small-label">New note</div>
            <h2>What's on your mind?</h2>
            <label class="field">
              <span>Title</span>
              <input type="text" data-role="new-title" value="${escapeHtml(state.newTitle)}" />
            </label>
            <label class="field">
              <span>Your note</span>
              <textarea data-role="new-body">${escapeHtml(state.newBody)}</textarea>
            </label>
            <div class="nav">
              <button type="button" data-role="save-entry" ${state.saving ? 'disabled' : ''}>${state.saving ? 'Saving…' : 'Save note'}</button>
            </div>
          </div>
        `
            : ''
        }

        ${state.error ? `<p class="hint error">${escapeHtml(state.error)}</p>` : ''}

        <div class="journal-tabs">
          ${FILTERS.map(
            (f) => `<button type="button" data-filter="${f.id}" class="${state.filter === f.id ? 'active' : ''}">${f.label}</button>`,
          ).join('')}
        </div>

        ${
          state.loading
            ? '<p class="hint">Loading…</p>'
            : visible.length === 0
              ? '<p class="quiet">No entries in this category yet.</p>'
              : `<div class="journal-grid">
                  ${visible
                    .map(
                      (e) => `
                    <article class="journal-entry ${e.kind}">
                      <div class="tagline"><span>${e.kind}</span><span>${formatDate(e.createdAt)}</span></div>
                      <h3>${escapeHtml(e.title)}</h3>
                      <p>${escapeHtml(e.body)}</p>
                    </article>
                  `,
                    )
                    .join('')}
                </div>`
        }
      </div>
    `

    root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)

    root.querySelector('[data-role="toggle-write"]')?.addEventListener('click', () => {
      state.writing = !state.writing
      render()
    })

    const titleInput = root.querySelector<HTMLInputElement>('[data-role="new-title"]')
    const bodyInput = root.querySelector<HTMLTextAreaElement>('[data-role="new-body"]')
    titleInput?.addEventListener('input', () => {
      state.newTitle = titleInput.value
    })
    bodyInput?.addEventListener('input', () => {
      state.newBody = bodyInput.value
    })

    root.querySelector('[data-role="save-entry"]')?.addEventListener('click', () => {
      const title = state.newTitle.trim()
      const body = state.newBody.trim()
      if (!title || !body) return
      state.saving = true
      render()
      addJournalEntry(profile.uid, 'reflection', title, body)
        .then(() => {
          state.newTitle = ''
          state.newBody = ''
          state.writing = false
          state.saving = false
          return refresh()
        })
        .catch((err: unknown) => {
          state.error = err instanceof Error ? err.message : String(err)
          state.saving = false
          render()
        })
    })

    root.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter as JournalEntryKind | 'all'
        render()
      })
    })
  }

  render()
  void refresh()
}
