import type { CheckItem } from '../content/lessons.ts'

function normalize(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // strip accents — a learner typing "esta" for "está" shouldn't be marked wrong
    .replace(/[¿?¡!.,]/g, '')
    .replace(/\s+/g, ' ')
}

/**
 * Multiple choice (options present): exact match against the normalized
 * answer. Free text (no options): a loose "contains" match, since a learner
 * typing a fuller sentence ("Tengo 25 años") should still pass a check whose
 * answer is just "Tengo" — this checks comprehension, not exact recall of a
 * single word.
 */
export function checkAnswerMatches(userInput: string, check: CheckItem): boolean {
  const normalizedInput = normalize(userInput)
  const normalizedAnswer = normalize(check.answer)
  if (normalizedAnswer.length === 0) return false
  if (check.options) return normalizedInput === normalizedAnswer
  return normalizedInput.includes(normalizedAnswer)
}
