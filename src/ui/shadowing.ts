import { httpsCallable } from 'firebase/functions'
import { functions } from '../firebase.ts'
import { completeShadowing } from '../logic/shadowing.ts'
import { saveProfile } from '../data/profile.ts'
import { shadowingPhrasesForDialect, type ShadowingPhrase } from '../content/shadowing.ts'
import type { UserProfile } from '../types.ts'

interface TtsResponse {
  audioBase64: string
  mimeType: string
}

const ttsSpeak = httpsCallable<{ text: string; dialect: string; phraseIndex?: number }, TtsResponse>(
  functions,
  'ttsSpeak',
)

// Session-only cache, keyed by phrase + dialect: a "shared" phrase is voiced
// in whichever dialect the current learner picked, not one fixed accent, so
// the same phrase id can legitimately need different cached audio per
// dialect. These ~9 phrases are static content either way, so replaying one
// shouldn't spend another ElevenLabs credit — cleared on page reload.
const audioUrlCache = new Map<string, string>()

interface ShadowState {
  revealed: boolean
  recording: boolean
  recordedUrl: string | null
  ttsSupported: boolean
  playState: 'idle' | 'loading' | 'playing'
  usedFallbackVoice: boolean
  micError: string | null
  saving: boolean
  saveError: string | null
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

/** Last-resort voice if ElevenLabs is unavailable (no key set yet, quota, network, etc). */
function pickFallbackVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices()
  return (
    voices.find((v) => v.lang === 'es-US') ??
    voices.find((v) => v.lang.startsWith('es-')) ??
    voices.find((v) => v.lang.startsWith('es'))
  )
}

function speakWithBrowserTts(text: string): void {
  const utterance = new SpeechSynthesisUtterance(text)
  const voice = pickFallbackVoice()
  if (voice) utterance.voice = voice
  utterance.lang = voice?.lang ?? 'es-US'
  utterance.rate = 0.9
  window.speechSynthesis.cancel() // don't stack repeated clicks
  window.speechSynthesis.speak(utterance)
}

