import { describe, expect, it } from 'vitest'
import { checkAnswerMatches } from './lessonChecks.ts'
import type { CheckItem } from '../content/lessons.ts'

describe('checkAnswerMatches', () => {
  const mcCheck: CheckItem = {
    prompt: 'Which is correct?',
    options: ['Soy de Puerto Rico', 'Tengo de Puerto Rico'],
    answer: 'Soy de Puerto Rico',
    explanation: '',
  }

  it('multiple choice: exact match passes', () => {
    expect(checkAnswerMatches('Soy de Puerto Rico', mcCheck)).toBe(true)
  })

  it('multiple choice: wrong option fails', () => {
    expect(checkAnswerMatches('Tengo de Puerto Rico', mcCheck)).toBe(false)
  })

  it('multiple choice is case/accent/punctuation-insensitive', () => {
    expect(checkAnswerMatches('soy de puerto rico', mcCheck)).toBe(true)
  })

  const freeTextCheck: CheckItem = {
    prompt: 'Fill in the blank: "___ hambre."',
    answer: 'Tengo',
    explanation: '',
  }

  it('free text: exact single-word answer passes', () => {
    expect(checkAnswerMatches('Tengo', freeTextCheck)).toBe(true)
  })

  it('free text: a fuller sentence containing the answer still passes', () => {
    expect(checkAnswerMatches('Tengo mucha hambre', freeTextCheck)).toBe(true)
  })

  it('free text: missing accent on the learner’s input still passes (accent-insensitive)', () => {
    const accented: CheckItem = { prompt: '', answer: 'está', explanation: '' }
    expect(checkAnswerMatches('esta', accented)).toBe(true)
  })

  it('free text: wrong answer fails', () => {
    expect(checkAnswerMatches('Soy', freeTextCheck)).toBe(false)
  })

  it('free text: empty input fails', () => {
    expect(checkAnswerMatches('', freeTextCheck)).toBe(false)
  })
})
