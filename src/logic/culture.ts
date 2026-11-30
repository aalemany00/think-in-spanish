import type { CultureEntry } from '../content/culture.ts'
import type { UserProfile } from '../types.ts'
import { applyProgressEvent, computeStage } from './stage.ts'

/**
 * There's at most one Culture entry per dialect (unlike lessons/shadowing,
 * which have whole lists) — so "next" just means "this dialect's entry,
 * if it has one and it isn't done yet."
 */
export function nextCultureEntry(entry: CultureEntry | null, completedCultureIds: string[]): CultureEntry | null {
  if (!entry) return null
  return completedCultureIds.includes(entry.dialect) ? null : entry
}

/** Same no-double-count guard as completeLesson/completeShadowing. */
export function completeCulture(
  profile: UserProfile,
  dialect: string,
  now: Date = new Date(),
): Pick<UserProfile, 'completedCultureIds' | 'proficiencyScore' | 'stage' | 'updatedAt'> {
  if (profile.completedCultureIds.includes(dialect)) {
    return {
      completedCultureIds: profile.completedCultureIds,
      proficiencyScore: profile.proficiencyScore,
      stage: profile.stage,
      updatedAt: profile.updatedAt,
    }
  }

  const proficiencyScore = applyProgressEvent(profile.proficiencyScore, 'culture_completed')
  return {
    completedCultureIds: [...profile.completedCultureIds, dialect],
    proficiencyScore,
    stage: computeStage(proficiencyScore),
    updatedAt: now.toISOString(),
  }
}
