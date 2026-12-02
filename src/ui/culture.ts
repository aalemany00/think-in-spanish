import { completeCulture } from '../logic/culture.ts'
import { saveProfile } from '../data/profile.ts'
import { addJournalEntry } from '../data/journal.ts'
import type { CultureEntry } from '../content/culture.ts'
import type { UserProfile } from '../types.ts'

interface CultureState {
  reflection: string
  saving: boolean
  error: string | null
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

export function mountCulture(
  root: HTMLElement,
  profile: UserProfile,
  entry: CultureEntry,
  heroImageUrl: string | undefined,
  onComplete: (updatedProfile: UserProfile) => void,
  onBack: () => void,
): void {
  const state: CultureState = { reflection: '', saving: false, error: null }
  const [firstSection, ...restSections] = entry.history
  const wordOfTheDay = entry.phrases[0]

  function render() {
    const canComplete = state.reflection.trim().length > 0 && !state.saving

    root.innerHTML = `
      <button type="button" class="secondary" data-role="back">← Back</button>
      <div class="culture-cover" style="${heroImageUrl ? `background-image:url('${heroImageUrl}')` : 'background:var(--accent)'}">
        <div>
          <div class="small-label">People, places &amp; language</div>
          <h1>${escapeHtml(entry.title)}</h1>
          <p>Discover the history, people, and everyday expressions behind the words.</p>
        </div>
      </div>

      <div class="editorial-grid">
        <article class="article-main">
          <div class="small-label">01 / A living language</div>
          ${
            entry.history.length > 1
              ? `
          <nav class="toc-nav" aria-label="Jump to a section">
            <span class="toc-nav-label">On this page</span>
            ${entry.history.map((section, i) => `<a class="toc-pill" href="#culture-history-${i}">${escapeHtml(section.heading)}</a>`).join('')}
          </nav>
          `
              : ''
          }
          <h3 id="culture-history-0">${escapeHtml(firstSection.heading)}</h3>
          <p class="drop">${escapeHtml(firstSection.text)}</p>
          ${restSections
            .map(
              (section, i) => `
            <h3 id="culture-history-${i + 1}">${escapeHtml(section.heading)}</h3>
            <p>${escapeHtml(section.text)}</p>
          `,
            )
            .join('')}

          <details class="margin-note" style="border-top:none; padding-top:0;">
            <summary style="cursor:pointer; font-weight:800; color:var(--secondary);">Sources checked for this history</summary>
            <ul>
              ${entry.sources.map((source) => `<li class="hint">${escapeHtml(source)}</li>`).join('')}
            </ul>
          </details>

          <div class="writing-paper">
            <div class="small-label">02 / Una reflexión</div>
            <h2>${escapeHtml(entry.reflectionPrompt)}</h2>
            <textarea data-role="reflection" placeholder="Escribe tu reflexión…">${escapeHtml(state.reflection)}</textarea>
            <button type="button" class="primary" data-role="complete" ${canComplete ? '' : 'disabled'}>
              ${state.saving ? 'Saving…' : 'Save to my journal →'}
            </button>
            <p class="status" role="status">${state.error ? escapeHtml(state.error) : ''}</p>
          </div>
        </article>
        <aside>
          ${
            wordOfTheDay
              ? `
          <div class="margin-note">
            <div class="small-label">Palabra del día</div>
            <h3>${escapeHtml(wordOfTheDay.spanish)}</h3>
            <p>${escapeHtml(wordOfTheDay.english)}${wordOfTheDay.note ? ` — ${escapeHtml(wordOfTheDay.note)}` : ''}</p>
          </div>
          `
              : ''
          }
          <div class="note-card">
            <div class="small-label">Common phrases</div>
            <ul style="padding-left:18px; margin:10px 0 0; font-size:13px; line-height:1.6;">
              ${entry.phrases
                .map(
                  (phrase) =>
                    `<li><strong>${escapeHtml(phrase.spanish)}</strong> — ${escapeHtml(phrase.english)}</li>`,
                )
                .join('')}
            </ul>
          </div>
        </aside>
      </div>
    `

    root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)

    const textarea = root.querySelector<HTMLTextAreaElement>('[data-role="reflection"]')
    textarea?.addEventListener('input', () => {
      state.reflection = textarea.value
      const completeBtn = root.querySelector<HTMLButtonElement>('[data-role="complete"]')
      if (completeBtn) completeBtn.disabled = state.reflection.trim().length === 0 || state.saving
    })

    root.querySelector('[data-role="complete"]')?.addEventListener('click', () => {
      if (!state.reflection.trim() || state.saving) return
      state.saving = true
      state.error = null
      render()

      const patch = completeCulture(profile, entry.dialect)
      saveProfile(profile.uid, patch)
        .then(() => {
          void addJournalEntry(profile.uid, 'reflection', `A cultural reflection · ${entry.dialect}`, state.reflection.trim())
          onComplete({ ...profile, ...patch })
        })
        .catch((err: unknown) => {
          state.error = err instanceof Error ? err.message : String(err)
          state.saving = false
          render()
        })
    })
  }

  render()
}
