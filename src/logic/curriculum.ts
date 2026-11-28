import type { Lesson } from '../content/lessons.ts'
import type { UserProfile } from '../types.ts'
import { applyProgressEvent, computeStage } from './stage.ts'

/** Deterministic: same list order every time, first one not yet completed. */
export function nextLesson(available: Lesson[], completedLessonIds: string[]): Lesson | null {
  return available.find((lesson) => !completedLessonIds.includes(lesson.id)) ?? null
}

/**
 * The actual wiring between finishing a lesson and the "strict early, free
 * later" principle: completing one doesn't just mark it done, it's the
 * event that can flip guided -> open (src/logic/stage.ts), same as any
 * other progress event.
 */
export function completeLesson(
  profile: UserProfile,
  lessonId: string,
  now: Date = new Date(),
): Pick<UserProfile, 'completedLessonIds' | 'lessonsCompleted' | 'proficiencyScore' | 'stage' | 'updatedAt'> {
  if (profile.completedLessonIds.includes(lessonId)) {
    // Already completed — a true no-op, not just a deduped id array, so a
    // re-trigger can never grant progress twice.
    return {
      completedLessonIds: profile.completedLessonIds,
      lessonsCompleted: profile.lessonsCompleted,
      proficiencyScore: profile.proficiencyScore,
      stage: profile.stage,
      updatedAt: profile.updatedAt,
    }
  }

  const proficiencyScore = applyProgressEvent(profile.proficiencyScore, 'lesson_completed')
  return {
    completedLessonIds: [...profile.completedLessonIds, lessonId],
    lessonsCompleted: profile.lessonsCompleted + 1,
    proficiencyScore,
    stage: computeStage(proficiencyScore),
    updatedAt: now.toISOString(),
  }
}
