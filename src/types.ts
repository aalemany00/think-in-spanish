import type { DialectId } from './logic/dialects.ts'

export type { DialectId }

export type ProficiencyLevel = 'beginner' | 'false_beginner' | 'intermediate' | 'advanced'

export type Stage = 'guided' | 'open'

export type Motivation = 'family' | 'conversation' | 'media' | 'travel' | 'work' | 'other'

export type SkillId = 'reading' | 'writing' | 'listening' | 'speaking'

/** 0 = "not yet" ... 4 = "very comfortable". */
export type SkillComfort = 0 | 1 | 2 | 3 | 4

export type SkillSelfAssessment = Record<SkillId, SkillComfort>

/** What success looks like to the learner — drives future content framing, not just a vanity field. */
export type Goal =
  | 'hold_conversation'
  | 'understand_media'
  | 'read_novels'
  | 'write_fluently'
  | 'connect_with_family'
  | 'travel_comfortably'
  | 'school_or_work'
  | 'other'

/** What's hardest right now — becomes UserProfile.focusAreas for future lesson selection to read. */
export type Struggle =
  | 'freeze_speaking'
  | 'vocab_gaps'
  | 'grammar_conjugation'
  | 'listening_speed'
  | 'pronunciation_accent'
  | 'confidence'
  | 'other'

export type TimeCommitment = 'five_to_ten' | 'fifteen_to_twenty' | 'thirty_plus' | 'varies'

export interface OnboardingAnswers {
  dialectGoal: DialectId
  motivations: Motivation[]
  motivationOther?: string
  skills: SkillSelfAssessment
  goals: Goal[]
  goalOther?: string
  struggles: Struggle[]
  struggleOther?: string
  timeCommitment: TimeCommitment
}

export interface UserProfile {
  uid: string
  dialect: DialectId
  level: ProficiencyLevel
  stage: Stage
  motivations: Motivation[]
  motivationOther?: string
  goals: Goal[]
  goalOther?: string
  focusAreas: Struggle[]
  struggleOther?: string
  timeCommitment: TimeCommitment
  skillsAtStart: SkillSelfAssessment
  proficiencyScore: number
  lessonsCompleted: number
  completedLessonIds: string[]
  completedShadowingIds: string[]
  /** Dialect ids whose Culture entry has been completed — at most one per dialect, since there's one entry each. */
  completedCultureIds: string[]
  /** Translation-practice (Bidirectional Translation) item ids completed — see src/content/translationPractice.ts. */
  completedTranslationIds: string[]
  /** Whether the Immersion page's single reflection has been saved — there's one page, not one per dialect, so this is a flag, not an id list. */
  immersionCompleted: boolean
  /**
   * Correct/total on a lesson's checks at the moment it was last completed —
   * keyed by lessonId. The only place lesson *performance* is recorded (vs.
   * just completion, which completedLessonIds already tracks) — added
   * specifically so per-topic reading recommendations (src/ui/roadmap.ts)
   * can tell "doing well, move faster" from "struggling, reread" instead of
   * guessing. Updated even on a lesson re-visit, so it reflects how the
   * learner is doing *now*, not just their first pass.
   */
  lessonPerformance: Record<string, { correct: number; total: number }>
  /**
   * Keyed by lessonId — the learner's decision once a lesson's real-world
   * example (`Lesson.realWorldExample`) is sourced from a dialect that
   * doesn't match their own (e.g. a Mexican-Spanish learner seeing a real
   * Puerto Rican FSI-course line) — see src/ui/lesson.ts. Absent until
   * decided. 'kept' = show it anyway, no more notice; 'removed' = hide it
   * from this learner from now on. A profile from before this field
   * existed simply has none decided yet — read with `?? {}`, never assumed
   * present.
   */
  dialectExampleDecisions: Record<string, 'kept' | 'removed'>
  /**
   * Same shape and reasoning as `dialectExampleDecisions` above, but for
   * Reference's reading list (`src/content/reference.ts`'s
   * `ReadingRecommendation.dialect`, see `src/ui/reference.ts`) — keyed by
   * the book's own `id`. A profile from before this field existed simply
   * has none decided yet — read with `?? {}`, never assumed present.
   */
  referenceBookDecisions: Record<string, 'kept' | 'removed'>
  streakCount: number
  lastActiveDate: string // ISO date, e.g. 2026-11-27
  createdAt: string // ISO datetime
  updatedAt: string // ISO datetime
}

// 'manual' is the bootstrap/fallback path for anything the tutor doesn't
// catch — most cards come from 'tutor_chat' now (see CLAUDE.md "Spaced
// repetition built from mistakes, not generic decks").
export type CardSource = 'tutor_chat' | 'writing_feedback' | 'shadowing' | 'manual'

export interface SrsCard {
  id: string
  front: string
  back: string
  note?: string
  dialect: DialectId
  source: CardSource
  repetitions: number
  easeFactor: number
  intervalDays: number
  dueAt: string // ISO datetime
  createdAt: string
  lastReviewedAt?: string
}

/** SM-2 recall grade: 0-2 = failed/forgot, 3-5 = recalled (5 = effortless). */
export type ReviewGrade = 0 | 1 | 2 | 3 | 4 | 5

export interface TutorMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

