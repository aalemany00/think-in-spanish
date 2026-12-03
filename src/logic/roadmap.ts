import { ROADMAP_LEVELS, type RoadmapLevel } from '../content/roadmap.ts'

/**
 * A level counts as complete only once every one of its topics has real
 * lesson content AND that lesson is done — a topic with no `lessonId` yet
 * (every level past "Getting your footing," today) can never complete,
 * which is honest: there's nothing to finish yet, not a bug.
 */
export function isLevelComplete(level: RoadmapLevel, completedLessonIds: string[]): boolean {
  return level.topics.every((topic) => topic.lessonId !== undefined && completedLessonIds.includes(topic.lessonId))
}

/** The first level that isn't complete — where a learner's attention belongs right now. */
export function currentLevel(completedLessonIds: string[]): RoadmapLevel {
  const sorted = [...ROADMAP_LEVELS].sort((a, b) => a.order - b.order)
  return sorted.find((level) => !isLevelComplete(level, completedLessonIds)) ?? sorted[sorted.length - 1]
}
