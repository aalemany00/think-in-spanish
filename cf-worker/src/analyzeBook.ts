import type { Env } from './auth'

const GROQ_MODEL = 'openai/gpt-oss-120b'
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

export type BookLevelFit = 'too_easy' | 'good_fit' | 'stretch' | 'too_advanced'
export type BookKind = 'textbook' | 'workbook' | 'novel'

interface BookStatsInput {
  wordCount: number
  sentenceCount: number
  averageSentenceLength: number
  averageWordLength: number
  distinctWordCount: number
}

interface AnalyzeBookRequest {
  title: string
  author?: string
  kind: BookKind
  // Pre-resolved client-side, same reasoning as tutorTurn's dialectAdjective.
  dialectAdjective: string
  level: string
  focusAreas?: string[]
  knownCatalogNote?: string
  roadmapLevelTitles: string[]
  // All computed client-side now (src/logic/bookText.ts / bookStats.ts) —
  // this relay never sees the book's file at all, only text the browser
  // already extracted from a file it holds locally.
  stats: BookStatsInput
  excerpts: string[]
}

interface AnalyzeBookResponse {
  levelFit: BookLevelFit
  recommendation: string
  roadmapFit?: string
}

function systemPrompt(req: AnalyzeBookRequest): string {
  const { stats } = req
  const lines = [
    `You are a thoughtful, honest Spanish-learning coach helping a learner decide how to use a book they already own.`,
    `They're learning ${req.dialectAdjective} Spanish. Their self-assessed level is "${req.level}".`,
  ]
  if (req.focusAreas?.length) {
    lines.push(`Their biggest struggles right now: ${req.focusAreas.join('; ')}.`)
  }
  lines.push(
    `This course's roadmap, in order from easiest to hardest, is: ${req.roadmapLevelTitles.map((t, i) => `${i}. ${t}`).join(', ')}.`,
    `The book is "${req.title}"${req.author ? ` by ${req.author}` : ''}, which the learner says is a ${req.kind}.`,
    `Below are ${req.excerpts.length} excerpts sampled evenly across the ENTIRE book (its beginning, middle, and end — not just` +
      ` the opening pages), plus objective stats computed over the book's complete extracted text (not just these excerpts):` +
      ` ${stats.wordCount} words, ${stats.sentenceCount} sentences, average sentence length ${stats.averageSentenceLength.toFixed(1)}` +
      ` words, average word length ${stats.averageWordLength.toFixed(1)} characters, ${stats.distinctWordCount} distinct word forms.`,
  )
  if (req.knownCatalogNote) {
    lines.push(`What's already known about this specific book, from this course's own research: ${req.knownCatalogNote}`)
  }
  lines.push(
    `Judge where this book realistically sits for THIS learner right now — not a generic "is this book hard" rating.`,
    `If it's well below their level, say so plainly and explain what little they'd actually gain (still fine to read for` +
      ` enjoyment, just honest about the learning value). If it's a reasonable stretch, say what to expect and how to read` +
      ` it productively (e.g. don't look up every word, re-read a chapter later once further along). If it's genuinely too` +
      ` advanced right now, say that honestly too, and suggest roughly when in their roadmap it'd be a better fit, instead of` +
      ` discouraging them from ever reading it.`,
    `Respond with ONLY a JSON object of this exact shape, nothing else:`,
    `{"levelFit": "too_easy" | "good_fit" | "stretch" | "too_advanced", "recommendation": string, "roadmapFit": string | null}`,
    `"recommendation" is 3-5 sentences, warm and direct, written straight to the learner ("you'll find..."), never generic` +
      ` back-cover copy. "roadmapFit" names the closest matching roadmap level from the list above (e.g. "around Level 2") when` +
      ` there's a real match, or null if the book doesn't clearly line up with one (e.g. a pure reference/conjugation table).`,
  )
  return lines.join(' ')
}

/** Plain-code boundary: never trust the model's JSON blindly. */
function parseModelResponse(raw: string): AnalyzeBookResponse {
  let obj: unknown
  try {
    obj = JSON.parse(raw)
  } catch {
    return { levelFit: 'good_fit', recommendation: raw.trim() || 'Could not analyze this book right now.' }
  }
  const record = obj as Record<string, unknown>
  const validFits: BookLevelFit[] = ['too_easy', 'good_fit', 'stretch', 'too_advanced']
  const levelFit = validFits.includes(record.levelFit as BookLevelFit) ? (record.levelFit as BookLevelFit) : 'good_fit'
  const recommendation =
    typeof record.recommendation === 'string' && record.recommendation.trim().length > 0
      ? record.recommendation.trim()
      : 'Could not analyze this book right now.'
  const roadmapFit = typeof record.roadmapFit === 'string' && record.roadmapFit.trim().length > 0 ? record.roadmapFit.trim() : undefined
  return { levelFit, recommendation, roadmapFit }
}

export async function handleAnalyzeBook(request: Request, env: Env): Promise<Response> {
  const data = (await request.json()) as AnalyzeBookRequest
  const validKinds: BookKind[] = ['textbook', 'workbook', 'novel']
  if (!data?.title || !data.stats || !Array.isArray(data.excerpts) || !Array.isArray(data.roadmapLevelTitles) || !validKinds.includes(data.kind)) {
    return Response.json({ error: 'title, kind, stats, excerpts, and roadmapLevelTitles are required.' }, { status: 400 })
  }
  if (data.excerpts.length === 0) {
    return Response.json({ error: "Couldn't find any readable text in this file — even OCR found nothing. Is it a real PDF?" }, { status: 412 })
  }

  const prompt = systemPrompt(data)
  const excerptBlock = data.excerpts.map((e, i) => `--- Excerpt ${i + 1} ---\n${e}`).join('\n\n')

  const groqResponse = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.GROQ_API_KEY}` },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: excerptBlock },
      ],
      temperature: 0.5,
      max_tokens: 1500,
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
