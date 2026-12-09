import type { RealWorldExample } from '../content/lessons.ts'
import type { UserProfile } from '../types.ts'

/** Safe even against a profile from before `dialectExampleDecisions` existed. */
export function exampleDecision(profile: UserProfile, lessonId: string): 'kept' | 'removed' | undefined {
  return (profile.dialectExampleDecisions ?? {})[lessonId]
}

export function isExampleDialectMismatched(example: RealWorldExample, profile: UserProfile): boolean {
  return example.sourceDialect !== profile.dialect
}

/** false once the learner has removed it — true otherwise, including before any decision. */
export function shouldShowExample(example: RealWorldExample | undefined, profile: UserProfile, lessonId: string): boolean {
  if (!example) return false
  return exampleDecision(profile, lessonId) !== 'removed'
}

/** True only while a mismatched example is still undecided — the UI's cue to show the notice + Keep/Remove buttons. */
export function needsDialectDecision(example: RealWorldExample | undefined, profile: UserProfile, lessonId: string): boolean {
  if (!example) return false
  return isExampleDialectMismatched(example, profile) && exampleDecision(profile, lessonId) === undefined
}
