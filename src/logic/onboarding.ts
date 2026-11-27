import type { OnboardingAnswers, ProficiencyLevel, UserProfile } from '../types.ts'
import { computeStage } from './stage.ts'

/**
 * Seed score per self-reported level: a returning/heritage "false beginner"
 * (Adrian's own case — years of classroom Spanish, no real conversation)
 * starts further along than a true zero, and a self-reported advanced
 * learner can land straight in the open/free-choice stage instead of being
 * patronized with a forced single-lesson path.
 */
const SEED_PROFICIENCY_SCORE: Record<ProficiencyLevel, number> = {
  beginner: 0,
  false_beginner: 15,
  intermediate: 35,
  advanced: 60,
}

export function computeInitialProfile(
  uid: string,
  answers: OnboardingAnswers,
  now: Date = new Date(),
): UserProfile {
  const proficiencyScore = SEED_PROFICIENCY_SCORE[answers.priorExposure]
  const nowIso = now.toISOString()

  return {
    uid,
    dialect: answers.dialectGoal,
    level: answers.priorExposure,
    stage: computeStage(proficiencyScore),
    motivations: answers.motivations,
    proficiencyScore,
    lessonsCompleted: 0,
    streakCount: 0,
    lastActiveDate: nowIso.slice(0, 10),
    createdAt: nowIso,
    updatedAt: nowIso,
  }
}
