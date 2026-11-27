import type { ProficiencyLevel, SkillId, SkillSelfAssessment } from '../types.ts'

export const SKILL_IDS: SkillId[] = ['reading', 'writing', 'listening', 'speaking']

export const SKILL_LABELS: Record<SkillId, string> = {
  reading: 'Reading',
  writing: 'Writing',
  listening: 'Listening',
  speaking: 'Speaking',
}

export const COMFORT_LABELS = ['Not yet', 'A little', 'Okay', 'Pretty good', 'Very comfortable']

/**
 * One overall level from four separate skill ratings, instead of asking a
 * vague "what's your level?" question — a heritage/returning learner (the
 * site's own motivating case) often rates high on reading/writing and low
 * on speaking, which a single self-label would flatten.
 */
export function averageComfort(skills: SkillSelfAssessment): number {
  const total = SKILL_IDS.reduce((sum, id) => sum + skills[id], 0)
  return total / SKILL_IDS.length
}

export function deriveLevel(skills: SkillSelfAssessment): ProficiencyLevel {
  const avg = averageComfort(skills)
  if (avg < 1) return 'beginner'
  if (avg < 2) return 'false_beginner'
  if (avg < 3.2) return 'intermediate'
  return 'advanced'
}
