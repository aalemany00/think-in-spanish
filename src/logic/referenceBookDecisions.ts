import type { ReadingRecommendation } from '../content/reference.ts'
import type { UserProfile } from '../types.ts'

/** Same pattern as src/logic/dialectExamples.ts, applied to Reference's reading list instead of a lesson's real-world example — safe even against a profile from before `referenceBookDecisions` existed. */
export function referenceBookDecision(profile: UserProfile, bookId: string): 'kept' | 'removed' | undefined {
  return (profile.referenceBookDecisions ?? {})[bookId]
}

export function isBookDialectMismatched(book: ReadingRecommendation, profile: UserProfile): boolean {
  return book.dialect !== undefined && book.dialect !== profile.dialect
}

/** false once the learner has removed it — true otherwise, including before any decision. */
export function shouldShowBook(book: ReadingRecommendation, profile: UserProfile): boolean {
  return referenceBookDecision(profile, book.id) !== 'removed'
}

/** True only while a mismatched book is still undecided — the UI's cue to show the notice + Keep/Remove buttons. */
export function needsBookDialectDecision(book: ReadingRecommendation, profile: UserProfile): boolean {
  return isBookDialectMismatched(book, profile) && referenceBookDecision(profile, book.id) === undefined
}
