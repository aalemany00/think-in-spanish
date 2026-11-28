import { completeLesson } from '../logic/curriculum.ts'
import { saveProfile } from '../data/profile.ts'
import type { Lesson } from '../content/lessons.ts'
import type { UserProfile } from '../types.ts'

interface LessonState {
  production: string
  saving: boolean
  error: string | null
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

export function mountLesson(
  root: HTMLElement,
  profile: UserProfile,
  lesson: Lesson,
  onComplete: (updatedProfile: UserProfile) => void,
  onBack: () => void,
): void {
  const state: LessonState = { production: '', saving: false, error: null }

  function render() {
    const canComplete = state.production.trim().length > 0 && !state.saving

    root.innerHTML = `
      <div class="onboarding">
        <div class="nav">
          <button type="button" data-role="back">Back</button>
        </div>
        <p class="step-count">Lesson</p>
        <h1>${escapeHtml(lesson.title)}</h1>
        <p class="hint">${escapeHtml(lesson.objective)}</p>

        <div class="skill-row">
          ${lesson.input.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}
        </div>

        <div class="skill-row">
          <span style="font-weight:600;">Your turn</span>
          <p class="hint">${escapeHtml(lesson.productionPrompt)}</p>
          <label class="field">
            <span>Write it here</span>
            <textarea data-role="production" rows="4" style="font:inherit; padding:0.5rem 0.75rem; border:1px solid var(--border); border-radius:0.4rem;">${escapeHtml(state.production)}</textarea>
          </label>
        </div>

        ${state.error ? `<p class="hint error">${escapeHtml(state.error)}</p>` : ''}

        <div class="nav">
          <button type="button" data-role="complete" ${canComplete ? '' : 'disabled'}>
            ${state.saving ? 'Saving…' : 'Complete lesson'}
          </button>
        </div>
      </div>
    `

    root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)

    const textarea = root.querySelector<HTMLTextAreaElement>('[data-role="production"]')
    textarea?.addEventListener('input', () => {
      state.production = textarea.value
      const completeBtn = root.querySelector<HTMLButtonElement>('[data-role="complete"]')
      if (completeBtn) completeBtn.disabled = state.production.trim().length === 0 || state.saving
    })

    root.querySelector('[data-role="complete"]')?.addEventListener('click', () => {
      if (!state.production.trim() || state.saving) return
      state.saving = true
      state.error = null
      render()

      const patch = completeLesson(profile, lesson.id)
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
