import type { Lesson } from '../content/lessons.ts'
import type { UserProfile } from '../types.ts'
import { applyProgressEvent, computeStage } from './stage.ts'

/** Deterministic: same list order every time, first one not yet completed. */
export function nextLesson(available: Lesson[], completedLessonIds: string[]): Lesson | null {
  return available.find((lesson) => !completedLessonIds.includes(lesson.id)) ?? null
}

interface CompleteLessonOptions {
  now?: Date
  /**
   * Correct/total on this attempt's checks — recorded even on a no-op
   * re-completion (below), since it's real information about how the
   * learner is doing *now*, not a progress grant. See UserProfile.lessonPerformance
   * and src/ui/roadmap.ts's per-topic reading recommendations, the first
   * feature to actually read this.
   */
  performance?: { correct: number; total: number }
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
  options: CompleteLessonOptions = {},
): Pick<UserProfile, 'completedLessonIds' | 'lessonsCompleted' | 'proficiencyScore' | 'stage' | 'updatedAt' | 'lessonPerformance'> {
  const now = options.now ?? new Date()
  const lessonPerformance = options.performance
    ? { ...profile.lessonPerformance, [lessonId]: options.performance }
    : profile.lessonPerformance

  if (profile.completedLessonIds.includes(lessonId)) {
    // Already completed — a true no-op on progress, so a re-trigger can
    // never grant progress twice; performance still updates above.
    return {
      completedLessonIds: profile.completedLessonIds,
      lessonsCompleted: profile.lessonsCompleted,
      proficiencyScore: profile.proficiencyScore,
      stage: profile.stage,
      updatedAt: profile.updatedAt,
      lessonPerformance,
    }
  }

  const proficiencyScore = applyProgressEvent(profile.proficiencyScore, 'lesson_completed')
  return {
    completedLessonIds: [...profile.completedLessonIds, lessonId],
    lessonsCompleted: profile.lessonsCompleted + 1,
    proficiencyScore,
    stage: computeStage(proficiencyScore),
    updatedAt: now.toISOString(),
    lessonPerformance,
  }
}
