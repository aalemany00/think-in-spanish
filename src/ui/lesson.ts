import { regionalArt } from './regionalArt.ts'
import { completeLesson } from '../logic/curriculum.ts'
import { saveProfile } from '../data/profile.ts'
import { addJournalEntry } from '../data/journal.ts'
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
  chapterNo: number,
  heroImageUrl: string | undefined,
  onComplete: (updatedProfile: UserProfile) => void,
  onBack: () => void,
): void {
  const state: LessonState = { production: '', saving: false, error: null }
  const [firstParagraph, ...restParagraphs] = lesson.input

  function render() {
    const canComplete = state.production.trim().length > 0 && !state.saving

    root.innerHTML = `
      <button type="button" class="secondary" data-role="back">← All lessons</button>
      <div class="eyebrow" style="margin-top:20px;">Capítulo ${String(chapterNo).padStart(2, '0')} · lesson</div>
      <h1>${escapeHtml(lesson.title)}</h1>
      <p>${escapeHtml(lesson.objective)}</p>

      <div class="editorial-grid">
        <article class="article-main">
          <div class="article-banner">${heroImageUrl ? regionalArt(heroImageUrl, 'banner-art') : ''}
            <span class="banner-caption">Spanish in everyday life</span>
          </div>
          <div class="small-label">01 / Entender</div>
          <p class="drop">${escapeHtml(firstParagraph)}</p>
          ${restParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}

          <div class="writing-paper">
            <div class="small-label">02 / Tu turno · written practice</div>
            <h2>Make it your own.</h2>
            <p>${escapeHtml(lesson.productionPrompt)}</p>
            <textarea data-role="production" placeholder="Escribe aquí…">${escapeHtml(state.production)}</textarea>
            <button type="button" class="primary" data-role="complete" ${canComplete ? '' : 'disabled'}>
              ${state.saving ? 'Saving…' : 'Mark lesson complete →'}
            </button>
            <p class="status" role="status">${state.error ? escapeHtml(state.error) : ''}</p>
          </div>
        </article>
        <aside>
          <div class="margin-note">
            <div class="small-label">In this chapter</div>
            <div class="lesson-nav">
              <div><b>01</b>Understand the idea</div>
              <div><b>02</b>Write your own</div>
            </div>
          </div>
          <div class="note-card">
            <div class="small-label">Nota del tutor</div>
            <h3>Think in ideas.</h3>
            <p>You don't need to translate everything. Start by connecting a phrase with a real situation, not a word-for-word swap from English.</p>
          </div>
        </aside>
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
        .then(() => {
          // A no-op lesson re-completion (see completeLesson's own guard)
          // shouldn't log a duplicate milestone every time it's revisited.
          if (!profile.completedLessonIds.includes(lesson.id)) {
            void addJournalEntry(profile.uid, 'milestone', `Completed a lesson: ${lesson.title}`, state.production.trim())
          }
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
