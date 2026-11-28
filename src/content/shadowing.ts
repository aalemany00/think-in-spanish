import type { DialectId } from '../logic/dialects.ts'

export interface ShadowingPhrase {
  id: string
  /** 'shared' = every dialect; otherwise only that dialect's "deep" tier gets it (see CLAUDE.md "Dialect coverage"). */
  scope: 'shared' | DialectId
  spanish: string
  english: string
  /** Optional context — why this phrase, or a grammar point it reuses from a lesson. */
  note?: string
}

export const SHADOWING_PHRASES: ShadowingPhrase[] = [
  {
    id: 'como-estas',
    scope: 'shared',
    spanish: '¿Cómo estás?',
    english: 'How are you?',
  },
  {
    id: 'buenos-dias-durmio',
    scope: 'shared',
    spanish: 'Buenos días, ¿cómo durmió?',
    english: 'Good morning, how did you sleep?',
    note: 'The formal "usted" form — useful with older relatives.',
  },
  {
    id: 'me-gustaria-comer',
    scope: 'shared',
    spanish: 'Me gustaría comer algo.',
    english: 'I would like to eat something.',
    note: 'Reuses the gustar lesson’s structure.',
  },
  {
    id: 'donde-vives-tu',
    scope: 'shared',
    spanish: '¿Dónde vives tú?',
    english: 'Where do you live?',
    note: 'Reuses the question-words lesson.',
  },
  {
    id: 'voy-a-llamar-familia',
    scope: 'shared',
    spanish: 'Voy a llamar a mi familia.',
    english: "I'm going to call my family.",
    note: 'Reuses ir a + infinitive from the future-tense lesson.',
  },
  {
    id: 'wepa-que-alegria',
    scope: 'pr',
    spanish: '¡Wepa, qué alegría verte!',
    english: "Wepa, what a joy to see you!",
  },
  {
    id: 'esperar-guagua',
    scope: 'pr',
    spanish: 'Vamos a esperar la guagua.',
    english: "Let's wait for the bus.",
  },
  {
    id: 'bota-zafacon',
    scope: 'pr',
    spanish: 'Bota eso en el zafacón.',
    english: 'Throw that in the trash can.',
  },
  {
    id: 'jugo-de-china',
    scope: 'pr',
    spanish: '¿Me traes un jugo de china?',
    english: 'Can you bring me an orange juice?',
  },
]

export function shadowingPhrasesForDialect(dialect: DialectId): ShadowingPhrase[] {
  return SHADOWING_PHRASES.filter((phrase) => phrase.scope === 'shared' || phrase.scope === dialect)
}
