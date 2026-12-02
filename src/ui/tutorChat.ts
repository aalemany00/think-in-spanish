import { httpsCallable } from 'firebase/functions'
import { functions } from '../firebase.ts'
import { addTutorMessage, getTutorMessages } from '../data/tutorMessages.ts'
import { addCard } from '../data/srsCards.ts'
import { addJournalEntry } from '../data/journal.ts'
import { createCardFromMistake } from '../logic/srs.ts'
import { dialectName } from '../logic/dialects.ts'
import { STRUGGLE_OPTIONS } from './onboardingContent.ts'
import type { TutorMessage, UserProfile } from '../types.ts'

interface TutorCorrection {
  front: string
  back: string
}

interface TutorTurnResponse {
  reply: string
  corrections: TutorCorrection[]
}

interface ChatState {
  messages: TutorMessage[]
  input: string
  loadingHistory: boolean
  sending: boolean
  error: string | null
  lastCardsAdded: number | null
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

function focusAreaLabels(profile: UserProfile): string[] {
  return profile.focusAreas.map((id) => STRUGGLE_OPTIONS.find((o) => o.id === id)?.label ?? id)
}

/** Real buttons, not decorative: clicking one fills the composer so starting is less of a blank-page problem. */
const CONVERSATION_STARTERS: { label: string; text: string }[] = [
  { label: 'My day', text: 'Hoy hice…' },
  { label: 'Family', text: 'Mi familia…' },
  { label: 'Things I enjoy', text: 'Me gusta…' },
]

/**
 * The model decided *what* the mistake was and how to phrase the card;
 * this is the "plain code checks it" half — same SM-2 seeding every other
 * card goes through, never a straight model write into Firestore.
 */
function saveCorrectionsAsCards(uid: string, dialect: UserProfile['dialect'], corrections: TutorCorrection[]) {
  return Promise.all(
    corrections.map((c) => {
      const { id: _pending, ...card } = createCardFromMistake({
        id: 'pending',
        front: c.front,
        back: c.back,
        dialect,
        source: 'tutor_chat',
      })
      // Same correction also becomes a Journal entry — a personal record to
      // look back on, separate from (and not a substitute for) the SRS card
      // that actually drives spaced-repetition review.
      return Promise.all([addCard(uid, card), addJournalEntry(uid, 'correction', c.front, c.back)])
    }),
  )
}

export function mountTutorChat(root: HTMLElement, profile: UserProfile, onBack: () => void): void {
  const state: ChatState = {
    messages: [],
    input: '',
    loadingHistory: true,
    sending: false,
    error: null,
    lastCardsAdded: null,
  }
  const tutorTurn = httpsCallable<
    { dialect: string; messages: { role: 'user' | 'assistant'; content: string }[]; level?: string; focusAreas?: string[] },
    TutorTurnResponse
  >(functions, 'tutorTurn')

  async function loadHistory() {
    try {
      state.messages = await getTutorMessages(profile.uid)
      state.error = null
    } catch (err) {
      state.error = err instanceof Error ? err.message : String(err)
    }
    state.loadingHistory = false
    render()
  }

  function render() {
    root.innerHTML = `
      <div class="subhead">
        <div class="eyebrow">Conversa sin miedo · talk without fear</div>
        <h1>Un rato de conversación.</h1>
        <p>Practice naturally, without pressure.</p>
      </div>
      <div class="chat-layout">
        <div class="panel chatbox">
          <div class="chat-top">
            <div class="tutor-seal" aria-hidden="true">¡!</div>
            <div><h3>Tu tutor</h3><span class="quiet">Conversation partner · ${escapeHtml(dialectName(profile.dialect))}</span></div>
          </div>

          ${state.error ? `<p class="hint error">${escapeHtml(state.error)}</p>` : ''}

          <div class="chat-log messages">
            ${
              state.loadingHistory
                ? '<p class="hint">Loading…</p>'
                : state.messages.length === 0
                  ? '<p class="hint">Say something to start.</p>'
                  : state.messages
                      .map(
                        (m) =>
                          `<div class="chat-bubble chat-bubble-${m.role} bubble ${m.role === 'user' ? 'me' : ''}"><span>${escapeHtml(m.content)}</span></div>`,
                      )
                      .join('')
            }
            ${state.sending ? '<p class="hint">Thinking…</p>' : ''}
          </div>

          ${
            state.lastCardsAdded
              ? `<p class="hint">+${state.lastCardsAdded} flashcard${state.lastCardsAdded > 1 ? 's' : ''} added from that reply — also saved to your journal.</p>`
              : ''
          }

          <form class="composer" data-role="composer">
            <input type="text" data-role="chat-input" placeholder="Escribe en español…" value="${escapeHtml(state.input)}" ${state.sending ? 'disabled' : ''} />
            <button type="button" class="primary" data-role="send" ${state.sending || !state.input.trim() ? 'disabled' : ''}>Send →</button>
          </form>
          <p class="notice">Real conversation — the tutor replies via Groq, matching your dialect.</p>
        </div>
        <aside class="chat-aside">
          <div class="note-card">
            <div class="small-label">Conversation starters</div>
            <h3>¿De qué hablamos?</h3>
            ${CONVERSATION_STARTERS.map(
              (s) => `<button type="button" class="secondary" data-starter="${escapeHtml(s.text)}">${escapeHtml(s.label)}</button>`,
            ).join('')}
          </div>
          <div class="margin-note">
            <div class="small-label">Sin prisa</div>
            <h3>Mistakes are welcome.</h3>
            <p>Corrections are saved automatically as flashcards and journal notes — come back to them whenever you like.</p>
          </div>
          <div class="margin-note">
            <div class="small-label">Antes de escribir</div>
            <h3>Stop waiting to feel ready.</h3>
            <p>"Speak from day one" is Benny Lewis' whole philosophy — start talking before you feel ready, mistakes and all. See <strong>Immersion</strong> for more on which methods are research-backed vs. just good framing.</p>
          </div>
        </aside>
      </div>
      <button type="button" class="secondary" data-role="back" style="margin-top:20px;">← Back</button>
    `

    root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)
    root.querySelector('[data-role="composer"]')?.addEventListener('submit', (e) => e.preventDefault())
    root.querySelectorAll<HTMLButtonElement>('[data-starter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.input = btn.dataset.starter ?? ''
        render()
        root.querySelector<HTMLInputElement>('[data-role="chat-input"]')?.focus()
      })
    })

    const input = root.querySelector<HTMLInputElement>('[data-role="chat-input"]')
    input?.addEventListener('input', () => {
      state.input = input.value
      const sendBtn = root.querySelector<HTMLButtonElement>('[data-role="send"]')
      if (sendBtn) sendBtn.disabled = state.sending || !state.input.trim()
    })
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') send()
    })

    root.querySelector('[data-role="send"]')?.addEventListener('click', () => send())
  }

  function send() {
    const content = state.input.trim()
    if (!content || state.sending) return

    const now = new Date().toISOString()
    const userMessage: TutorMessage = { id: `local-${now}`, role: 'user', content, createdAt: now }
    state.messages = [...state.messages, userMessage]
    state.input = ''
    state.sending = true
    state.error = null
    state.lastCardsAdded = null
    render()

    const recentHistory = state.messages.slice(-10).map((m) => ({ role: m.role, content: m.content }))

    void (async () => {
      try {
        await addTutorMessage(profile.uid, { role: 'user', content, createdAt: now })
        const result = await tutorTurn({
          dialect: profile.dialect,
          messages: recentHistory,
          level: profile.level.replace('_', ' '),
          focusAreas: focusAreaLabels(profile),
        })
        const { reply, corrections } = result.data
        const replyAt = new Date().toISOString()
        state.messages = [
          ...state.messages,
          { id: `local-${replyAt}`, role: 'assistant', content: reply, createdAt: replyAt },
        ]
        state.sending = false
        render()

        await addTutorMessage(profile.uid, { role: 'assistant', content: reply, createdAt: replyAt })

        if (corrections?.length) {
          try {
            await saveCorrectionsAsCards(profile.uid, profile.dialect, corrections)
            state.lastCardsAdded = corrections.length
            render()
          } catch (err) {
            // The reply already saved and is showing — a flashcard-save
            // failure shouldn't look like the whole turn failed.
            console.error('Failed to save corrections as flashcards:', err)
          }
        }
      } catch (err) {
        state.error = err instanceof Error ? err.message : String(err)
        state.sending = false
        render()
      }
    })()
  }

  render()
  void loadHistory()
}
