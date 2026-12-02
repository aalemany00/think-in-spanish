import type { TranslationItem } from '../content/translationPractice.ts'
import type { UserProfile } from '../types.ts'
import { applyProgressEvent, computeStage } from './stage.ts'

/** Deterministic: same list order every time, first item not yet practiced. */
export function nextTranslationItem(available: TranslationItem[], completedTranslationIds: string[]): TranslationItem | null {
  return available.find((item) => !completedTranslationIds.includes(item.id)) ?? null
}

/** Same wiring as completeShadowing/completeLesson — a true no-op on a repeat so it can't grant progress twice. */
export function completeTranslation(
  profile: UserProfile,
  itemId: string,
  now: Date = new Date(),
): Pick<UserProfile, 'completedTranslationIds' | 'proficiencyScore' | 'stage' | 'updatedAt'> {
  if (profile.completedTranslationIds.includes(itemId)) {
    return {
      completedTranslationIds: profile.completedTranslationIds,
      proficiencyScore: profile.proficiencyScore,
      stage: profile.stage,
      updatedAt: profile.updatedAt,
    }
  }

  const proficiencyScore = applyProgressEvent(profile.proficiencyScore, 'translation_completed')
  return {
    completedTranslationIds: [...profile.completedTranslationIds, itemId],
    proficiencyScore,
    stage: computeStage(proficiencyScore),
    updatedAt: now.toISOString(),
  }
}