/**
 * A personal, unscored record of progress — distinct from SrsCard (which
 * drives spaced-repetition review) and proficiencyScore (which drives
 * guided→open stage). The journal doesn't feed either; it's just a record
 * for the learner to look back on (see CLAUDE.md "Visual design" / Journal).
 */
export type JournalEntryKind = 'expression' | 'correction' | 'reflection' | 'milestone'

export interface JournalEntry {
  id: string
  kind: JournalEntryKind
  title: string
  body: string
  createdAt: string
}

/**
 * A book the learner uploaded themselves (their own purchased copy) — never
 * this app's content. Only metadata + a per-uid Storage path are stored
 * permanently; the book's own text is read transiently (server-side, during
 * analysis) to produce `assessment` below, but never stored or displayed —
 * see CLAUDE.md "A real copyright boundary, revisited" for the full
 * reasoning behind this design (whole-book fit assessment instead of
 * per-topic page links).
 */
/**
 * What a book is *for* — decides whether it's even eligible for per-topic
 * reading recommendations. Picked by the learner at upload time rather than
 * guessed, since a wrong guess here could invent "complete these problems"
 * busywork for a novel. Novels still get the whole-book level-fit
 * assessment below; they're just never a source for per-topic chapter
 * recommendations (see src/ui/roadmap.ts).
 */
export type BookKind = 'textbook' | 'workbook' | 'novel'

export interface MyBook {
  id: string
  title: string
  author?: string
  /** Key into src/data/localFiles.ts's IndexedDB store — the file itself lives only on this device (see CLAUDE.md "Card-free deployment"), this doc is just its metadata, synced normally via Firestore. */
  localFileKey: string
  uploadedAt: string
  kind: BookKind
  assessmentStatus: BookAssessmentStatus
  assessment?: BookAssessment
  /** Set only when assessmentStatus is 'failed' — shown honestly instead of silently retrying forever. */
  assessmentError?: string
}

export type BookAssessmentStatus = 'not_started' | 'analyzing' | 'ready' | 'failed'

/**
 * A chapter/section heading detected locally (free, no AI) from the book's
 * own extracted page text — title + page number only, never the prose
 * around it, same copyright boundary as everything else here. Best-effort:
 * built from heading-shaped lines (e.g. "Capítulo 5", "Unit 3"), so it can
 * legitimately be empty for a book with no detectable structure (a reader
 * with no numbered chapters, or OCR text too noisy to find headings in) —
 * an honest empty list, not a guess.
 */
export interface ChapterOutlineEntry {
  title: string
  page: number
  /** Whether exercise/practice-problem language (e.g. "Ejercicios", "Practice") was found before the next detected heading. */
  hasPracticeProblems: boolean
}

/** How a book sits relative to the learner's current level, right now — not a fixed property of the book itself. */
export type BookLevelFit = 'too_easy' | 'good_fit' | 'stretch' | 'too_advanced'

/**
 * The result of reading a learner's uploaded book end to end and judging
 * where it fits in their journey. `stats` are computed over the book's
 * *entire* extracted text (free, deterministic, no AI) — `recommendation`
 * is written by the Groq tutor model from a representative spread of real
 * excerpts plus those full-book stats, not a skim of page one (see
 * `functions/src/bookAnalysis.ts` for the actual read strategy and why it
 * isn't literally "send the whole book to the model").
 */
export interface BookAssessment {
  levelFit: BookLevelFit
  /** The written recommendation itself — how to use (or not yet use) this specific book. */
  recommendation: string
  /** A rough matching roadmap level/range, when the content clearly lines up with one (e.g. "around Level 2-3"). */
  roadmapFit?: string
  stats: {
    wordCount: number
    sentenceCount: number
    averageSentenceLength: number
    averageWordLength: number
    distinctWordCount: number
  }
  /** Whether this book had no real text layer and had to be read via OCR instead. */
  usedOcr: boolean
  /** Empty for novels (never extracted — see BookKind) or when no structure was detected. */
  outline: ChapterOutlineEntry[]
  analyzedAt: string // ISO datetime
}

/**
 * One roadmap topic's reading plan, drawn from the learner's own eligible
 * (textbook/workbook) books — cached per topic so it's only recomputed when
 * something that could change the answer actually changes (see `basis`),
 * not on every visit. See CLAUDE.md for why this reads real performance
 * data instead of just the topic's position in the roadmap.
 */
export interface TopicReadingRecSource {
  bookId: string
  bookTitle: string
  chapterTitle: string
  pageRange: string
  hasPracticeProblems: boolean
  /** True when this source is a Library catalog item (grammar reference/heritage-OER textbook loaded on this device), not a MyBook the learner uploaded themselves — absent on any rec cached before this distinction existed, which only ever cited MyBooks anyway. */
  fromLibrary?: boolean
}

export interface TopicReadingRec {
  topicId: string
  /** Written by Groq — may say no book fits well right now, honestly, rather than forcing a pick. */
  recommendation: string
  sources: TopicReadingRecSource[]
  /** A fingerprint of the inputs used (eligible book ids + their analyzedAt + this topic's lessonPerformance) — a later view recomputes only if this no longer matches. */
  basis: string
  computedAt: string // ISO datetime
}
