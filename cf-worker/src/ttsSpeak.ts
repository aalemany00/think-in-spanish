import type { Env } from './auth'

// eleven_v3 — chosen by ear, not guessed: see CLAUDE.md/LOG.md for the
// side-by-side comparison that picked it. Costs the same as
// multilingual_v2 (1 credit/char via the API).
const ELEVENLABS_MODEL = 'eleven_v3'

interface TtsRequest {
  text: string
  dialect: string
  phraseIndex?: number
}

interface TtsResponse {
  audioBase64: string
  mimeType: string
}

/** Plain-code boundary: a typo in the voice-map secret degrades to "no voice configured" (the client's existing browser-TTS fallback), never a crashed request. */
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

/** Deterministic per phrase (round-robins by phraseIndex when given, otherwise hashes the text) — see functions/src/tts.ts's original history for why. */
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

function base64FromArrayBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

export async function handleTtsSpeak(request: Request, env: Env): Promise<Response> {
  const data = (await request.json()) as TtsRequest
  const text = data?.text?.trim()
  const dialect = data?.dialect?.trim()
  if (!text || !dialect) {
    return Response.json({ error: 'text and dialect are required.' }, { status: 400 })
  }

  const voiceMap = parseVoiceMap(env.ELEVENLABS_VOICE_IDS)
  const voiceIds = voiceMap[dialect]
  if (!voiceIds || voiceIds.length === 0) {
    return Response.json(
      { error: `No ElevenLabs voice configured for dialect "${dialect}" yet.` },
      { status: 412 },
    )
  }
  const voiceId = pickVoiceId(voiceIds, text, data.phraseIndex)

  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'xi-api-key': env.ELEVENLABS_API_KEY },
    body: JSON.stringify({ text, model_id: ELEVENLABS_MODEL }),
  })

  if (!response.ok) {
    const errText = await response.text()
    return Response.json({ error: `ElevenLabs request failed: ${response.status} ${errText}` }, { status: 502 })
  }

  const arrayBuffer = await response.arrayBuffer()
  const result: TtsResponse = { audioBase64: base64FromArrayBuffer(arrayBuffer), mimeType: 'audio/mpeg' }
  return Response.json(result)
}
