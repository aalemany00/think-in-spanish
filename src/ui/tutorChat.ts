import { httpsCallable } from 'firebase/functions'
import { functions } from '../firebase.ts'
import { addTutorMessage, getTutorMessages } from '../data/tutorMessages.ts'
import { addCard } from '../data/srsCards.ts'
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
      return addCard(uid, card)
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
      <div class="onboarding">
        <div class="nav">
          <button type="button" data-role="back">Back</button>
        </div>
        <h1>Tutor chat — ${escapeHtml(dialectName(profile.dialect))}</h1>
        <p class="hint">Talk in Spanish or English — mistakes become flashcards automatically.</p>

        ${state.error ? `<p class="hint error">${escapeHtml(state.error)}</p>` : ''}

        <div class="chat-log">
          ${
            state.loadingHistory
              ? '<p class="hint">Loading…</p>'
              : state.messages.length === 0
                ? '<p class="hint">Say something to start.</p>'
                : state.messages
                    .map(
                      (m) =>
                        `<div class="chat-bubble chat-bubble-${m.role}"><span>${escapeHtml(m.content)}</span></div>`,
                    )
                    .join('')
          }
          ${state.sending ? '<p class="hint">Thinking…</p>' : ''}
        </div>

        ${
          state.lastCardsAdded
            ? `<p class="hint">+${state.lastCardsAdded} flashcard${state.lastCardsAdded > 1 ? 's' : ''} added from that reply.</p>`
            : ''
        }

        <div class="nav">
          <input type="text" data-role="chat-input" placeholder="Escribe algo…" value="${escapeHtml(state.input)}" ${state.sending ? 'disabled' : ''} />
          <button type="button" data-role="send" ${state.sending || !state.input.trim() ? 'disabled' : ''}>Send</button>
        </div>
      </div>
    `

    root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)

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
