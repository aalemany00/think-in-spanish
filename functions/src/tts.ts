import { HttpsError, onCall } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'

const ELEVENLABS_API_KEY = defineSecret('ELEVENLABS_API_KEY')
// One voice per dialect, not one voice for everything — "every dialect
// should have their own person" (Adrian's own words). A single secret
// holding a JSON map {dialectId: voiceId} rather than 21 separate secrets:
// much less boilerplate, and dialects without a voice yet just aren't in
// the map (see below) instead of needing an explicit placeholder.
// Not actually sensitive — a voice id is meaningless without the account
// that added it — but modeled as a secret anyway so it resolves through
// the same .secret.local mechanism as the key. See README for how to find
// voices per dialect and the exact JSON shape.
const ELEVENLABS_VOICE_IDS = defineSecret('ELEVENLABS_VOICE_IDS')

// Chosen for Spanish quality over eleven_flash_v2.5/turbo — this is a
// pronunciation reference the learner listens closely to, so quality
// matters more than latency.
const ELEVENLABS_MODEL = 'eleven_multilingual_v2'

interface TtsRequest {
  text: string
  dialect: string
}

interface TtsResponse {
  audioBase64: string
  mimeType: string
}

/**
 * Plain-code boundary: never trust the secret's raw JSON blindly — a typo
 * in .secret.local degrades to "no voice configured" (the client's
 * existing browser-TTS fallback), never a crashed function.
 */
function parseVoiceMap(raw: string): Record<string, string> {
  try {
    const obj: unknown = JSON.parse(raw)
    if (!obj || typeof obj !== 'object') return {}
    return Object.fromEntries(
      Object.entries(obj as Record<string, unknown>).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].trim().length > 0,
      ),
    )
  } catch {
    return {}
  }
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
    const voiceId = voiceMap[dialect]
    if (!voiceId) {
      throw new HttpsError(
        'failed-precondition',
        `No ElevenLabs voice configured for dialect "${dialect}" yet — add one from the Voice Library and ` +
          'include it in ELEVENLABS_VOICE_IDS (see README).',
      )
    }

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
