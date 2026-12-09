import { HttpsError, onCall } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'
import { dialectAdjective } from './dialects'

const GROQ_API_KEY = defineSecret('GROQ_API_KEY')
const GROQ_MODEL = 'openai/gpt-oss-120b'
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

interface OutlineEntryInput {
  title: string
  page: number
  hasPracticeProblems: boolean
}

interface BookInput {
  bookId: string
  title: string
  author?: string
  kind: 'textbook' | 'workbook'
  outline: OutlineEntryInput[]
}

interface RecommendTopicReadingRequest {
  topicTitle: string
  topicSummary: string
  dialect: string
  level: string
  /** Correct/total on the PREVIOUS topic's checks (the one the learner just finished) — not this topic's own, which by definition has none yet. Undefined if there's no previous topic or it hasn't been attempted. */
  performance?: { correct: number; total: number }
  /** Pre-filtered client-side to kind textbook/workbook with a non-empty outline — never novels, never books with no detected structure. */
  books: BookInput[]
}

interface TopicReadingSource {
  bookId: string
  chapterTitle: string
  pageRange: string
  hasPracticeProblems: boolean
}

interface RecommendTopicReadingResponse {
  recommendation: string
  sources: TopicReadingSource[]
}

function performanceLine(performance: RecommendTopicReadingRequest['performance']): string {
  if (!performance || performance.total === 0) {
    return "This is the learner's very first topic, or there's no record of how they did on the one before it — frame this as plain preparation, with no performance signal to react to."
  }
  const ratio = performance.correct / performance.total
  if (ratio >= 0.8) {
    return (
      `The learner did well on the PREVIOUS topic's checks (${performance.correct}/${performance.total} correct) —` +
      ' frame this as light, forward-looking reading to prepare for the new topic, since they seem to be moving quickly, not a cautious full re-read.'
    )
  }
  if (ratio <= 0.4) {
    return (
      `The learner struggled with the PREVIOUS topic's checks (${performance.correct}/${performance.total} correct) —` +
      " they may still be shaky on that earlier material, which this new topic likely builds on. Suggest reading more closely" +
      ' and, if a source covers the previous topic too, reinforcing that before diving into the new one.'
    )
  }
  return (
    `The learner did okay but not great on the PREVIOUS topic's checks (${performance.correct}/${performance.total} correct) —` +
    ' a middle-ground framing: normal preparation for the new topic, maybe a touch more careful than for someone who breezed through.'
  )
}

function systemPrompt(req: RecommendTopicReadingRequest): string {
  const bookBlocks = req.books.map((b) => {
    const outlineLines = b.outline
      .map((e) => `  - "${e.title}" (p.${e.page})${e.hasPracticeProblems ? ' [has practice problems/exercises nearby]' : ''}`)
      .join('\n')
    return `Book id "${b.bookId}": "${b.title}"${b.author ? ` by ${b.author}` : ''} (${b.kind})\n${outlineLines}`
  })

  return [
    `You are a thoughtful, efficient Spanish-learning coach picking what a learner should read from their own books`,
    `right before (or while reviewing) one specific roadmap topic — not a general book recommendation.`,
    `They're learning ${dialectAdjective(req.dialect)} Spanish, self-assessed level "${req.level}".`,
    `The topic is "${req.topicTitle}": ${req.topicSummary}.`,
    performanceLine(req.performance),
    `Here are the learner's own uploaded textbooks/workbooks, each with a best-effort chapter outline`,
    `(title + page number only, detected automatically from the book's own text — not reviewed by a person).`,
    `This detection is genuinely imperfect: the SAME chapter number may appear more than once (usually a`,
    `running page header repeating, not a second real chapter — if so, prefer the EARLIEST page listed for that`,
    `chapter number), and some titles may be garbled or cut short by extraction noise. Use real judgment: only`,
    `cite an entry that reads like a clean, real chapter/section title, skip anything that looks garbled or like`,
    `a duplicate, and never invent a title, chapter, or page that isn't listed below:`,
    '',
    ...bookBlocks,
    '',
    `Pick the MOST EFFICIENT 1-2 sources for this specific topic right now — not every book that could vaguely apply.`,
    `If two books cover essentially the same ground, pick the better one and skip the other rather than recommending`,
    `both (the learner said reading the same lesson repeated across books is too much, not helpful repetition).`,
    `If a book's outline has nothing that actually fits this topic, leave it out entirely. If NONE of the books fit`,
    `well, say so honestly in "recommendation" and return an empty "sources" array — never force a weak match.`,
    `Only reference chapter titles and page numbers that appear in the outlines above, verbatim — never invent one.`,
    `Respond with ONLY a JSON object of this exact shape, nothing else:`,
    `{"recommendation": string, "sources": [{"bookId": string, "chapterTitle": string, "pageRange": string, "hasPracticeProblems": boolean}]}`,
    `"recommendation" is 2-4 sentences, warm and direct, written straight to the learner, naming which book(s) and why`,
    `— and whether to read closely or just skim, based on their performance above. "pageRange" is a short human string`,
    `like "pp. 40-55" or "p. 12 onward", derived from the outline entry's page and (if present) the next entry's page.`,
  ].join(' ')
}

