import { completeLesson } from '../logic/curriculum.ts'
import { checkAnswerMatches } from '../logic/lessonChecks.ts'
import { saveProfile } from '../data/profile.ts'
import { addJournalEntry } from '../data/journal.ts'
import { dialectAdjective } from '../logic/dialects.ts'
import { needsDialectDecision, shouldShowExample } from '../logic/dialectExamples.ts'
import type { Lesson } from '../content/lessons.ts'
import type { UserProfile } from '../types.ts'

interface CheckState {
  input: string
  revealed: boolean
}

interface LessonState {
  checks: CheckState[]
  productions: string[]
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
  const state: LessonState = {
    checks: lesson.checks.map(() => ({ input: '', revealed: false })),
    productions: lesson.productionPrompts.map(() => ''),
    saving: false,
    error: null,
  }
  const [firstParagraph, ...restParagraphs] = lesson.input
  let currentProfile = profile

  function realWorldExampleHtml(): string {
    const example = lesson.realWorldExample
    if (!example || !shouldShowExample(example, currentProfile, lesson.id)) return ''
    const needsDecision = needsDialectDecision(example, currentProfile, lesson.id)

    return `
      <div class="note-card" style="margin:14px 0;" data-role="real-world-example">
        <div class="small-label">A real example</div>
        <p style="margin:6px 0;"><strong>${escapeHtml(example.es)}</strong><br/><span class="quiet">${escapeHtml(example.en)}</span></p>
        <p class="quiet" style="margin:6px 0; font-size:0.9em;">${escapeHtml(example.sourceNote)}</p>
        ${
          needsDecision
            ? `<p style="margin:10px 0 6px;">This line is real ${dialectAdjective(example.sourceDialect)} Spanish — it may not match the ${dialectAdjective(currentProfile.dialect)} Spanish you're learning. Keep it as a bonus example, or remove it?</p>
               <button type="button" class="secondary" data-role="keep-example" style="margin-right:8px;">Keep it</button>
               <button type="button" class="secondary" data-role="remove-example">Remove it</button>`
            : ''
        }
      </div>
    `
  }

