import type { DialectId } from './logic/dialects.ts'

export type { DialectId }

export type ProficiencyLevel = 'beginner' | 'false_beginner' | 'intermediate' | 'advanced'

export type Stage = 'guided' | 'open'

export type Motivation = 'family' | 'conversation' | 'media' | 'travel' | 'work'

export interface OnboardingAnswers {
  priorExposure: ProficiencyLevel
  dialectGoal: DialectId
  motivations: Motivation[]
}

export interface UserProfile {
  uid: string
  dialect: DialectId
  level: ProficiencyLevel
  stage: Stage
  motivations: Motivation[]
  proficiencyScore: number
  lessonsCompleted: number
  streakCount: number
  lastActiveDate: string // ISO date, e.g. 2026-11-27
  createdAt: string // ISO datetime
  updatedAt: string // ISO datetime
}

export type CardSource = 'tutor_chat' | 'writing_feedback' | 'shadowing'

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
