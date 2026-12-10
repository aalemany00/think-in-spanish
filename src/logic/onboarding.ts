import type { OnboardingAnswers, ProficiencyLevel, UserProfile } from '../types.ts'
import { computeStage } from './stage.ts'
import { deriveLevel } from './skills.ts'

/**
 * Seed score per derived level: a returning/heritage "false beginner"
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
  const level = deriveLevel(answers.skills)
  const proficiencyScore = SEED_PROFICIENCY_SCORE[level]
  const nowIso = now.toISOString()

  return {
    uid,
    dialect: answers.dialectGoal,
    level,
    stage: computeStage(proficiencyScore),
    motivations: answers.motivations,
    motivationOther: answers.motivationOther,
    goals: answers.goals,
    goalOther: answers.goalOther,
    focusAreas: answers.struggles,
    struggleOther: answers.struggleOther,
    timeCommitment: answers.timeCommitment,
    skillsAtStart: answers.skills,
    proficiencyScore,
    lessonsCompleted: 0,
    completedLessonIds: [],
    completedShadowingIds: [],
    completedCultureIds: [],
    completedTranslationIds: [],
    immersionCompleted: false,
    lessonPerformance: {},
    dialectExampleDecisions: {},
    referenceBookDecisions: {},
    streakCount: 0,
    lastActiveDate: nowIso.slice(0, 10),
    createdAt: nowIso,
    updatedAt: nowIso,
  }
}
