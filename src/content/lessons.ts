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
    id: 'asking-questions',
    scope: 'shared',
    title: 'Asking questions',
    objective: 'Question words are what turn "I know some words" into an actual conversation — you need to ask, not just answer.',
    input: [
      'The core question words: qué (what), cómo (how), dónde (where), cuándo (when), por qué (why), quién/quiénes (who), cuánto/a (how much), cuántos/as (how many).',
      'They all carry a written accent when used as a question word — qué, not que; cómo, not como — a spelling detail that marks a real difference in meaning, not just style.',
      'Word order is more flexible than English: ¿Dónde vives? (Where do you live?) ¿Cómo se llama tu hermano? (What’s your brother’s name? — literally "how is your brother called").',
      'Yes/no questions often just wrap a normal sentence in question marks, sometimes moving the subject after the verb: ¿Tienes hermanos? (Do you have siblings?)',
    ],
    productionPrompt:
      'Write 4 questions you’d actually want to ask a family member or your tutor — one with cómo, one with dónde, one with cuándo, and one more of your choice.',
  },
  {
    id: 'common-irregular-verbs',
    scope: 'shared',
    title: 'Three verbs that break the pattern: ir, querer, poder',
    objective: "You'll use these constantly, and none of them follow the regular endings from the last lesson.",
    input: [
      'ir (to go): voy, vas, va, vamos, van.',
      'querer (to want): quiero, quieres, quiere, queremos, quieren.',
      'poder (to be able to / can): puedo, puedes, puede, podemos, pueden.',
      'Notice querer and poder change e→ie and o→ue in every form except nosotros — that pattern (a "stem change") shows up in a lot of common verbs, not just these two, so it’s worth recognizing now.',
    ],
    productionPrompt:
      'Write one sentence with ir, one with querer, and one with poder — about something you’re actually doing, wanting, or able to do this week.',
  },
  {
    id: 'gustar-and-friends',
    scope: 'shared',
    title: 'Gustar: why "I like" works backwards in Spanish',
    objective: "Get gustar's structure backwards and almost every opinion you give will come out wrong.",
    input: [
      'English: "I like tacos" — I is the subject. Spanish: "Me gustan los tacos" — literally "tacos are pleasing to me." The thing you like is the subject, not you.',
      'That’s why it’s me gusta for one thing but me gustan for more than one: Me gusta el café. Me gustan los tacos.',
      'The pronoun changes with who’s doing the liking, not what’s being liked: me gusta (I like), te gusta (you like), le gusta (he/she/you-formal like), nos gusta (we like), les gusta (they/you-all like).',
      'A handful of other common verbs work exactly the same way: encantar (to love), interesar (to interest), doler (to hurt) — me encanta, me interesa, me duele.',
    ],
    productionPrompt: 'Write 3 sentences about things you like, don’t like, or love, using gusta/gustan or encanta/encantan correctly.',
  },
  {
    id: 'talking-about-family',
    scope: 'shared',
    title: 'Talking about family',
    objective: 'Family vocabulary plus possessives (my/your/his/her) — probably the single most directly useful lesson for actually talking with relatives.',
    input: [
      'madre/mamá (mother), padre/papá (father), hermano/a (brother/sister), abuelo/a (grandfather/grandmother), tío/a (uncle/aunt), primo/a (cousin), hijo/a (son/daughter), esposo/a (husband/wife).',
      'Possessives agree with the thing owned, not the owner: mi hermano, mi hermana, mis hermanos — mi/mis don’t change for gender, only for number.',
      'tu (your, informal) vs. su (his/her/your-formal/their) — su is ambiguous on purpose; context, or de él / de ella, clears it up: la casa de ella.',
      'nuestro/a is the one possessive that changes with gender: nuestro abuelo, nuestra abuela.',
    ],
    productionPrompt:
      'Write a few sentences describing your own family — who they are and one fact about each — using the vocabulary and possessives above.',
  },
  {
    id: 'describing-people-ser-estar',
    scope: 'shared',
    title: 'Describing people: ser vs. estar, round two',
    objective: "Both ser and estar translate to \"is,\" but picking the wrong one changes what you're actually saying.",
    input: [
      'ser for lasting traits — what something IS: Es alto. Es inteligente. Es de Puerto Rico.',
      'estar for temporary states and moods — how something currently IS: Está cansado. Está feliz hoy. Está en la cocina (location always uses estar, even when it’s permanent).',
      'The same adjective can mean something different depending on which verb carries it: Es aburrido (he’s a boring person) vs. Está aburrido (he’s bored right now).',
      'Adjectives agree in gender and number with whoever/whatever they describe: alto, alta, altos, altas.',
    ],
    productionPrompt:
      'Describe someone you know with 2 ser sentences (lasting traits) and 2 estar sentences (how they are right now, or where they are).',
  },
  {
    id: 'preterite-basics',
    scope: 'shared',
    title: 'Past tense, part 1: the preterite',
    objective: 'The preterite is for something that happened and finished — one completed action in the past.',
    input: [
      'Regular -ar (hablar): hablé, hablaste, habló, hablamos, hablaron.',
      'Regular -er and -ir share the same endings. comer: comí, comiste, comió, comimos, comieron. vivir: viví, viviste, vivió, vivimos, vivieron.',
      'The yo and él/ella/usted forms carry a written accent (hablé, habló) — drop it and you’ve changed the tense or the person entirely.',
      'Use the preterite for something with a clear start and end: Ayer comí arroz con gandules. Fui al cine el sábado.',
    ],
    productionPrompt: 'Write 2-3 sentences about something you did yesterday or last week, using the preterite.',
  },
  {
    id: 'imperfect-basics',
    scope: 'shared',
    title: 'Past tense, part 2: the imperfect',
    objective:
      'The imperfect is for ongoing or habitual past actions — "what was happening" or "what used to happen" — not a single finished event. Mixing this up with the preterite is one of the most common gaps for returning/heritage learners specifically.',
    input: [
      'Regular -ar (hablar): hablaba, hablabas, hablaba, hablábamos, hablaban.',
      'Regular -er/-ir share endings. comer: comía, comías, comía, comíamos, comían. vivir: vivía, vivías, vivía, vivíamos, vivían.',
      'Use it for habits or repeated past actions: Cuando era niño, visitaba a mis abuelos todos los veranos (When I was a kid, I used to visit my grandparents every summer).',
      'Use it for background/ongoing states interrupted by something else: Yo dormía cuando sonó el teléfono (I was sleeping when the phone rang) — dormía is imperfect (ongoing), sonó is preterite (the interrupting event).',
    ],
    productionPrompt:
      'Write 2 sentences: one about something you used to do as a kid, and one about something that was happening when something else happened — using the imperfect.',
  },
  {
    id: 'making-plans-ir-a-infinitive',
    scope: 'shared',
    title: 'Talking about the future: ir a + infinitive',
    objective: "The easiest way to talk about the future in everyday conversation — Spanish speakers use this far more than the formal future tense.",
    input: [
      'ir + a + infinitive = "going to" do something: Voy a comer. Vas a estudiar. Va a llamar a su mamá.',
      'This is built entirely from the ir conjugation you already learned, plus a, plus any infinitive — no new conjugation to memorize.',
      'Combine it with time expressions: mañana (tomorrow), esta noche (tonight), el próximo fin de semana (next weekend), después (afterward).',
    ],
    productionPrompt:
      'Write 2-3 sentences about your plans for later today, this weekend, or next week, using ir a + infinitive.',
  },
  {
    id: 'reflexive-daily-routine',
    scope: 'shared',
    title: 'Your daily routine: reflexive verbs',
    objective: 'Describing your day needs reflexive verbs — ones where the action happens to yourself.',
    input: [
      'despertarse (to wake up), levantarse (to get up), bañarse (to bathe), vestirse (to get dressed), acostarse (to go to bed).',
      'The reflexive pronoun goes before the conjugated verb and matches the subject: me despierto (I wake up), te despiertas, se despierta, nos despertamos, se despiertan.',
      'despertarse and acostarse are also stem-changing (e→ie, o→ue), the same pattern from the ir/querer/poder lesson — the reflexive pronoun and the stem change both apply at once.',
    ],
    productionPrompt: 'Describe your morning routine in 3-4 sentences, using at least two reflexive verbs.',
  },
  {
    id: 'ordering-food-small-talk',
    scope: 'shared',
    title: 'Putting it together: ordering food & small talk',
    objective: 'A practical script for a real situation, pulling together verbs and vocabulary from every lesson so far.',
    input: [
      'Quisiera... (I would like...) is more polite than quiero for ordering: Quisiera un café, por favor.',
      '¿Me podría traer...? (Could you bring me...?) for asking a server for something.',
      'La cuenta, por favor (the check, please) to close out.',
      'Small talk openers: ¿Qué me recomienda? (What do you recommend?) ¿Está rico esto? (Is this good?) Está buenísimo (It’s really good).',
    ],
    productionPrompt:
      'Write a short exchange (4-6 lines) as if you’re ordering food somewhere — just your own lines, not the server’s.',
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
  {
    id: 'pr-pronunciation-patterns',
    scope: 'pr',
    title: 'Recognizing Puerto Rican pronunciation patterns',
    objective:
      'Matching what you read to what you actually hear from family — recognition first, not a pronunciation drill yet (that’s shadowing, still to come).',
    input: [
      'Intervocalic /d/ often drops in casual speech: hablado → hablao, cansado → cansao. You’ll see this spelled out phonetically sometimes in casual texts or song lyrics.',
      'Final /s/ is often weakened or dropped: ¿Cómo estás? can come out sounding closer to "¿Cómo etá?" in fast, casual speech.',
      'Syllable-final r is often pronounced like l: puerta can sound like "puelta," verde like "velde."',
      'Sourcing note, same as the greetings lesson: these patterns are drawn from general/learner references flagged in this project’s own CLAUDE.md as needing a closer academic check (e.g. against John Lipski’s work on Caribbean Spanish) before being treated as fully settled — but they’re widely enough reported to be a reasonable starting point for recognition.',
    ],
    productionPrompt:
      'Next time you hear a family member speak, try to notice one of these patterns in what they actually say, and write down what you noticed.',
  },
]

export function lessonsForDialect(dialect: DialectId): Lesson[] {
  return LESSONS.filter((lesson) => lesson.scope === 'shared' || lesson.scope === dialect)
}
