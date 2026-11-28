import type { DialectId } from '../logic/dialects.ts'

export interface Lesson {
  id: string
  /** 'shared' = every dialect; otherwise only that dialect's "deep" tier gets it (see CLAUDE.md "Dialect coverage"). */
  scope: 'shared' | DialectId
  title: string
  objective: string
  /** Each string is one paragraph/bullet of teaching content, shown before the production step. */
  input: string[]
  /** The forced-output step — every lesson ends here, never on comprehension alone (CLAUDE.md "Output-first"). */
  productionPrompt: string
}

export const LESSONS: Lesson[] = [
  {
    id: 'ser-vs-tener',
    scope: 'shared',
    title: 'Talking about yourself: ser vs. tener',
    objective: "Stop translating “I am 20 years old” word for word — Spanish splits what English dumps into one verb.",
    input: [
      'English uses "to be" for almost everything: I am 20, I am from Puerto Rico, I am hungry. Spanish spreads that across different verbs — this is exactly the kind of gap that trips up returning/heritage learners whose instinct is to translate English sentence-by-sentence.',
      'Use tener (to have) for age: "Tengo 20 años." Not "Soy 20 años" — that literal translation is one of the single most common mistakes at this level.',
      'tener also covers hunger, thirst, and fear: tengo hambre (I’m hungry), tengo sed (I’m thirsty), tengo miedo (I’m scared).',
      'Use ser for identity, origin, and lasting characteristics: "Soy de Puerto Rico." "Soy alto." "Soy estudiante."',
    ],
    productionPrompt:
      'Write 3-4 sentences introducing yourself: your age (with tener), where you’re from (with ser), and one more fact about yourself. Imperfect grammar is fine — the point is producing it yourself, not copying the examples above.',
  },
  {
    id: 'present-tense-three-families',
    scope: 'shared',
    title: 'Present tense: the three verb families',
    objective: 'Every regular Spanish verb ends in -ar, -er, or -ir, and the pattern is the same across thousands of verbs.',
    input: [
      'Regular -ar (hablar, "to speak"): hablo, hablas, habla, hablamos, hablan.',
      'Regular -er (comer, "to eat"): como, comes, come, comemos, comen.',
      'Regular -ir (vivir, "to live"): vivo, vives, vive, vivimos, viven.',
      'This skips the vosotros form on purpose — it’s a Spain-only form your Puerto Rican (and most Latin American) family wouldn’t use; "ustedes" does that job here, and it already matches the ellos/ellas form shown above.',
    ],
    productionPrompt:
      'Pick one verb from each family — not necessarily the examples above — and write one sentence for each, about your own daily life.',
  },
  {
    id: 'pr-greetings-and-everyday-words',
    scope: 'pr',
    title: 'Puerto Rican greetings & everyday words',
    objective: 'The words you’ll actually hear from family — not just textbook Spanish.',
    input: [
      '¡Wepa! — an all-purpose expression of excitement or hype, used across Puerto Rico.',
      'Guagua — bus (autobús is understood everywhere, but guagua is what you’ll actually hear).',
      'Zafacón — trash can.',
      'Jugo de china — orange juice (china means "orange" specifically in Puerto Rican Spanish).',
      'Sourcing note: these are drawn from general/learner references, the same ones flagged in this project’s own CLAUDE.md as needing a closer academic check before being stated as settled fact — for anything you want to lean on heavily, your own family is the best source.',
    ],
    productionPrompt: 'Next time you talk to family, or in Tutor Chat, try using one of these words in a real sentence.',
  },
]

export function lessonsForDialect(dialect: DialectId): Lesson[] {
  return LESSONS.filter((lesson) => lesson.scope === 'shared' || lesson.scope === dialect)
}
