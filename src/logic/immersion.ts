import type { UserProfile } from '../types.ts'
import { applyProgressEvent, computeStage } from './stage.ts'

/** There's one Immersion page (dialect-neutral content), not one per dialect — so "due" is just "not done yet." */
export function immersionDue(immersionCompleted: boolean): boolean {
  return !immersionCompleted
}

/** Same no-double-count guard as completeLesson/completeShadowing/completeCulture. */
export function completeImmersion(
  profile: UserProfile,
  now: Date = new Date(),
): Pick<UserProfile, 'immersionCompleted' | 'proficiencyScore' | 'stage' | 'updatedAt'> {
  if (profile.immersionCompleted) {
    return {
      immersionCompleted: profile.immersionCompleted,
      proficiencyScore: profile.proficiencyScore,
      stage: profile.stage,
      updatedAt: profile.updatedAt,
    }
  }

  const proficiencyScore = applyProgressEvent(profile.proficiencyScore, 'immersion_completed')
  return {
    immersionCompleted: true,
    proficiencyScore,
    stage: computeStage(proficiencyScore),
    updatedAt: now.toISOString(),
  }
}
