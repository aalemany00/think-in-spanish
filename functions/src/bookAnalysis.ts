import * as admin from 'firebase-admin'
import { HttpsError, onCall } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'
import { dialectAdjective } from './dialects'
import { extractBookText } from './bookText'
import { computeBookStats, sampleExcerpts } from './bookStats'
import { extractChapterOutline, type ChapterOutlineEntry } from './bookOutline'

const GROQ_API_KEY = defineSecret('GROQ_API_KEY')
const GROQ_MODEL = 'openai/gpt-oss-120b'
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

export type BookLevelFit = 'too_easy' | 'good_fit' | 'stretch' | 'too_advanced'

export type BookKind = 'textbook' | 'workbook' | 'novel'

interface AnalyzeBookRequest {
  /** Relative to `users/{uid}/library/` in Storage — same convention as src/data/myBooks.ts. */
  storagePath: string
  title: string
  author?: string
  kind: BookKind
  dialect: string
  /** Human-readable, already resolved client-side — same pattern tutorTurn's systemPrompt uses. */
  level: string
  focusAreas?: string[]
  /** Pre-resolved client-side (fuzzy match against the Library catalog / Reference reading list), never looked up here — keeps this function free of duplicating those content registries. */
  knownCatalogNote?: string
  /** Ordered roadmap level titles, so the model can say "around Level 2-3" using this course's own names instead of inventing generic ones. */
  roadmapLevelTitles: string[]
}

interface AnalyzeBookResponse {
  levelFit: BookLevelFit
  recommendation: string
  roadmapFit?: string
  stats: {
    wordCount: number
    sentenceCount: number
    averageSentenceLength: number
    averageWordLength: number
    distinctWordCount: number
  }
  usedOcr: boolean
  outline: ChapterOutlineEntry[]
}

function systemPrompt(req: AnalyzeBookRequest, excerpts: string[], stats: ReturnType<typeof computeBookStats>): string {
  const lines = [
    `You are a thoughtful, honest Spanish-learning coach helping a learner decide how to use a book they already own.`,
    `They're learning ${dialectAdjective(req.dialect)} Spanish. Their self-assessed level is "${req.level}".`,
  ]
  if (req.focusAreas?.length) {
    lines.push(`Their biggest struggles right now: ${req.focusAreas.join('; ')}.`)
  }
  lines.push(
    `This course's roadmap, in order from easiest to hardest, is: ${req.roadmapLevelTitles.map((t, i) => `${i}. ${t}`).join(', ')}.`,
    `The book is "${req.title}"${req.author ? ` by ${req.author}` : ''}, which the learner says is a ${req.kind}.`,
    `Below are ${excerpts.length} excerpts sampled evenly across the ENTIRE book (its beginning, middle, and end — not just` +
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

/** Plain-code boundary, same as tutorTurn's parseModelResponse: never trust the model's JSON blindly. */
function parseModelResponse(raw: string): Omit<AnalyzeBookResponse, 'stats' | 'usedOcr' | 'outline'> {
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

// The Admin SDK's default bucket name (`{projectId}.appspot.com`) doesn't
// match this project's actual bucket (`think-in-spanish.firebasestorage.app`,
// Firebase's newer naming scheme, confirmed live via the Storage emulator
// UI) — without this, `bucket()` silently points at a bucket that doesn't
// exist in the emulator, so every file lookup 404s even though the file is
// really there.
const STORAGE_BUCKET = 'think-in-spanish.firebasestorage.app'

function getAdminBucket() {
  if (admin.apps.length === 0) {
    admin.initializeApp({ storageBucket: STORAGE_BUCKET })
  }
  return admin.storage().bucket()
}

export const analyzeBook = onCall(
  { secrets: [GROQ_API_KEY], timeoutSeconds: 300, memory: '1GiB' },
  async (request): Promise<AnalyzeBookResponse> => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Sign in required.')
    }
    const uid = request.auth.uid
    const data = request.data as AnalyzeBookRequest
    const validKinds: BookKind[] = ['textbook', 'workbook', 'novel']
    if (!data?.storagePath || !data.title || !Array.isArray(data.roadmapLevelTitles) || !validKinds.includes(data.kind)) {
      throw new HttpsError('invalid-argument', 'storagePath, title, kind, and roadmapLevelTitles are required.')
    }
    // Same per-uid boundary as firestore.rules/storage.rules — this function
    // uses the Admin SDK (bypasses those rules by design), so it has to
    // enforce the same "never act on another user's data" rule itself.
    const fullPath = `users/${uid}/library/${data.storagePath}`

    const file = getAdminBucket().file(fullPath)
    const [exists] = await file.exists()
    if (!exists) {
      throw new HttpsError('not-found', `No file at ${data.storagePath} for this account.`)
    }
    const [pdfBuffer] = await file.download()

    let extracted
    try {
      extracted = await extractBookText(pdfBuffer)
    } catch (err) {
      throw new HttpsError('internal', `Could not read this book's text: ${err instanceof Error ? err.message : String(err)}`)
    }

    const stats = computeBookStats(extracted.text)
    // Novels never feed per-topic reading recommendations (src/ui/roadmap.ts
    // only ever draws those from textbooks/workbooks) — skip the extra local
    // work rather than build and store structure nothing will ever read.
    const outline = data.kind === 'novel' ? [] : extractChapterOutline(extracted.pages)
    const excerpts = sampleExcerpts(extracted.pages)
    if (excerpts.length === 0) {
      throw new HttpsError(
        'failed-precondition',
        "Couldn't find any readable text in this file — even OCR found nothing. Is it a real PDF?",
      )
    }

    const prompt = systemPrompt(data, excerpts, stats)
    const excerptBlock = excerpts.map((e, i) => `--- Excerpt ${i + 1} ---\n${e}`).join('\n\n')

    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY.value()}`,
      },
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

    if (!response.ok) {
      const errText = await response.text()
      throw new HttpsError('internal', `Groq request failed: ${response.status} ${errText}`)
    }

    const body = (await response.json()) as { choices: { message: { content: string } }[] }
    const raw = body.choices[0]?.message?.content ?? '{}'
    const parsed = parseModelResponse(raw)

    return { ...parsed, stats, usedOcr: extracted.usedOcr, outline }
  },
)
