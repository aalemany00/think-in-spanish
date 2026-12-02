import { completeImmersion } from '../logic/immersion.ts'
import { saveProfile } from '../data/profile.ts'
import { addJournalEntry } from '../data/journal.ts'
import { DAILY_HABITS, EVIDENCE_LABELS, IMMERSION_REFLECTION_PROMPT, LEARNER_STORIES, METHODS } from '../content/immersion.ts'
import type { EvidenceStrength } from '../content/immersion.ts'
import type { UserProfile } from '../types.ts'

interface ImmersionState {
  reflection: string
  saving: boolean
  error: string | null
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

function evidenceTag(strength: EvidenceStrength): string {
  return `<span class="evidence-tag ${strength}">${escapeHtml(EVIDENCE_LABELS[strength])}</span>`
}

export function mountImmersion(
  root: HTMLElement,
  profile: UserProfile,
  onComplete: (updatedProfile: UserProfile) => void,
  onBack: () => void,
): void {
  const state: ImmersionState = { reflection: '', saving: false, error: null }

  function render() {
    const canComplete = state.reflection.trim().length > 0 && !state.saving

    root.innerHTML = `
      <div class="subhead">
        <div class="eyebrow">Más allá del libro · daily life &amp; real stories</div>
        <h1>El español vive fuera de la lección.</h1>
        <p>Research-backed habits, real methods, and real people who've done this before you — graded honestly, not oversold.</p>
      </div>

      <div class="editorial-grid">
        <article class="article-main">
          <nav class="toc-nav" aria-label="Jump to a section">
            <span class="toc-nav-label">On this page</span>
            <a class="toc-pill" href="#immersion-habits">Daily habits</a>
            <a class="toc-pill" href="#immersion-methods">Methods &amp; evidence</a>
            <a class="toc-pill" href="#immersion-stories">Real stories</a>
            <a class="toc-pill" href="#immersion-reflection">Reflection</a>
          </nav>

          <div class="small-label" id="immersion-habits">01 / Daily-life habits</div>
          <h2>Small habits, graded by real evidence</h2>
          ${DAILY_HABITS.map(
            (habit) => `
            <div class="note-card" style="margin-bottom:14px;">
              <div class="small-label">${evidenceTag(habit.strength)}</div>
              <h3>${escapeHtml(habit.title)}</h3>
              <p>${escapeHtml(habit.summary)}</p>
              <p class="quiet"><strong>Try:</strong> ${escapeHtml(habit.advice)}</p>
              <p class="quiet">${escapeHtml(habit.source)}</p>
            </div>
          `,
          ).join('')}

          <div class="small-label" id="immersion-methods">02 / Methods &amp; evidence</div>
          <h2>What's backed by research vs. what's framing</h2>
          ${METHODS.map(
            (method) => `
            <div class="note-card" style="margin-bottom:14px;">
              <div class="small-label">${evidenceTag(method.strength)}</div>
              <h3>${escapeHtml(method.name)}</h3>
              <p>${escapeHtml(method.description)}</p>
              <p class="quiet"><strong>For you:</strong> ${escapeHtml(method.fitNote)}</p>
              <p class="quiet">${escapeHtml(method.source)}</p>
            </div>
          `,
          ).join('')}

          <div class="small-label" id="immersion-stories">03 / Real stories, different starting points</div>
          <h2>People who've done this already</h2>
          ${LEARNER_STORIES.map(
            (story) => `
            <div class="margin-note">
              <h3>${escapeHtml(story.name)}</h3>
              <p class="quiet">${escapeHtml(story.startingPoint)}</p>
              <p>${escapeHtml(story.summary)}</p>
              ${story.quote ? `<p class="quiet"><em>${escapeHtml(story.quote)}</em></p>` : ''}
              <p class="quiet"><a href="${story.url}" target="_blank" rel="noopener noreferrer">Read more →</a></p>
            </div>
          `,
          ).join('')}

          <div class="writing-paper" id="immersion-reflection">
            <div class="small-label">04 / Una reflexión</div>
            <h2>${escapeHtml(IMMERSION_REFLECTION_PROMPT)}</h2>
            <textarea data-role="reflection" placeholder="Escribe tu reflexión…">${escapeHtml(state.reflection)}</textarea>
            <button type="button" class="primary" data-role="complete" ${canComplete ? '' : 'disabled'}>
              ${state.saving ? 'Saving…' : 'Save to my journal →'}
            </button>
            <p class="status" role="status">${state.error ? escapeHtml(state.error) : ''}</p>
          </div>
        </article>
        <aside>
          <div class="note-card">
            <div class="small-label">Why this page exists</div>
            <p>Spanish takes years, not weeks — capping the lessons at a fixed point isn't right. Multiple methods, real daily habits, and real people's timelines all help, as long as each one is labeled honestly instead of oversold.</p>
          </div>
        </aside>
      </div>
      <button type="button" class="secondary" data-role="back" style="margin-top:20px;">← Back</button>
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

      const patch = completeImmersion(profile)
      saveProfile(profile.uid, patch)
        .then(() => {
          void addJournalEntry(profile.uid, 'reflection', 'An immersion reflection', state.reflection.trim())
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
