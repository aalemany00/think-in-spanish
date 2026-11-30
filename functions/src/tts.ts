import { HttpsError, onCall } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'

const ELEVENLABS_API_KEY = defineSecret('ELEVENLABS_API_KEY')
// One or more voices per dialect, not one voice for everything — "every
// dialect should have their own person" (Adrian's own words), and later,
// "multiple different voices for each dialect so it isn't always the
// same person." A single secret holding a JSON map
// {dialectId: voiceId | voiceId[]} rather than 21+ separate secrets:
// much less boilerplate, and dialects without a voice yet just aren't in
// the map (see below) instead of needing an explicit placeholder.
// Not actually sensitive — a voice id is meaningless without the account
// that added it — but modeled as a secret anyway so it resolves through
// the same .secret.local mechanism as the key. See README for how to find
// voices per dialect and the exact JSON shape.
const ELEVENLABS_VOICE_IDS = defineSecret('ELEVENLABS_VOICE_IDS')

// eleven_v3 — chosen by ear, not guessed: generated the same phrase with
// the same voice through eleven_multilingual_v2 (default and tuned
// voice_settings), eleven_turbo_v2_5 (tuned), and eleven_v3, and Adrian
// picked v3 as the least robotic-sounding after listening to all four.
// Costs the same as multilingual_v2 (1 credit/char via the API, per
// ElevenLabs' pricing page) — no free-tier budget tradeoff either way.
const ELEVENLABS_MODEL = 'eleven_v3'

interface TtsRequest {
  text: string
  dialect: string
  /** Round-robin position within the caller's own phrase list for this
   *  dialect, if it has one — see pickVoiceId for why this beats hashing
   *  text alone on a small, fixed phrase set. */
  phraseIndex?: number
}

interface TtsResponse {
  audioBase64: string
  mimeType: string
}

/**
 * Plain-code boundary: never trust the secret's raw JSON blindly — a typo
 * in .secret.local degrades to "no voice configured" (the client's
 * existing browser-TTS fallback), never a crashed function. Each dialect
 * maps to a *list* of voice ids (a single string is accepted too, for the
 * simpler one-voice-per-dialect case) so a dialect can have several
 * distinct speakers, not just one person every time.
 */
function parseVoiceMap(raw: string): Record<string, string[]> {
  try {
    const obj: unknown = JSON.parse(raw)
    if (!obj || typeof obj !== 'object') return {}
    const result: Record<string, string[]> = {}
    for (const [dialect, value] of Object.entries(obj as Record<string, unknown>)) {
      const ids = Array.isArray(value)
        ? value.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
        : typeof value === 'string' && value.trim().length > 0
          ? [value]
          : []
      if (ids.length > 0) result[dialect] = ids
    }
    return result
  } catch {
    return {}
  }
}

/**
 * Picks one of a dialect's voices deterministically, not randomly on
 * every call, so the same phrase always sounds like the same speaker
 * (consistent for the client's per-phrase audio cache) while different
 * phrases spread across the dialect's different voices.
 *
 * Prefers `phraseIndex` (the phrase's round-robin position in the
 * caller's own fixed phrase list) when given: `index % n` guarantees an
 * even spread across all of a dialect's voices. Falls back to hashing
 * `seedText` for any caller that doesn't track an index (e.g. a future
 * tutor-chat read-aloud of arbitrary text) — on a small, fixed phrase
 * set a hash can by chance favor one voice, which is fine for that case
 * since there's no stable index to round-robin on anyway.
 */
function pickVoiceId(voiceIds: string[], seedText: string, phraseIndex?: number): string {
  if (typeof phraseIndex === 'number' && phraseIndex >= 0) {
    return voiceIds[phraseIndex % voiceIds.length]
  }
  let hash = 0
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) | 0
  }
  return voiceIds[Math.abs(hash) % voiceIds.length]
}

export const ttsSpeak = onCall(
  { secrets: [ELEVENLABS_API_KEY, ELEVENLABS_VOICE_IDS] },
  async (request): Promise<TtsResponse> => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Sign in required.')
    }

    const data = request.data as TtsRequest
    const text = data?.text?.trim()
    const dialect = data?.dialect?.trim()
    if (!text || !dialect) {
      throw new HttpsError('invalid-argument', 'text and dialect are required.')
    }

    const voiceMap = parseVoiceMap(ELEVENLABS_VOICE_IDS.value())
    const voiceIds = voiceMap[dialect]
    if (!voiceIds || voiceIds.length === 0) {
      throw new HttpsError(
        'failed-precondition',
        `No ElevenLabs voice configured for dialect "${dialect}" yet — add one (Voice Design or a cloned/` +
          'premade voice, not a Library voice — see README) and include it in ELEVENLABS_VOICE_IDS.',
      )
    }
    const voiceId = pickVoiceId(voiceIds, text, data.phraseIndex)

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY.value(),
      },
      body: JSON.stringify({
        text,
        model_id: ELEVENLABS_MODEL,
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      throw new HttpsError('internal', `ElevenLabs request failed: ${response.status} ${errText}`)
    }

    const arrayBuffer = await response.arrayBuffer()
    const audioBase64 = Buffer.from(arrayBuffer).toString('base64')
    return { audioBase64, mimeType: 'audio/mpeg' }
  },
)
