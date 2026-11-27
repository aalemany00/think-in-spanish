import { createCardFromMistake, scheduleNextReview } from '../logic/srs.ts'
import { addCard, getDueCards, updateCardSchedule } from '../data/srsCards.ts'
import type { ReviewGrade, SrsCard, UserProfile } from '../types.ts'

const GRADE_BUTTONS: { label: string; grade: ReviewGrade }[] = [
  { label: 'Again', grade: 1 },
  { label: 'Hard', grade: 3 },
  { label: 'Good', grade: 4 },
  { label: 'Easy', grade: 5 },
]

interface FlashState {
  dueCards: SrsCard[]
  revealed: boolean
  newFront: string
  newBack: string
  loading: boolean
  error: string | null
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

export function mountFlashcards(root: HTMLElement, profile: UserProfile, onBack: () => void): void {
  const state: FlashState = {
    dueCards: [],
    revealed: false,
    newFront: '',
    newBack: '',
    loading: true,
    error: null,
  }

  async function refreshDueCards() {
    try {
      state.dueCards = await getDueCards(profile.uid)
      state.revealed = false
      state.error = null
    } catch (err) {
      state.error = err instanceof Error ? err.message : String(err)
    }
    state.loading = false
    render()
  }

  function render() {
    const current = state.dueCards[0]

    root.innerHTML = `
      <div class="onboarding">
        <div class="nav">
          <button type="button" data-role="back">Back</button>
        </div>
        <h1>Flashcards</h1>

        <div class="skill-row">
          <span style="font-weight:600;">Add a card</span>
          <p class="hint">
            Temporary: once the AI tutor is built, cards get created from your
            own mistakes automatically — this manual form is just the bootstrap.
          </p>
          <label class="field">
            <span>Front (what you'll be shown)</span>
            <input type="text" data-role="new-front" value="${escapeHtml(state.newFront)}" />
          </label>
          <label class="field">
            <span>Back (the answer)</span>
            <input type="text" data-role="new-back" value="${escapeHtml(state.newBack)}" />
          </label>
          <div class="nav">
            <button type="button" data-role="add-card" ${state.loading ? 'disabled' : ''}>Add card</button>
          </div>
        </div>

        ${state.error ? `<p class="hint error">${escapeHtml(state.error)}</p>` : ''}

        ${
          state.loading
            ? '<p class="hint">Loading…</p>'
            : current
              ? `
                <div class="skill-row">
                  <span class="hint">${state.dueCards.length} due</span>
                  <h2 style="margin:0; font-size:20px;">${escapeHtml(current.front)}</h2>
                  ${
                    state.revealed
                      ? `
                        <p style="font-size:16px;">${escapeHtml(current.back)}</p>
                        <div class="nav">
                          ${GRADE_BUTTONS.map(
                            (g) => `<button type="button" data-role="grade" data-grade="${g.grade}">${g.label}</button>`,
                          ).join('')}
                        </div>
                      `
                      : `<div class="nav"><button type="button" data-role="reveal">Show answer</button></div>`
                  }
                </div>
              `
              : '<p class="hint">Nothing due right now.</p>'
        }
      </div>
    `

    root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)

    const frontInput = root.querySelector<HTMLInputElement>('[data-role="new-front"]')
    const backInput = root.querySelector<HTMLInputElement>('[data-role="new-back"]')
    frontInput?.addEventListener('input', () => {
      state.newFront = frontInput.value
    })
    backInput?.addEventListener('input', () => {
      state.newBack = backInput.value
    })

    root.querySelector('[data-role="add-card"]')?.addEventListener('click', () => {
      const front = state.newFront.trim()
      const back = state.newBack.trim()
      if (!front || !back) return
      state.loading = true
      render()
      const { id: _pending, ...newCard } = createCardFromMistake({
        id: 'pending',
        front,
        back,
        dialect: profile.dialect,
        source: 'manual',
      })
      addCard(profile.uid, newCard)
        .then(() => {
          state.newFront = ''
          state.newBack = ''
          return refreshDueCards()
        })
        .catch((err: unknown) => {
          state.error = err instanceof Error ? err.message : String(err)
          state.loading = false
          render()
        })
    })

    root.querySelector('[data-role="reveal"]')?.addEventListener('click', () => {
      state.revealed = true
      render()
    })

    root.querySelectorAll<HTMLButtonElement>('[data-role="grade"]').forEach((button) => {
      button.addEventListener('click', () => {
        const card = state.dueCards[0]
        if (!card) return
        const grade = Number(button.dataset.grade) as ReviewGrade
        const schedule = scheduleNextReview(
          { repetitions: card.repetitions, easeFactor: card.easeFactor, intervalDays: card.intervalDays },
          grade,
        )
        state.loading = true
        render()
        updateCardSchedule(profile.uid, card.id, { ...schedule, lastReviewedAt: new Date().toISOString() })
          .then(() => refreshDueCards())
          .catch((err: unknown) => {
            state.error = err instanceof Error ? err.message : String(err)
            state.loading = false
            render()
          })
      })
    })
  }

  render()
  void refreshDueCards()
}
