import type { Env } from './auth'

const GROQ_MODEL = 'openai/gpt-oss-120b'
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
}

interface TutorTurnRequest {
  // Pre-resolved client-side (src/logic/dialects.ts) rather than re-derived
  // here from a raw dialect id — the client already has this table, so
  // there's nothing worth a second copy of it in this relay.
  dialectAdjective: string
  messages: ChatTurn[]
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
    `You are a warm, encouraging Spanish conversation tutor speaking ${req.dialectAdjective} Spanish.`,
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

/** Plain-code boundary, same as before this moved off Firebase Functions: never trust the model's JSON blindly. */
function parseModelResponse(raw: string): TutorTurnResponse {
  let obj: unknown
  try {
    obj = JSON.parse(raw)
  } catch {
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

export async function handleTutorTurn(request: Request, env: Env): Promise<Response> {
  const data = (await request.json()) as TutorTurnRequest
  if (!data?.dialectAdjective || !Array.isArray(data.messages) || data.messages.length === 0) {
    return Response.json({ error: 'dialectAdjective and a non-empty messages array are required.' }, { status: 400 })
  }

  const groqResponse = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.GROQ_API_KEY}` },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [{ role: 'system', content: systemPrompt(data) }, ...data.messages],
      temperature: 0.6,
      // gpt-oss-120b is a reasoning model — it spends hidden "thinking"
      // tokens before emitting the final JSON, and those count against this
      // limit too. 500 was too tight: found live on the Firebase Functions
      // version of this relay, failing consistently with "Failed to
      // validate JSON" once the reasoning alone used it up.
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    }),
  })

  if (!groqResponse.ok) {
    const errText = await groqResponse.text()
    return Response.json({ error: `Groq request failed: ${groqResponse.status} ${errText}` }, { status: 502 })
  }

  const body = (await groqResponse.json()) as { choices: { message: { content: string } }[] }
  const raw = body.choices[0]?.message?.content ?? '{}'
  return Response.json(parseModelResponse(raw))
}
