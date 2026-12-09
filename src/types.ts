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
export interface MyBook {
  id: string
  title: string
  author?: string
  /** Relative to `users/{uid}/library/` in Storage, same convention as src/content/library.ts's pre-cataloged files. */
  storagePath: string
  uploadedAt: string
  assessmentStatus: BookAssessmentStatus
  assessment?: BookAssessment
  /** Set only when assessmentStatus is 'failed' — shown honestly instead of silently retrying forever. */
  assessmentError?: string
}

export type BookAssessmentStatus = 'not_started' | 'analyzing' | 'ready' | 'failed'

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
  analyzedAt: string // ISO datetime
}
