import { HttpsError, onCall } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'

const ELEVENLABS_API_KEY = defineSecret('ELEVENLABS_API_KEY')
// Not actually sensitive — a voice id is meaningless without the account
// that added it — but defined as a secret anyway so it resolves through
// the exact same .secret.local mechanism as the key, rather than a second,
// less certain local-config path for a plain defineString param. See
// README for how to find a voice (the Voice Library has a real "Puerto
// Rico" / Caribbean Spanish category, not just generic "Latin American").
const ELEVENLABS_VOICE_ID = defineSecret('ELEVENLABS_VOICE_ID')

// Chosen for Spanish quality over eleven_flash_v2.5/turbo — this is a
// pronunciation reference the learner listens closely to, so quality
// matters more than latency.
const ELEVENLABS_MODEL = 'eleven_multilingual_v2'

interface TtsRequest {
  text: string
}

interface TtsResponse {
  audioBase64: string
  mimeType: string
}

export const ttsSpeak = onCall({ secrets: [ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID] }, async (request): Promise<TtsResponse> => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in required.')
  }

  const data = request.data as TtsRequest
  const text = data?.text?.trim()
  if (!text) {
    throw new HttpsError('invalid-argument', 'text is required.')
  }

  const voiceId = ELEVENLABS_VOICE_ID.value()
  if (!voiceId) {
    throw new HttpsError(
      'failed-precondition',
      'No ElevenLabs voice configured — pick one from the Voice Library, add it to your account, and set ELEVENLABS_VOICE_ID (see README).',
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
})
