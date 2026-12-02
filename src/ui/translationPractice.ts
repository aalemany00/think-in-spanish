import { completeTranslation } from '../logic/translationPractice.ts'
import { saveProfile } from '../data/profile.ts'
import { addJournalEntry } from '../data/journal.ts'
import type { TranslationItem } from '../content/translationPractice.ts'
import type { UserProfile } from '../types.ts'

/** 0 = reading + translating to English, 1 = translating back to Spanish (blind), 2 = comparing. */
type Step = 0 | 1 | 2

interface TranslationState {
  step: Step
  toEnglish: string
  backToSpanish: string
  saving: boolean
  error: string | null
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

export function mountTranslationPractice(
  root: HTMLElement,
  profile: UserProfile,
  item: TranslationItem,
  itemNo: number,
  totalItems: number,
  onComplete: (updatedProfile: UserProfile) => void,
  onBack: () => void,
): void {
  const state: TranslationState = { step: 0, toEnglish: '', backToSpanish: '', saving: false, error: null }

  function render() {
    root.innerHTML = `
      <div class="subhead">
        <div class="eyebrow">Traducción bidireccional · ejercicio ${String(itemNo).padStart(2, '0')} de ${String(totalItems).padStart(2, '0')}</div>
        <h1>${escapeHtml(item.topic)}</h1>
        <p>Translate it out, set it aside, then bring it back — comparing the two versions is where the real learning happens.</p>
      </div>
      <div class="editorial-grid">
        <article class="article-main">
          ${
            state.step === 0
              ? `
          <div class="small-label">01 / Read &amp; translate to English</div>
          <p class="drop">${escapeHtml(item.spanish)}</p>
          <div class="writing-paper">
            <h2>Write your own English translation below.</h2>
            <textarea data-role="to-english" placeholder="Your English translation…">${escapeHtml(state.toEnglish)}</textarea>
            <button type="button" class="primary" data-role="next-1" ${state.toEnglish.trim() ? '' : 'disabled'}>Next: translate it back →</button>
          </div>
          `
              : state.step === 1
                ? `
          <div class="small-label">02 / Translate your English back into Spanish</div>
          <div class="note-card">
            <div class="small-label">Your English (from step 1)</div>
            <p>${escapeHtml(state.toEnglish)}</p>
          </div>
          <div class="writing-paper">
            <h2>Without looking at the original, write it back in Spanish.</h2>
            <textarea data-role="back-to-spanish" placeholder="Tu traducción al español…">${escapeHtml(state.backToSpanish)}</textarea>
            <button type="button" class="primary" data-role="next-2" ${state.backToSpanish.trim() ? '' : 'disabled'}>Compare →</button>
          </div>
          `
                : `
          <div class="small-label">03 / Compare</div>
          <div class="lesson-example-grid">
            <div class="example-paper">
              <span>Original</span>
              <strong>${escapeHtml(item.spanish)}</strong>
            </div>
            <div class="example-paper">
              <span>Your back-translation</span>
              <strong>${escapeHtml(state.backToSpanish)}</strong>
            </div>
          </div>
          <p class="quiet">Don't worry about matching it word-for-word — the point is noticing what came back easily and what didn't.</p>
          <div class="writing-paper">
            <button type="button" class="primary" data-role="complete" ${state.saving ? 'disabled' : ''}>
              ${state.saving ? 'Saving…' : 'Mark complete →'}
            </button>
            <p class="status" role="status">${state.error ? escapeHtml(state.error) : ''}</p>
          </div>
          `
          }
        </article>
        <aside>
          <div class="panel">
            <div class="small-label">Your session</div>
            <h2 style="margin-top:10px;">Tres pasos.</h2>
            <div class="stage-list">
              <div class="${state.step === 0 ? 'current' : ''}"><b>${state.step > 0 ? '✓' : '1'}</b>To English</div>
              <div class="${state.step === 1 ? 'current' : ''}"><b>${state.step > 1 ? '✓' : '2'}</b>Back to Spanish</div>
              <div class="${state.step === 2 ? 'current' : ''}"><b>3</b>Compare</div>
            </div>
          </div>
          ${item.note ? `<div class="margin-note"><div class="small-label">Note</div><p>${escapeHtml(item.note)}</p></div>` : ''}
        </aside>
      </div>
      <button type="button" class="secondary" data-role="back" style="margin-top:20px;">← Back</button>
    `

    root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)

    const toEnglish = root.querySelector<HTMLTextAreaElement>('[data-role="to-english"]')
    toEnglish?.addEventListener('input', () => {
      state.toEnglish = toEnglish.value
      const btn = root.querySelector<HTMLButtonElement>('[data-role="next-1"]')
      if (btn) btn.disabled = !state.toEnglish.trim()
    })
    root.querySelector('[data-role="next-1"]')?.addEventListener('click', () => {
      if (!state.toEnglish.trim()) return
      state.step = 1
      render()
    })

    const backToSpanish = root.querySelector<HTMLTextAreaElement>('[data-role="back-to-spanish"]')
    backToSpanish?.addEventListener('input', () => {
      state.backToSpanish = backToSpanish.value
      const btn = root.querySelector<HTMLButtonElement>('[data-role="next-2"]')
      if (btn) btn.disabled = !state.backToSpanish.trim()
    })
    root.querySelector('[data-role="next-2"]')?.addEventListener('click', () => {
      if (!state.backToSpanish.trim()) return
      state.step = 2
      render()
    })

    root.querySelector('[data-role="complete"]')?.addEventListener('click', () => {
      if (state.saving) return
      state.saving = true
      state.error = null
      render()

      const patch = completeTranslation(profile, item.id)
      saveProfile(profile.uid, patch)
        .then(() => {
          void addJournalEntry(profile.uid, 'expression', `Traducción bidireccional · ${item.topic}`, state.backToSpanish.trim())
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