  function render() {
    const allProductionsFilled = state.productions.every((p) => p.trim().length > 0)
    const canComplete = allProductionsFilled && !state.saving

    root.innerHTML = `
      <button type="button" class="secondary" data-role="back">← All lessons</button>
      <div class="eyebrow" style="margin-top:20px;">Capítulo ${String(chapterNo).padStart(2, '0')} · lesson</div>
      <h1>${escapeHtml(lesson.title)}</h1>
      <p>${escapeHtml(lesson.objective)}</p>

      <div class="editorial-grid">
        <article class="article-main">
          <div class="article-banner" style="${heroImageUrl ? `background-image:url('${heroImageUrl}')` : 'background:var(--accent)'}">
            <span class="banner-caption">Spanish in everyday life</span>
          </div>
          <div class="small-label">01 / Entender</div>
          <p class="drop">${escapeHtml(firstParagraph)}</p>
          ${restParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
          ${realWorldExampleHtml()}

          <div class="writing-paper">
            <div class="small-label">02 / Comprueba · quick checks</div>
            <h2>Make sure it actually landed.</h2>
            ${lesson.checks
              .map((check, i) => {
                const cs = state.checks[i]
                const correct = cs.revealed && checkAnswerMatches(cs.input, check)
                return `
                <div class="note-card check-item" style="margin-bottom:12px;" data-check="${i}">
                  <p style="margin:0 0 8px;"><strong>${i + 1}.</strong> ${escapeHtml(check.prompt)}</p>
                  ${
                    check.options
                      ? `<div class="check-options">
                          ${check.options
                            .map(
                              (opt) =>
                                `<label class="check-option"><input type="radio" name="check-${i}" value="${escapeHtml(opt)}" ${cs.input === opt ? 'checked' : ''} ${cs.revealed ? 'disabled' : ''}> ${escapeHtml(opt)}</label>`,
                            )
                            .join('')}
                        </div>`
                      : `<input type="text" class="check-input" data-check-input="${i}" value="${escapeHtml(cs.input)}" placeholder="Tu respuesta…" ${cs.revealed ? 'disabled' : ''}>`
                  }
                  ${
                    !cs.revealed
                      ? `<button type="button" class="secondary" data-check-submit="${i}" ${cs.input.trim() ? '' : 'disabled'} style="margin-top:8px;">Check</button>`
                      : `<p class="status" style="margin-top:8px;">${correct ? '✓ Correct.' : `Not quite — ${escapeHtml(check.answer)}.`} ${escapeHtml(check.explanation)}</p>`
                  }
                </div>
              `
              })
              .join('')}

            <div class="small-label" style="margin-top:20px;">03 / Tu turno · written practice</div>
            <h2>Make it your own.</h2>
            ${lesson.productionPrompts
              .map(
                (prompt, i) => `
              <p>${escapeHtml(prompt)}</p>
              <textarea data-role="production" data-production="${i}" placeholder="Escribe aquí…">${escapeHtml(state.productions[i])}</textarea>
            `,
              )
              .join('')}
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
              <div><b>02</b>Check yourself</div>
              <div><b>03</b>Write your own</div>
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

    function decideOnExample(decision: 'kept' | 'removed') {
      const patch = {
        dialectExampleDecisions: { ...(currentProfile.dialectExampleDecisions ?? {}), [lesson.id]: decision },
      }
      currentProfile = { ...currentProfile, ...patch }
      render()
      void saveProfile(currentProfile.uid, patch)
    }
    root.querySelector('[data-role="keep-example"]')?.addEventListener('click', () => decideOnExample('kept'))
    root.querySelector('[data-role="remove-example"]')?.addEventListener('click', () => decideOnExample('removed'))

    lesson.checks.forEach((_check, i) => {
      const textInput = root.querySelector<HTMLInputElement>(`[data-check-input="${i}"]`)
      textInput?.addEventListener('input', () => {
        state.checks[i].input = textInput.value
        const submitBtn = root.querySelector<HTMLButtonElement>(`[data-check-submit="${i}"]`)
        if (submitBtn) submitBtn.disabled = textInput.value.trim().length === 0
      })

      root.querySelectorAll<HTMLInputElement>(`input[name="check-${i}"]`).forEach((radio) => {
        radio.addEventListener('change', () => {
          state.checks[i].input = radio.value
          const submitBtn = root.querySelector<HTMLButtonElement>(`[data-check-submit="${i}"]`)
          if (submitBtn) submitBtn.disabled = false
        })
      })

      root.querySelector(`[data-check-submit="${i}"]`)?.addEventListener('click', () => {
        state.checks[i].revealed = true
        render()
      })
    })

    lesson.productionPrompts.forEach((_prompt, i) => {
      const textarea = root.querySelector<HTMLTextAreaElement>(`[data-production="${i}"]`)
      textarea?.addEventListener('input', () => {
        state.productions[i] = textarea.value
        const completeBtn = root.querySelector<HTMLButtonElement>('[data-role="complete"]')
        if (completeBtn) completeBtn.disabled = !state.productions.every((p) => p.trim().length > 0) || state.saving
      })
    })

    root.querySelector('[data-role="complete"]')?.addEventListener('click', () => {
      if (!state.productions.every((p) => p.trim().length > 0) || state.saving) return
      state.saving = true
      state.error = null
      render()

      const correct = state.checks.filter((cs, i) => cs.revealed && checkAnswerMatches(cs.input, lesson.checks[i])).length
      const patch = completeLesson(currentProfile, lesson.id, { performance: { correct, total: lesson.checks.length } })
      const combinedProduction = state.productions.map((p) => p.trim()).join('\n\n')
      saveProfile(currentProfile.uid, patch)
        .then(() => {
          // A no-op lesson re-completion (see completeLesson's own guard)
          // shouldn't log a duplicate milestone every time it's revisited.
          if (!currentProfile.completedLessonIds.includes(lesson.id)) {
            void addJournalEntry(currentProfile.uid, 'milestone', `Completed a lesson: ${lesson.title}`, combinedProduction)
          }
          onComplete({ ...currentProfile, ...patch })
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
