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
}

function systemPrompt(dialect: string): string {
  return [
    `You are a warm, encouraging Spanish conversation tutor speaking ${dialectAdjective(dialect)} Spanish.`,
    'The learner can read some Spanish but struggles to produce it in real conversation — they want to think in',
    'Spanish instead of translating in their head. Reply mostly in Spanish, one level above what they just used.',
    'Keep replies short (2-4 sentences). If they made a grammar or word-choice mistake, gently correct it in one',
    'short English aside, then continue the conversation in Spanish.',
  ].join(' ')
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
      messages: [{ role: 'system', content: systemPrompt(data.dialect) }, ...data.messages],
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
