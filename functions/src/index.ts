import { HttpsError, onCall } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'
import { dialectAdjective } from './dialects'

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

function systemPrompt(req: TutorTurnRequest): string {
  const lines = [
    `You are a warm, encouraging Spanish conversation tutor speaking ${dialectAdjective(req.dialect)} Spanish.`,
    'The learner can read some Spanish but struggles to produce it in real conversation — they want to think in',
    'Spanish instead of translating in their head. Reply mostly in Spanish, one level above what they just used.',
    'Keep replies short (2-4 sentences). If they made a grammar or word-choice mistake, gently correct it in one',
    'short English aside, then continue the conversation in Spanish.',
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
      max_tokens: 400,
    }),
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new HttpsError('internal', `Groq request failed: ${response.status} ${errText}`)
  }

  const body = (await response.json()) as { choices: { message: { content: string } }[] }
  const reply = body.choices[0]?.message?.content ?? ''
  return { reply }
})