export function mountShadowing(
  root: HTMLElement,
  profile: UserProfile,
  phrase: ShadowingPhrase,
  onComplete: (updatedProfile: UserProfile) => void,
  onBack: () => void,
): void {
  const state: ShadowState = {
    revealed: false,
    recording: false,
    recordedUrl: null,
    ttsSupported: 'speechSynthesis' in window,
    playState: 'idle',
    usedFallbackVoice: false,
    micError: null,
    saving: false,
    saveError: null,
  }
  let mediaRecorder: MediaRecorder | null = null

  function render() {
    const canComplete = state.recordedUrl !== null && !state.saving

    root.innerHTML = `
      <div class="onboarding">
        <div class="nav">
          <button type="button" data-role="back">Back</button>
        </div>
        <p class="step-count">Shadowing</p>
        <h1>Listen, repeat, compare</h1>
        <p class="hint">
          Listen as many times as you want. When you're ready, reveal the
          text, then record yourself saying it the same way.
        </p>

        <div class="nav">
          <button type="button" data-role="play" ${state.playState === 'loading' ? 'disabled' : ''}>
            ${state.playState === 'loading' ? 'Loading…' : '▶ Play phrase'}
          </button>
        </div>
        ${
          state.usedFallbackVoice
            ? `<p class="hint">Using your browser's built-in voice — the higher-quality voice wasn't available (no ElevenLabs key set yet, or a request failed).</p>`
            : ''
        }

        <div class="skill-row">
          ${
            state.revealed
              ? `<h2 style="margin:0; font-size:22px;">${escapeHtml(phrase.spanish)}</h2>
                 <p class="hint">${escapeHtml(phrase.english)}</p>
                 ${phrase.note ? `<p class="hint">${escapeHtml(phrase.note)}</p>` : ''}`
              : `<p class="hint">Text hidden — listen first, then reveal it.</p>
                 <div class="nav"><button type="button" data-role="reveal">Show text &amp; translation</button></div>`
          }
        </div>

        ${
          state.revealed
            ? `
              <div class="skill-row">
                <span style="font-weight:600;">Now you try</span>
                ${state.micError ? `<p class="hint error">${escapeHtml(state.micError)}</p>` : ''}
                <div class="nav">
                  <button type="button" data-role="record">
                    ${state.recording ? '■ Stop recording' : '● Record yourself'}
                  </button>
                </div>
                ${
                  state.recordedUrl
                    ? `<p class="hint">Your recording:</p><audio controls src="${state.recordedUrl}"></audio>`
                    : ''
                }
              </div>
            `
            : ''
        }

        ${state.saveError ? `<p class="hint error">${escapeHtml(state.saveError)}</p>` : ''}

        <div class="nav">
          <button type="button" data-role="complete" ${canComplete ? '' : 'disabled'}>
            ${state.saving ? 'Saving…' : 'Mark complete'}
          </button>
        </div>
      </div>
    `

    root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)
    root.querySelector('[data-role="play"]')?.addEventListener('click', () => void play())
    root.querySelector('[data-role="reveal"]')?.addEventListener('click', () => {
      state.revealed = true
      render()
    })

    root.querySelector('[data-role="record"]')?.addEventListener('click', () => {
      if (state.recording) {
        mediaRecorder?.stop()
        return
      }
      void startRecording()
    })

    root.querySelector('[data-role="complete"]')?.addEventListener('click', () => {
      if (!state.recordedUrl || state.saving) return
      state.saving = true
      state.saveError = null
      render()

      const patch = completeShadowing(profile, phrase.id)
      saveProfile(profile.uid, patch)
        .then(() => onComplete({ ...profile, ...patch }))
        .catch((err: unknown) => {
          state.saveError = err instanceof Error ? err.message : String(err)
          state.saving = false
          render()
        })
    })
  }

  async function play() {
    state.playState = 'loading'
    render()

    const cacheKey = `${phrase.id}:${profile.dialect}`
    const cached = audioUrlCache.get(cacheKey)
    if (cached) {
      state.playState = 'playing'
      render()
      const audio = new Audio(cached)
      audio.onended = () => {
        state.playState = 'idle'
        render()
      }
      void audio.play()
      return
    }

    try {
      // A round-robin index within this dialect's own phrase list (not a
      // hash of the text) — guarantees the dialect's voices actually get
      // spread across its handful of phrases, instead of hash luck
      // leaving one voice picked almost every time on a small phrase set.
      const dialectPhrases = shadowingPhrasesForDialect(profile.dialect)
      const phraseIndex = dialectPhrases.findIndex((p) => p.id === phrase.id)
      const result = await ttsSpeak({
        text: phrase.spanish,
        dialect: profile.dialect,
        ...(phraseIndex >= 0 ? { phraseIndex } : {}),
      })
      const { audioBase64, mimeType } = result.data
      const byteChars = atob(audioBase64)
      const bytes = new Uint8Array(byteChars.length)
      for (let i = 0; i < byteChars.length; i++) bytes[i] = byteChars.charCodeAt(i)
      const url = URL.createObjectURL(new Blob([bytes], { type: mimeType }))
      audioUrlCache.set(cacheKey, url)

      state.playState = 'playing'
      state.usedFallbackVoice = false
      render()
      const audio = new Audio(url)
      audio.onended = () => {
        state.playState = 'idle'
        render()
      }
      void audio.play()
    } catch (err) {
      console.error('ElevenLabs TTS failed, falling back to browser voice:', err)
      state.usedFallbackVoice = true
      state.playState = state.ttsSupported ? 'playing' : 'idle'
      render()
      if (state.ttsSupported) {
        speakWithBrowserTts(phrase.spanish)
        window.speechSynthesis.addEventListener(
          'end',
          () => {
            state.playState = 'idle'
            render()
          },
          { once: true },
        )
      }
    }
  }

  async function startRecording() {
    state.micError = null
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const chunks: BlobPart[] = []
      mediaRecorder = new MediaRecorder(stream)
      mediaRecorder.ondataavailable = (event) => chunks.push(event.data)
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' })
        state.recordedUrl = URL.createObjectURL(blob)
        state.recording = false
        stream.getTracks().forEach((track) => track.stop())
        render()
      }
      mediaRecorder.start()
      state.recording = true
      render()
    } catch (err) {
      state.micError =
        err instanceof DOMException && (err.name === 'NotFoundError' || err.name === 'NotAllowedError')
          ? "Couldn't access a microphone — check your browser's permission prompt, or that a mic is connected."
          : err instanceof Error
            ? err.message
            : String(err)
      render()
    }
  }

  render()
}
