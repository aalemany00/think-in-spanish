import type { ShadowingPhrase } from '../content/shadowing.ts'
import type { UserProfile } from '../types.ts'
import { applyProgressEvent, computeStage } from './stage.ts'

/** Deterministic: same list order every time, first phrase not yet practiced. */
export function nextShadowingPhrase(available: ShadowingPhrase[], completedShadowingIds: string[]): ShadowingPhrase | null {
  return available.find((phrase) => !completedShadowingIds.includes(phrase.id)) ?? null
}

/** Same wiring as completeLesson (src/logic/curriculum.ts) — a true no-op on a repeat so it can't grant progress twice. */
export function completeShadowing(
  profile: UserProfile,
  phraseId: string,
  now: Date = new Date(),
): Pick<UserProfile, 'completedShadowingIds' | 'proficiencyScore' | 'stage' | 'updatedAt'> {
  if (profile.completedShadowingIds.includes(phraseId)) {
    return {
      completedShadowingIds: profile.completedShadowingIds,
      proficiencyScore: profile.proficiencyScore,
      stage: profile.stage,
      updatedAt: profile.updatedAt,
    }
  }

  const proficiencyScore = applyProgressEvent(profile.proficiencyScore, 'shadowing_completed')
  return {
    completedShadowingIds: [...profile.completedShadowingIds, phraseId],
    proficiencyScore,
    stage: computeStage(proficiencyScore),
    updatedAt: now.toISOString(),
  }
}
