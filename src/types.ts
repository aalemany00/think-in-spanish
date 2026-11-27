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
  streakCount: number
  lastActiveDate: string // ISO date, e.g. 2026-11-27
  createdAt: string // ISO datetime
  updatedAt: string // ISO datetime
}

// 'manual' exists because the AI tutor isn't built yet (needs a Groq key
// Adrian hasn't created) — it's an honest bootstrap source, not the
// intended long-term way cards get made (see CLAUDE.md "Spaced repetition
// built from mistakes, not generic decks").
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