function parseModelResponse(raw: string, books: BookInput[]): RecommendTopicReadingResponse {
  const validBookIds = new Set(books.map((b) => b.bookId))
  let obj: unknown
  try {
    obj = JSON.parse(raw)
  } catch {
    return { recommendation: raw.trim() || "Couldn't generate a recommendation right now.", sources: [] }
  }
  const record = obj as Record<string, unknown>
  const recommendation =
    typeof record.recommendation === 'string' && record.recommendation.trim().length > 0
      ? record.recommendation.trim()
      : "Couldn't generate a recommendation right now."
  const rawSources = Array.isArray(record.sources) ? record.sources : []
  const sources: TopicReadingSource[] = rawSources
    .filter((s): s is Record<string, unknown> => !!s && typeof s === 'object')
    .filter((s) => typeof s.bookId === 'string' && validBookIds.has(s.bookId))
    .filter((s) => typeof s.chapterTitle === 'string' && s.chapterTitle.trim().length > 0)
    .map((s) => ({
      bookId: s.bookId as string,
      chapterTitle: (s.chapterTitle as string).trim(),
      pageRange: typeof s.pageRange === 'string' && s.pageRange.trim().length > 0 ? s.pageRange.trim() : '',
      hasPracticeProblems: s.hasPracticeProblems === true,
    }))
  return { recommendation, sources }
}

export const recommendTopicReading = onCall(
  { secrets: [GROQ_API_KEY], timeoutSeconds: 60 },
  async (request): Promise<RecommendTopicReadingResponse> => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Sign in required.')
    }
    const data = request.data as RecommendTopicReadingRequest
    if (!data?.topicTitle || !data.topicSummary || !Array.isArray(data.books)) {
      throw new HttpsError('invalid-argument', 'topicTitle, topicSummary, and books are required.')
    }
    // No eligible books at all — an honest, free, instant answer, no Groq
    // call needed (saves a free-tier request for the common case of a
    // learner with no textbooks/workbooks uploaded yet).
    if (data.books.length === 0) {
      return { recommendation: "You haven't uploaded a textbook or workbook yet that fits this topic.", sources: [] }
    }

    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY.value()}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [{ role: 'system', content: systemPrompt(data) }],
        temperature: 0.4,
        max_tokens: 1200,
        response_format: { type: 'json_object' },
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      throw new HttpsError('internal', `Groq request failed: ${response.status} ${errText}`)
    }

    const body = (await response.json()) as { choices: { message: { content: string } }[] }
    const raw = body.choices[0]?.message?.content ?? '{}'
    return parseModelResponse(raw, data.books)
  },
)
