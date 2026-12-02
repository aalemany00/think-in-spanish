import { httpsCallable } from 'firebase/functions'
import { functions } from '../firebase.ts'
import { completeShadowing } from '../logic/shadowing.ts'
import { saveProfile } from '../data/profile.ts'
import { dialectName } from '../logic/dialects.ts'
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

/** Decorative only — not a real waveform rendering of the audio (the Browser pane can't measure that), just visual texture while something plays. Same bar heights every time, by design, so it never looks like a measurement it isn't. */
const WAVE_HEIGHTS = [8, 17, 12, 24, 36, 18, 30, 44, 28, 18, 10, 22, 34, 40, 25, 13, 31, 46, 33, 17, 12, 28, 38, 18]

function waveBars(): string {
  return WAVE_HEIGHTS.map((h) => `<i style="height:${h}px"></i>`).join('')
}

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
  phraseNo: number,
  totalPhrases: number,
  postcardUrl: string | undefined,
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

  function currentStage(): 0 | 1 | 2 {
    if (state.recordedUrl) return 2
    if (state.revealed) return 1
    return 0
  }

  function render() {
    const canComplete = state.recordedUrl !== null && !state.saving
    const stage = currentStage()

    root.innerHTML = `
      <div class="subhead">
        <div class="eyebrow">Estudio de pronunciación · pronunciation workshop</div>
        <h1>Encuentra tu voz.</h1>
        <p>Listen closely. Repeat naturally. Find your own rhythm.</p>
      </div>
      <div class="studio-grid">
        <div class="studio-board">
          <div class="studio-header">
            <div class="small-label">Listening room / 01</div>
            <span>${escapeHtml(dialectName(profile.dialect))}</span>
          </div>
          <div class="studio-phrase phrase">
            <div class="eyebrow" style="justify-content:center;">Frase ${String(phraseNo).padStart(2, '0')} de ${String(totalPhrases).padStart(2, '0')}</div>
            ${
              state.revealed
                ? `<h2 style="font-size:clamp(28px,4vw,44px); font-weight:500; font-style:italic; margin:12px 0;">${escapeHtml(phrase.spanish)}</h2>
                   <p>${escapeHtml(phrase.english)}</p>
                   ${phrase.note ? `<p class="quiet">${escapeHtml(phrase.note)}</p>` : ''}`
                : `<h2 style="font-size:clamp(28px,4vw,44px); font-weight:500; font-style:italic; margin:12px 0;">Escucha primero.</h2>
                   <button type="button" class="secondary" data-role="reveal">Reveal phrase &amp; translation</button>`
            }
          </div>
          <div class="studio-audio">
            <div class="small-label">01 / Original audio</div>
            <div class="audio-row">
              <button type="button" class="round" data-role="play" aria-label="Play phrase" ${state.playState === 'loading' ? 'disabled' : ''}>▶</button>
              <div class="wave ${state.playState === 'playing' ? 'playing' : ''}" aria-hidden="true">${waveBars()}</div>
              <span class="audio-meta">${state.playState === 'loading' ? 'Loading' : state.playState === 'playing' ? 'Playing' : 'Listen'}</span>
            </div>
            ${
              state.usedFallbackVoice
                ? `<p class="notice">Using your browser's built-in voice — the higher-quality voice wasn't available (no ElevenLabs key set yet, or a request failed).</p>`
                : ''
            }
          </div>
          <div class="record-deck">
            <button type="button" class="round ${state.recording ? 'recording' : ''}" data-role="record" aria-label="Record your voice">●</button>
            <div>
              <div class="small-label">02 / Record your voice</div>
              <h3>Graba tu versión.</h3>
              <p class="quiet">${state.micError ? escapeHtml(state.micError) : state.recording ? 'Recording… press to stop' : state.recordedUrl ? 'Record again' : 'Press to start recording'}</p>
            </div>
          </div>
          <div class="studio-audio" style="padding-top:20px;">
            <div class="small-label">03 / Compare</div>
            <div class="audio-row">
              <button type="button" class="round" data-role="play-recorded" aria-label="Play your recording" ${state.recordedUrl ? '' : 'disabled'}>▶</button>
              <div class="wave user ${state.recordedUrl ? '' : 'muted-wave'}" aria-hidden="true">${waveBars()}</div>
              <span class="audio-meta">Your take</span>
            </div>
            ${state.recordedUrl ? `<audio controls src="${state.recordedUrl}" style="width:100%; margin-top:8px;"></audio>` : ''}
            ${state.saveError ? `<p class="status error">${escapeHtml(state.saveError)}</p>` : ''}
          </div>
          <div class="studio-footer">
            <p class="quiet">Listen for rhythm and stress, not perfection.</p>
            <button type="button" class="primary" data-role="complete" ${canComplete ? '' : 'disabled'}>
              ${state.saving ? 'Saving…' : 'Mark complete →'}
            </button>
          </div>
        </div>
        <aside class="studio-aside">
          <div class="panel">
            <div class="small-label">Your session</div>
            <h2 style="margin-top:10px;">Tres pasos.</h2>
            <div class="stage-list">
              <div class="${stage === 0 ? 'current' : ''}"><b>${stage > 0 ? '✓' : '1'}</b>Listen</div>
              <div class="${stage === 1 ? 'current' : ''}"><b>${stage > 1 ? '✓' : '2'}</b>Record</div>
              <div class="${stage === 2 ? 'current' : ''}"><b>3</b>Compare</div>
            </div>
          </div>
          ${
            postcardUrl
              ? `<figure class="postcard"><img src="${postcardUrl}" alt=""><figcaption>Escucha el ritmo.</figcaption></figure>`
              : ''
          }
          <p class="notice">Browser voice preview may not match the chosen dialect. Waveforms are decorative, not measured audio. Microphone availability depends on browser permissions.</p>
        </aside>
      </div>
      <button type="button" class="secondary" data-role="back" style="margin-top:20px;">← Back</button>
    `

    root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)
    root.querySelector('[data-role="play"]')?.addEventListener('click', () => void play())
    root.querySelector('[data-role="play-recorded"]')?.addEventListener('click', () => {
      if (state.recordedUrl) new Audio(state.recordedUrl).play().catch(() => {})
    })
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
