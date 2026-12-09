import { HttpsError, onCall } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'
import { dialectAdjective } from './dialects'

export { ttsSpeak } from './tts'
export { analyzeBook } from './bookAnalysis'
export { recommendTopicReading } from './topicReading'

const GROQ_API_KEY = defineSecret('GROQ_API_KEY')

// Chosen over Gemini's free tier for the tutor: see CLAUDE.md "AI tutor:
// provider choice" — comparable Spanish-language quality, no inference-data
// retention by default, and free with published rate limits.
const GROQ_MODEL = 'openai/gpt-oss-120b'
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
}

interface TutorTurnRequest {
  dialect: string
  messages: ChatTurn[]
  // Human-readable, already resolved from the profile client-side (e.g.
  // "false beginner", "I freeze up mid-conversation") — keeps this
  // function free of duplicating the onboarding option registries.
  level?: string
  focusAreas?: string[]
}

export interface TutorCorrection {
  front: string
  back: string
}

interface TutorTurnResponse {
  reply: string
  corrections: TutorCorrection[]
}

function systemPrompt(req: TutorTurnRequest): string {
  const lines = [
    `You are a warm, encouraging Spanish conversation tutor speaking ${dialectAdjective(req.dialect)} Spanish.`,
    'The learner can read some Spanish but struggles to produce it in real conversation — they want to think in',
    'Spanish instead of translating in their head. Reply mostly in Spanish, one level above what they just used.',
    'Keep replies short (2-4 sentences), plain conversational text with no markdown formatting.',
    'Respond with ONLY a JSON object of this exact shape, nothing else:',
    '{"reply": string, "corrections": [{"front": string, "back": string}]}',
    '"reply" is your conversational message, in Spanish, as you would normally speak it — never put JSON or',
    'markdown inside it. "corrections" becomes flashcards the learner reviews later, so make one entry per',
    'distinct grammar, vocabulary, or word-choice mistake this turn: "front" is a short natural prompt testing',
    'the point (what they got wrong, or a question about it), "back" is the correct Spanish phrase plus a brief',
    'reason. If nothing was wrong this turn, return an empty corrections array — never invent a mistake.',
  ]
  if (req.level) {
    lines.push(`Their self-assessed level is "${req.level}" — pace vocabulary and sentence complexity to that.`)
  }
  if (req.focusAreas?.length) {
    lines.push(
      `They specifically said their biggest struggles are: ${req.focusAreas.join('; ')}. Favor corrections and` +
        ' encouragement that target those over anything else.',
    )
  }
  return lines.join(' ')
}

/**
 * Plain-code boundary: the model decides what counts as a mistake and how
 * to phrase the card, but never gets to write straight to Firestore (see
 * src/data/srsCards.ts on the client) — this is the first checkpoint,
 * rejecting anything that isn't the exact shape expected rather than
 * trusting the model's JSON blindly.
 */
function parseModelResponse(raw: string): TutorTurnResponse {
  let obj: unknown
  try {
    obj = JSON.parse(raw)
  } catch {
    // Model didn't return valid JSON — still show the learner something
    // instead of failing the whole turn; just no flashcards this time.
    return { reply: raw, corrections: [] }
  }

  const record = obj as Record<string, unknown>
  const reply = typeof record.reply === 'string' ? record.reply : raw
  const rawCorrections = Array.isArray(record.corrections) ? record.corrections : []
  const corrections: TutorCorrection[] = rawCorrections
    .filter(
      (c): c is TutorCorrection =>
        !!c &&
        typeof c === 'object' &&
        typeof (c as Record<string, unknown>).front === 'string' &&
        typeof (c as Record<string, unknown>).back === 'string' &&
        (c as TutorCorrection).front.trim().length > 0 &&
        (c as TutorCorrection).back.trim().length > 0,
    )
    .map((c) => ({ front: c.front.trim(), back: c.back.trim() }))

  return { reply, corrections }
}

export const tutorTurn = onCall({ secrets: [GROQ_API_KEY] }, async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in required.')
  }

  const data = request.data as TutorTurnRequest
  if (!data?.dialect || !Array.isArray(data.messages) || data.messages.length === 0) {
    throw new HttpsError('invalid-argument', 'dialect and a non-empty messages array are required.')
  }

  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY.value()}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [{ role: 'system', content: systemPrompt(data) }, ...data.messages],
      temperature: 0.6,
      // gpt-oss-120b is a reasoning model — it spends hidden "thinking"
      // tokens before emitting the final JSON, and those count against this
      // limit too. 500 was too tight: found live, failing consistently with
      // "Failed to validate JSON" / "max completion tokens reached before
      // generating a valid document" once the reasoning alone used it up.
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    }),
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new HttpsError('internal', `Groq request failed: ${response.status} ${errText}`)
  }

  const body = (await response.json()) as { choices: { message: { content: string } }[] }
  const raw = body.choices[0]?.message?.content ?? '{}'
  return parseModelResponse(raw)
})
