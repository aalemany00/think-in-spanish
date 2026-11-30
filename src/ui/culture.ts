import { completeCulture } from '../logic/culture.ts'
import { saveProfile } from '../data/profile.ts'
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
  onComplete: (updatedProfile: UserProfile) => void,
  onBack: () => void,
): void {
  const state: CultureState = { reflection: '', saving: false, error: null }

  function render() {
    const canComplete = state.reflection.trim().length > 0 && !state.saving

    root.innerHTML = `
      <div class="onboarding">
        <div class="nav">
          <button type="button" data-role="back">Back</button>
        </div>
        <p class="step-count">Culture</p>
        <h1>${escapeHtml(entry.title)}</h1>

        <div class="skill-row">
          ${entry.history.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}
        </div>

        <div class="skill-row">
          <span style="font-weight:600;">Common phrases</span>
          <ul>
            ${entry.phrases
              .map(
                (phrase) =>
                  `<li><strong>${escapeHtml(phrase.spanish)}</strong> — ${escapeHtml(phrase.english)}${
                    phrase.note ? ` <span class="hint">(${escapeHtml(phrase.note)})</span>` : ''
                  }</li>`,
              )
              .join('')}
          </ul>
        </div>

        <details class="skill-row">
          <summary style="cursor:pointer; font-weight:600;">Sources checked for this history</summary>
          <ul>
            ${entry.sources.map((source) => `<li class="hint">${escapeHtml(source)}</li>`).join('')}
          </ul>
        </details>

        <div class="skill-row">
          <span style="font-weight:600;">Your turn</span>
          <p class="hint">${escapeHtml(entry.reflectionPrompt)}</p>
          <label class="field">
            <span>Write it here</span>
            <textarea data-role="reflection" rows="3" style="font:inherit; padding:0.5rem 0.75rem; border:1px solid var(--border); border-radius:0.4rem;">${escapeHtml(state.reflection)}</textarea>
          </label>
        </div>

        ${state.error ? `<p class="hint error">${escapeHtml(state.error)}</p>` : ''}

        <div class="nav">
          <button type="button" data-role="complete" ${canComplete ? '' : 'disabled'}>
            ${state.saving ? 'Saving…' : 'Mark complete'}
          </button>
        </div>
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
        .then(() => onComplete({ ...profile, ...patch }))
        .catch((err: unknown) => {
          state.error = err instanceof Error ? err.message : String(err)
          state.saving = false
          render()
        })
    })
  }

  render()
}
