import type { DialectId } from '../logic/dialects.ts'

/**
 * A practice/comprehension check — answered before the production step, not
 * instead of it (see Lesson.productionPrompts below). `options` present =
 * multiple choice; absent = short free-text answer, matched loosely (see
 * `checkAnswerMatches` in src/logic/curriculum.ts).
 */
export interface CheckItem {
  prompt: string
  options?: string[]
  answer: string
  explanation: string
}

/**
 * A single real line (or short exchange) of attested speech illustrating the
 * lesson's grammar point — never invented, always cited. The first source:
 * the FSI "Spanish Headstart for Puerto Rico" audio course (public domain,
 * see src/content/audioCourse.ts) — which is Puerto Rican Spanish
 * specifically, not neutral. A shared lesson's learner may be studying a
 * different dialect, so `sourceDialect` lets the UI (src/ui/lesson.ts) warn
 * when it doesn't match the learner's own and let them keep or remove it —
 * see `UserProfile.dialectExampleDecisions`.
 */
export interface RealWorldExample {
  sourceDialect: DialectId
  /** Cited openly, same sourcing-honesty standard as this project's Culture/Reference content. */
  sourceNote: string
  es: string
  en: string
}

export interface Lesson {
  id: string
  /** 'shared' = every dialect; otherwise only that dialect's "deep" tier gets it (see CLAUDE.md "Dialect coverage"). */
  scope: 'shared' | DialectId
  title: string
  objective: string
  /** Each string is one paragraph/bullet of teaching content, shown before the checks. */
  input: string[]
  /** Optional: a real attested example backing the lesson's point — see RealWorldExample above. */
  realWorldExample?: RealWorldExample
  /**
   * Added 2026-12-03 after Adrian tried Lesson 1 live and found "read 4
   * bullets, write 3 sentences" too shallow for a years-long companion
   * (see LOG.md's "Lesson 1 isn't in depth" entry). A real check step
   * between teaching and production, not a cosmetic addition.
   */
  checks: CheckItem[]
  /**
   * Was a single `productionPrompt: string` — now 2+ smaller, varied
   * prompts instead of one generic "write N sentences," per the same
   * 2026-12-03 decision. Every lesson still ends on real, forced output
   * (CLAUDE.md "Output-first"), just not as a single flat ask.
   */
  productionPrompts: string[]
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
      'Two tener expressions worth knowing now because they come up constantly: tener que + infinitive ("to have to" — Tengo que trabajar), and tener ganas de + infinitive ("to feel like" — Tengo ganas de comer).',
      'Quick contrast: Soy nervioso (I’m a nervous person — a trait) vs. Tengo miedo (I’m scared right now — tener, not ser, even though both could loosely translate to "I’m afraid"). Which verb you reach for changes what you’re actually claiming about yourself.',
    ],
    realWorldExample: {
      sourceDialect: 'pr',
      sourceNote: 'From a real 1982 government Puerto Rican Spanish course, the FSI "Spanish Headstart for Puerto Rico" (public domain — Library → Audio course, Module 1, Unit 3).',
      es: 'Sí, tenemos dos hijos, un niño y una niña.',
      en: 'Yes, we have two children, a boy and a girl.',
    },
    checks: [
      {
        prompt: 'Fill in the blank: "___ 25 años."',
        answer: 'Tengo',
        explanation: 'Age always uses tener, never ser — this is the single most common literal-translation mistake at this level.',
      },
      {
        prompt: 'Which is correct for "I’m from Puerto Rico"?',
        options: ['Tengo de Puerto Rico', 'Soy de Puerto Rico'],
        answer: 'Soy de Puerto Rico',
        explanation: 'Origin uses ser — it’s a lasting fact about who you are, not something you "have."',
      },
      {
        prompt: 'Fill in the blank (hunger): "___ hambre."',
        answer: 'Tengo',
        explanation: 'Hunger, thirst, and fear all use tener in Spanish, even though English uses "to be" (I am hungry).',
      },
    ],
    productionPrompts: [
      'Write one sentence using tener for something you have or feel right now (your age, hunger, thirst, or fear).',
      'Write one sentence using ser for something lasting about you (where you’re from, a trait, or your identity).',
    ],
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
      'To say you don’t do something, "no" just goes right before the conjugated verb — no handful of extra words needed like English "don’t": No hablo francés. No como carne.',
      'A handful of common verbs are regular in every form except "yo" — worth knowing now so they don’t look like a new pattern later: tengo (tener), hago (hacer), salgo (salir), pongo (poner). Everything else about them conjugates like a normal -er/-ir verb.',
    ],
    checks: [
      {
        prompt: 'Conjugate hablar for "nosotros" (we speak):',
        answer: 'hablamos',
        explanation: '-ar verbs drop -ar and add -amos for nosotros: habl + amos = hablamos.',
      },
      {
        prompt: 'Which family does "vivir" belong to?',
        options: ['-ar', '-er', '-ir'],
        answer: '-ir',
        explanation: 'vivir ends in -ir, so it follows the vivo/vives/vive/vivimos/viven pattern.',
      },
      {
        prompt: 'How do you say "I don’t eat meat"?',
        answer: 'No como carne',
        explanation: '"No" goes directly before the conjugated verb — there’s no separate "do/don’t" word like in English.',
      },
    ],
    productionPrompts: [
      'Pick one -ar verb (not hablar) and write one sentence about your own daily life.',
      'Pick one -er or -ir verb (not comer or vivir) and write one sentence — then write a second sentence making it negative with "no."',
    ],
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
      'Don’t confuse "por qué" (why, two words, question) with "porque" (because, one word, answer): ¿Por qué estudias español? Porque quiero hablar con mi familia.',
      '¿cuál? vs. ¿qué? both can mean "which/what," but cuál picks from a known set (¿Cuál es tu color favorito?) while qué asks for a definition or open-ended info (¿Qué es esto?).',
    ],
    realWorldExample: {
      sourceDialect: 'pr',
      sourceNote: 'From the FSI "Spanish Headstart for Puerto Rico" audio course (public domain — Library → Audio course), Module 1, Unit 3 — the unit is literally titled this question.',
      es: '¿Dónde viven ustedes?',
      en: 'Where do you live?',
    },
    checks: [
      {
        prompt: 'Which question word asks about a place?',
        options: ['cuándo', 'dónde', 'por qué'],
        answer: 'dónde',
        explanation: 'dónde = where. cuándo = when, por qué = why.',
      },
      {
        prompt: 'Fix the spelling if needed: "Por que estudias español?" (asking a question)',
        answer: 'Por qué',
        explanation: 'As a question word, "why" is two words with an accent: por qué. "Porque" (one word, no accent) only means "because," in an answer.',
      },
      {
        prompt: 'Which is correct for "What is your favorite color?" (choosing from known options)',
        options: ['¿Qué es tu color favorito?', '¿Cuál es tu color favorito?'],
        answer: '¿Cuál es tu color favorito?',
        explanation: 'cuál fits better here because you’re picking from a set of colors, not asking for an open-ended definition.',
      },
    ],
    productionPrompts: [
      'Write 2 questions you’d actually want to ask a family member — one with cómo, one with dónde.',
      'Write one more question, your choice of word, that you’d want to ask your tutor in a real conversation.',
    ],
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
      'ir is the odd one out — its stem itself changes completely (not just a vowel shift), which is why it’s worth memorizing as its own thing rather than trying to spot a pattern.',
      'querer + infinitive asks for something softer than a demand; poder + infinitive asks permission or states ability: ¿Puedo entrar? (May I come in?) vs. Quiero entrar (I want to come in) — very different tone.',
    ],
    checks: [
      {
        prompt: 'Conjugate poder for "tú" (you can):',
        answer: 'puedes',
        explanation: 'poder is o→ue stem-changing except nosotros: puedo, puedes, puede, podemos, pueden.',
      },
      {
        prompt: 'Which form of nosotros does NOT stem-change?',
        options: ['vamos (ir)', 'queremos (querer)', 'podemos (poder)', 'all three'],
        answer: 'all three',
        explanation: 'nosotros is the one form that keeps the original vowel in stem-changing verbs: queremos, podemos — and ir’s own irregular pattern also uses vamos, not a changed stem.',
      },
      {
        prompt: 'Which is more polite for asking to come in?',
        options: ['Quiero entrar.', '¿Puedo entrar?'],
        answer: '¿Puedo entrar?',
        explanation: 'poder asks permission/ability; querer states a want, which can sound more like a demand.',
      },
    ],
    productionPrompts: [
      'Write one sentence with ir about somewhere you’re actually going this week.',
      'Write one sentence with querer and one with poder, about something real to you right now.',
    ],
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
      'When the thing liked is an action (an infinitive), it’s always singular gusta, no matter how many actions: Me gusta leer y escribir (not gustan) — infinitives don’t pluralize.',
      'To clarify or add emphasis to an ambiguous "le," add a {a + person}: A mi hermano le gusta el fútbol (My brother likes soccer) — le alone could mean him, her, or "you" formal.',
    ],
    realWorldExample: {
      sourceDialect: 'pr',
      sourceNote: 'From the FSI "Spanish Headstart for Puerto Rico" audio course (public domain — Library → Audio course), Module 1, Unit 2.',
      es: '¿Le gusta Puerto Rico? — Sí, me gusta, pero hace mucho calor.',
      en: 'Do you like Puerto Rico? — Yes, I like it, but it is very hot.',
    },
    checks: [
      {
        prompt: 'Fill in the blank: "Me ___ los perros." (I like dogs — plural)',
        answer: 'gustan',
        explanation: 'los perros is plural, so the verb agrees with it: gustan, not gusta — the dogs are "pleasing," not "I."',
      },
      {
        prompt: 'Which is correct for "I like to read and write"?',
        options: ['Me gustan leer y escribir.', 'Me gusta leer y escribir.'],
        answer: 'Me gusta leer y escribir.',
        explanation: 'Infinitives (actions) always take singular gusta, even when there are two of them.',
      },
      {
        prompt: 'Fill in the blank for "my brother" to avoid ambiguity: "___ le gusta el fútbol."',
        answer: 'A mi hermano',
        explanation: 'le on its own is ambiguous (him/her/you-formal) — adding "a + person" clarifies exactly who.',
      },
    ],
    productionPrompts: [
      'Write 2 sentences about things you like or don’t like, using gusta/gustan correctly.',
      'Write one sentence using encanta, interesa, or duele — whichever is actually true for you.',
    ],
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
      'Two more useful family words: sobrino/a (nephew/niece), suegro/a (father-in-law/mother-in-law) — and cuñado/a (brother/sister-in-law) if in-laws come up.',
      'To say "older" or "younger," Spanish doesn’t have single words the way English does — it uses mayor (older) and menor (younger): mi hermano mayor (my older brother), mi hermana menor (my younger sister).',
    ],
    checks: [
      {
        prompt: 'Fill in the blank (plural, no gender change): "___ hermanos son altos." (My brothers are tall)',
        answer: 'Mis',
        explanation: 'mi/mis only change for number, not gender — mis hermanos, mis hermanas, both use mis.',
      },
      {
        prompt: 'Which possessive changes for gender?',
        options: ['mi / mis', 'tu / tus', 'nuestro / nuestra'],
        answer: 'nuestro / nuestra',
        explanation: 'nuestro agrees with both gender and number: nuestro abuelo, nuestra abuela, nuestros abuelos.',
      },
      {
        prompt: 'How do you say "my younger sister"?',
        answer: 'mi hermana menor',
        explanation: 'Spanish uses mayor/menor (older/younger) rather than separate words the way English does.',
      },
    ],
    productionPrompts: [
      'Write 3 sentences describing your own family — who they are, using the vocabulary above.',
      'Write one more sentence using mayor or menor to describe an age relationship in your family.',
    ],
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
      'Another pair worth knowing: Es malo (he’s a bad/mean person) vs. Está malo (he’s sick, or the food has gone bad) — same adjective, genuinely different meaning depending on the verb.',
      'A useful memory hook: estar covers location, mood, and condition (think "how are you feeling/where are you right now"); ser covers identity, origin, and characteristics (think "what/who you fundamentally are").',
    ],
    realWorldExample: {
      sourceDialect: 'pr',
      sourceNote: 'From the FSI "Spanish Headstart for Puerto Rico" audio course (public domain — Library → Audio course), Module 4, Unit 2 — the unit\'s own conversation uses ser to describe the dish itself ("Es una sopa de vegetales... Es deliciosa"), while a drill exercise in that same unit asks about one particular bowl right now with estar — the exact distinction above, from the same real unit.',
      es: '¿Qué tal está la sopa? — Está muy buena.',
      en: "How is the soup? — It's very good (right now).",
    },
    checks: [
      {
        prompt: 'Which is correct for "She is happy today" (implying a temporary mood)?',
        options: ['Es feliz hoy.', 'Está feliz hoy.'],
        answer: 'Está feliz hoy.',
        explanation: 'A mood "today" is temporary, so it takes estar, even though "feliz" could sound like a permanent trait in other contexts.',
      },
      {
        prompt: 'Fill in the blank for location: "El libro ___ en la mesa."',
        answer: 'está',
        explanation: 'Location always uses estar, even for something that sits there permanently.',
      },
      {
        prompt: '"Está malo" (about food) means:',
        options: ['The food is mean-spirited', 'The food has gone bad'],
        answer: 'The food has gone bad',
        explanation: 'estar + malo = gone bad/spoiled (or sick, for a person) — a real condition, not a lasting trait like ser + malo (a mean person) would be.',
      },
    ],
    productionPrompts: [
      'Describe someone you know with 2 ser sentences (lasting traits, not moods).',
      'Describe that same person with 2 estar sentences (how they are right now, or where they are).',
    ],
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
      'Three very common irregular preterites worth knowing now, since you’ll reach for them constantly: ir/ser (both share the same preterite forms — fui, fuiste, fue, fuimos, fueron, with context telling them apart), hacer (hice, hiciste, hizo...), tener (tuve, tuviste, tuvo...).',
      'Time words that signal "use the preterite": ayer (yesterday), anoche (last night), la semana pasada (last week), de repente (suddenly).',
    ],
    checks: [
      {
        prompt: 'Conjugate hablar in the preterite for "yo" (be careful with the accent):',
        answer: 'hablé',
        explanation: 'The yo-form of regular -ar preterites ends in -é with a written accent — without it, "hable" would be a different form entirely.',
      },
      {
        prompt: 'Which time word signals the preterite, not the imperfect?',
        options: ['siempre (always)', 'ayer (yesterday)', 'todos los días (every day)'],
        answer: 'ayer (yesterday)',
        explanation: '"ayer" points at one specific, finished day — a classic preterite signal. The other two describe habitual/repeated actions (imperfect territory, next lesson).',
      },
      {
        prompt: 'What does "fui" mean, context depending?',
        answer: 'I went, or I was',
        explanation: 'ir and ser share identical preterite forms — fui, fuiste, fue... — context (what comes after) tells you which verb is meant.',
      },
    ],
    productionPrompts: [
      'Write 2 sentences about something you did yesterday or last week, using the preterite.',
      'Write one more sentence using fui, hice, or tuve specifically.',
    ],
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
      'Only three verbs are irregular in the imperfect — worth memorizing as a short, closed list: ser (era, eras, era, éramos, eran), ir (iba, ibas, iba, íbamos, iban), ver (veía, veías, veía, veíamos, veían).',
      'Time words that signal "use the imperfect": siempre (always), todos los días (every day), de niño/a (as a kid), mientras (while) — the opposite signals from last lesson’s ayer/anoche.',
    ],
    checks: [
      {
        prompt: 'Which time word signals the imperfect, not the preterite?',
        options: ['anoche (last night)', 'siempre (always)', 'de repente (suddenly)'],
        answer: 'siempre (always)',
        explanation: '"siempre" describes a repeated habit — classic imperfect territory. The other two point at one finished moment (preterite).',
      },
      {
        prompt: 'Conjugate ser in the imperfect for "yo" (I was/used to be):',
        answer: 'era',
        explanation: 'ser is one of only three irregular imperfect verbs: era, eras, era, éramos, eran.',
      },
      {
        prompt: 'In "Yo dormía cuando sonó el teléfono," which verb is the ongoing background action?',
        options: ['dormía', 'sonó'],
        answer: 'dormía',
        explanation: 'dormía (imperfect) sets the ongoing scene; sonó (preterite) is the one finished event that interrupted it.',
      },
    ],
    productionPrompts: [
      'Write one sentence about something you used to do as a kid, using the imperfect.',
      'Write one sentence describing something that was happening (imperfect) when something else happened (preterite) — like the dormía/sonó example.',
    ],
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
      'To make it negative, "no" goes before voy/vas/va, same rule as any other verb: No voy a trabajar mañana.',
      'A real formal future tense exists too (hablaré, comeré...) — it’s covered later in this journey (Level 1); for now, ir a + infinitive covers the vast majority of how people actually talk about the future day to day.',
    ],
    checks: [
      {
        prompt: 'Fill in the blank: "___ a estudiar esta noche." (I’m going to study tonight)',
        answer: 'Voy',
        explanation: 'ir a + infinitive: yo voy a + infinitive.',
      },
      {
        prompt: 'How do you say "She is not going to call" ?',
        answer: 'Ella no va a llamar',
        explanation: '"no" goes directly before "va," the same negation rule as any other conjugated verb.',
      },
      {
        prompt: 'What comes after "ir + a" in this structure?',
        options: ['a conjugated verb', 'an infinitive (unconjugated verb)'],
        answer: 'an infinitive (unconjugated verb)',
        explanation: 'Only ir itself gets conjugated (voy/vas/va...); whatever comes after "a" stays in its plain infinitive form.',
      },
    ],
    productionPrompts: [
      'Write 2 sentences about your real plans for later today or this week, using ir a + infinitive.',
      'Write one more sentence making one of those plans negative (something you’re NOT going to do).',
    ],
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
      'Two more everyday ones: lavarse (los dientes) (to brush [one’s teeth], literally "to wash oneself"), ducharse (to shower) — a regular -ar reflexive, no stem change.',
      'Reflexive pronouns attach to the end of an infinitive when there are two verbs together: Voy a despertarme temprano (I’m going to wake up early) — note despertarme, not me despertar.',
    ],
    checks: [
      {
        prompt: 'Fill in the blank: "Yo ___ a las siete." (I wake up at seven)',
        answer: 'me despierto',
        explanation: 'The reflexive pronoun "me" goes before the conjugated, stem-changed verb: me despierto.',
      },
      {
        prompt: 'Where does the reflexive pronoun go in "Voy a ___ temprano" (I’m going to get up early)?',
        options: ['Me voy a levantar temprano (pronoun before "voy")', 'Voy a levantarme temprano (pronoun attached to the infinitive)'],
        answer: 'Voy a levantarme temprano (pronoun attached to the infinitive)',
        explanation: 'Both orders are actually grammatical in real Spanish, but attaching it to the infinitive (levantarme) is the pattern this lesson teaches as the default.',
      },
      {
        prompt: 'Which verb is a REGULAR reflexive (no stem change)?',
        options: ['despertarse', 'acostarse', 'ducharse'],
        answer: 'ducharse',
        explanation: 'ducharse conjugates like any regular -ar verb (me ducho, te duchas...) — no vowel change, unlike despertarse/acostarse.',
      },
    ],
    productionPrompts: [
      'Describe your morning routine in 3 sentences, using at least two reflexive verbs.',
      'Write one more sentence using "voy a" + a reflexive verb about something you’re going to do later.',
    ],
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
      'Notice "está rico/está buenísimo" use estar — taste/quality of a specific dish right now is a temporary, in-the-moment judgment, the same logic from the ser/estar lesson.',
      'If something’s wrong with the order: Disculpe, esto no es lo que pedí (Excuse me, this isn’t what I ordered) — pedí is the preterite of pedir, a verb worth recognizing even before its full conjugation is covered later.',
    ],
    checks: [
      {
        prompt: 'Which is the more polite way to order?',
        options: ['Quiero un café.', 'Quisiera un café.'],
        answer: 'Quisiera un café.',
        explanation: 'Quisiera softens the request, closer to "I would like" than the more direct "I want."',
      },
      {
        prompt: 'Why does "Está rico" use estar, not ser?',
        options: ['Taste right now is a temporary judgment', 'It’s just a fixed expression with no real rule'],
        answer: 'Taste right now is a temporary judgment',
        explanation: 'Same ser/estar logic as before: how this specific dish tastes right now is a condition, not a lasting trait of the food in general.',
      },
      {
        prompt: 'How do you ask for the check?',
        answer: 'La cuenta, por favor',
        explanation: 'This is the standard, universally understood way to close out at a restaurant.',
      },
    ],
    productionPrompts: [
      'Write a short exchange (4-5 lines) as if you’re ordering food somewhere — just your own lines, not the server’s.',
      'Write one more line as if something came out wrong with your order, using the disculpe/no es lo que pedí pattern.',
    ],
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
      'A few more everyday ones: chavos (money — used far more often than dinero in casual PR speech), ¿Qué es la que hay? (a casual "what’s up?"), ¡Bendición! (a greeting asking an elder’s blessing, answered with ¡Dios te bendiga!).',
      'Sourcing note: these are drawn from general/learner references, the same ones flagged in this project’s own CLAUDE.md as needing a closer academic check before being stated as settled fact — for anything you want to lean on heavily, your own family is the best source.',
    ],
    checks: [
      {
        prompt: 'What does "guagua" mean in Puerto Rican Spanish?',
        answer: 'bus',
        explanation: 'Guagua is the everyday word you’ll actually hear, even though "autobús" is understood everywhere.',
      },
      {
        prompt: 'What does "china" mean specifically in Puerto Rican Spanish (as in "jugo de china")?',
        options: ['China (the country)', 'orange (the fruit)'],
        answer: 'orange (the fruit)',
        explanation: 'In Puerto Rican Spanish specifically, china means the orange fruit, not the country.',
      },
      {
        prompt: 'If an elder says "¡Bendición!" to you, how do you respond?',
        answer: '¡Dios te bendiga!',
        explanation: 'This greeting/response pair (asking for, then giving, a blessing) is a real everyday PR family custom, not just vocabulary.',
      },
    ],
    productionPrompts: [
      'Next time you talk to family, or in Tutor Chat, try using one of these words in a real sentence.',
      'Write down one of these words or phrases and what it would sound like in a sentence you might actually say.',
    ],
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
      'These three patterns often stack in real fast speech: "¿Cómo estás tú?" could come out sounding close to "¿Cómo etá tú?" with both the weakened final /s/ and nothing extra needed — the patterns don’t cancel each other out, they combine.',
      'Sourcing note, same as the greetings lesson: these patterns are drawn from general/learner references flagged in this project’s own CLAUDE.md as needing a closer academic check (e.g. against John Lipski’s work on Caribbean Spanish) before being treated as fully settled — but they’re widely enough reported to be a reasonable starting point for recognition.',
    ],
    checks: [
      {
        prompt: 'What would "cansado" likely sound like in casual Puerto Rican speech?',
        answer: 'cansao',
        explanation: 'Intervocalic /d/ (between two vowels) often drops in casual speech.',
      },
      {
        prompt: 'The "r" sounding like "l" affects which position in a word?',
        options: ['the start of a word', 'the end of a syllable'],
        answer: 'the end of a syllable',
        explanation: 'Syllable-final r (like in puer-ta or ver-de) is the position affected — not r at the start of a word.',
      },
      {
        prompt: 'Which written form matches "¿Cómo estás?" spoken fast and casually?',
        options: ['¿Cómo está?', '¿Cómo etá?'],
        answer: '¿Cómo etá?',
        explanation: 'Weakened/dropped final /s/ is the pattern here — the written form stays "estás," but the casual pronunciation can sound like "etá."',
      },
    ],
    productionPrompts: [
      'Next time you hear a family member speak, try to notice one of these patterns in what they actually say, and write down what you noticed.',
      'Pick one sentence you know how to say, and write out how you think it would actually sound using one of these patterns.',
    ],
  },

  // ---- Level 1: "Having real conversations" (src/content/roadmap.ts) ----
  // Drafted 2026-12-03 by 4 parallel agents (2 topics each), reviewed for
  // grammatical accuracy and merged by hand — see LOG.md's "build Level 1"
  // entry. Same depth bar as Level 0: real teaching content, 3 checks, 2
  // production prompts each.

  {
    id: 'preterite-vs-imperfect',
    scope: 'shared',
    title: 'Past tense, for real this time',
    objective: 'You already know both past tenses on their own — this lesson is about the actual decision: which one do you reach for, and why does picking wrong change what you’re really saying.',
    input: [
      'The core rule, stated plainly: preterite answers "what happened" — a bounded event with a start and an end. Imperfect answers "what was going on" — an ongoing state, a habit, or the scene something else interrupted.',
      'Worked pair 1 — habit vs. one-time event, same verb: "Cuando vivía en Puerto Rico, visitaba a mi abuela todos los domingos" (I used to visit her every Sunday — a repeated habit, imperfect) vs. "El domingo pasado, visité a mi abuela" (Last Sunday, I visited her — one specific, finished visit, preterite).',
      'Worked pair 2 — the interrupted-action shape: "Comía cuando mi hermano llamó" (I was eating when my brother called — comía sets the ongoing scene, llamó is the one event that broke into it). Change comía to comí and the meaning shifts to two things that happened back-to-back ("I ate, then he called"), not an interruption.',
      'A handful of verbs genuinely change meaning depending on which past tense they take — this trips up a lot of learners because English doesn’t make the same split: sabía (I knew, an ongoing state) vs. supe (I found out / learned, a specific moment); conocía (I knew/was acquainted with someone) vs. conocí (I met someone for the first time); quería (I wanted, ongoing) vs. quise (I tried/decided to) and no quería (I didn’t want to) vs. no quise (I refused).',
      'A quick decision checklist: can you put a specific time-stamp or clear ending on it (ayer, el sábado, de repente, una vez)? Lean preterite. Are you painting the background, describing a repeated pattern, or giving someone’s age/feelings/the weather at the time? Lean imperfect.',
      'Real stories almost always blend both: imperfect sets the scene (Era de noche. Llovía. Yo estaba cansado.), and preterite moves the plot forward (Salí de la casa. Vi a mi amigo. Hablamos por una hora.) — neither tense alone tells the whole story.',
      'This isn’t a new conjugation lesson — if hablé/hablaba or any of the irregular forms feel shaky, that’s worth a quick look back at Level 0’s preterite and imperfect lessons before pushing further here; this lesson assumes those forms, it doesn’t re-teach them.',
    ],
    checks: [
      {
        prompt: 'Which is correct: "Cuando era niño, ___ en Nueva York." (As a kid, I lived in New York — an ongoing situation, not a one-time move)',
        options: ['vivía', 'viví'],
        answer: 'vivía',
        explanation: 'Living somewhere as a kid, with no stated beginning or end, is an ongoing state — imperfect, not a bounded event.',
      },
      {
        prompt: 'Fill in the blank: "Ayer ___ a mi vecino nuevo." (Yesterday I met my new neighbor — a first-time, one-moment event)',
        answer: 'conocí',
        explanation: 'conocí (preterite of conocer) means "met for the first time" — a specific moment, not conocía ("knew/was acquainted with"), which describes an ongoing state.',
      },
      {
        prompt: 'Which sentence means "I was sleeping when the phone rang"?',
        options: ['Dormía cuando sonó el teléfono.', 'Dormí cuando sonó el teléfono.'],
        answer: 'Dormía cuando sonó el teléfono.',
        explanation: 'dormía (imperfect) sets the ongoing background action; sonó (preterite) is the one completed event that interrupted it — switching dormía to dormí changes it to two sequential finished actions instead.',
      },
    ],
    productionPrompts: [
      'Write one sentence with sabía and a different one with supe, showing the different meaning (an ongoing state of knowing, vs. the specific moment of finding something out).',
      'Tell a short, real 2-3 sentence story from your own life that blends both tenses — imperfect to set the scene (what was going on), preterite for the one thing that actually happened.',
    ],
  },
  {
    id: 'object-pronouns',
    scope: 'shared',
    title: 'Replacing nouns with pronouns',
    objective: 'Repeating the same noun every single time you refer to it is what makes Spanish sound like a textbook instead of a real conversation — pronouns are the fix.',
    input: [
      'Direct object pronouns replace the thing or person directly receiving the action: lo (him/it, masc.), la (her/it, fem.), los (them, masc./mixed), las (them, fem.). "¿Tienes el libro? Sí, lo tengo." (Do you have the book? Yes, I have it.)',
      'Indirect object pronouns mark who the action is done to or for: me, te, le, nos, les. "Le escribo una carta a mi abuela." (I write a letter to my grandmother.)',
      'le/les are ambiguous on their own (le could mean to him, to her, or to you-formal) — Spanish often states both the pronoun and the actual person, even though it looks redundant: "Le doy el regalo a Juan" (I give the gift to Juan) — le is still grammatically required, not optional, even with "a Juan" right there.',
      'When an indirect and direct object pronoun appear together, indirect comes first: "Te lo doy" (I give it to you). And whenever le/les would land directly before lo/la/los/las, it changes to se instead — a required substitution, not a style choice: "Se lo doy a ella," never "Le lo doy a ella."',
      'Placement has real flexibility: a pronoun goes directly before a conjugated verb (Lo veo), or attaches to the end of an infinitive (Voy a verlo) or a gerund (Estoy viéndolo — note the added accent, to keep the stress where it was before anything attached). It attaches to an affirmative command (Dime eso → Dímelo) but can never attach to a negative one (No me lo digas, never "No digasmelo").',
      'The pronoun always agrees with the noun it’s replacing, not with the speaker or anything else in the sentence: "¿Tienes las llaves? Sí, las tengo." (las llaves is feminine plural, so the pronoun is las.)',
      'The real payoff: without these, you’d have to keep repeating "el libro," "mi abuela," "las llaves" every time they come up — pronouns are what actually lets a conversation move at a normal pace instead of sounding like a list being read aloud.',
    ],
    realWorldExample: {
      sourceDialect: 'pr',
      sourceNote: 'From the FSI "Spanish Headstart for Puerto Rico" audio course (public domain — Library → Audio course), Module 1, Unit 1 — "le" is the formal indirect object pronoun (to the listener, usted), stated right alongside "a mi esposa" the same way the ambiguous-le pattern above gets clarified.',
      es: 'Señor Aponte, le presento a mi esposa Lisa.',
      en: 'Mr. Aponte, may I introduce my wife Lisa to you?',
    },
    checks: [
      {
        prompt: 'Rewrite replacing "las llaves" with a pronoun: "Busco las llaves." →',
        answer: 'Las busco',
        explanation: 'las llaves is feminine plural, so it’s replaced with "las," placed directly before the conjugated verb.',
      },
      {
        prompt: 'Which is correct for "I give it to her" (a gift, to her)?',
        options: ['Le lo doy.', 'Se lo doy.'],
        answer: 'Se lo doy.',
        explanation: 'Whenever le/les would be immediately followed by lo/la/los/las, le/les changes to se — this is a required substitution, not a stylistic option.',
      },
      {
        prompt: 'Where can the pronoun go in "I’m going to tell you" (using decir + te)?',
        options: ['Before the conjugated verb: Te voy a decir.', 'Attached to the infinitive: Voy a decirte.', 'Both are correct.'],
        answer: 'Both are correct.',
        explanation: 'With an infinitive, the pronoun can go either before the conjugated verb or attached to the end of the infinitive — the same flexibility reflexive verbs showed back in Level 0.',
      },
    ],
    productionPrompts: [
      'Rewrite this to replace the repeated noun with a direct object pronoun: "Compré las entradas. Tengo las entradas en mi bolsillo."',
      'Write one original sentence using an indirect and direct object pronoun together (like te lo, me lo, or se lo) about something real — something you actually gave, told, or showed someone.',
    ],
  },
  {
    id: 'commands',
    scope: 'shared',
    title: 'Telling someone what to do: commands',
    objective: 'Giving instructions — tú, usted, and ustedes each have their own command form, and tú even changes shape between "do it" and "don’t do it."',
    input: [
      'Commands (el imperativo) have three forms you need here: tú (informal "you"), usted (formal "you"), and ustedes (you-all — covering both formal and informal plural, since this project skips vosotros for the same reason it always has: your dialect doesn’t use it).',
      'Regular tú affirmative commands use the same form as the él/ella present tense: habla (from hablar — speak!), come (from comer — eat!), escribe (from escribir — write!). No new conjugation to learn here.',
      'But 8 common verbs have irregular tú affirmative commands, worth memorizing as a short list: di (decir), haz (hacer), ve (ir), pon (poner), sal (salir), sé (ser), ten (tener), ven (venir).',
      'tú negative commands use a completely different form from tú affirmative ones — take the yo-form of the present tense, drop the -o, then add the "opposite" ending (-ar verbs get -es, -er/-ir verbs get -as): hablar → hablo → no hables; comer → como → no comas; tener → tengo → no tengas. Even ir and ser, which have no "yo" form to start from in the usual way, follow their own version of this: no vayas, no seas.',
      'usted and ustedes commands — unlike tú — use the SAME form whether affirmative or negative, and it’s built the same way as tú’s negative form, just with a different ending: hable/hablen (usted/ustedes, hablar), coma/coman (comer), no hable/no hablen, no coma/no coman.',
      'Pronoun placement flips between affirmative and negative: on an affirmative command, pronouns attach to the end (sometimes adding a written accent to keep the original stress) — Dímelo (tell it to me), Siéntate (sit down), Levántense (get up, ustedes). On a negative command, the pronoun goes back in front, unattached: No me lo digas, No te sientes, No se levanten.',
      '"Let’s" (the nosotros command) is worth knowing too, since it’s common in everyday speech: Vamos (let’s go) is the one irregular exception used for affirmative "let’s," while the regular pattern (hablemos, comamos) covers "let’s" for other verbs and for negative "let’s not" with ir too (no vayamos).',
    ],
    realWorldExample: {
      sourceDialect: 'pr',
      sourceNote: 'From the FSI "Spanish Headstart for Puerto Rico" audio course (public domain — Library → Audio course), Module 4, Unit 1 — a real formal usted command, with the pronoun attached to the end exactly as taught above.',
      es: 'Tráigame un cuba libre.',
      en: 'Bring me a cuba libre.',
    },
    checks: [
      {
        prompt: 'What’s the tú affirmative command for "hablar" (talk to a friend)?',
        options: ['habla', 'hables', 'hablas'],
        answer: 'habla',
        explanation: 'Regular tú affirmative commands use the same form as the él/ella present tense: habla, come, escribe.',
      },
      {
        prompt: 'What is the irregular tú affirmative command for "decir" (to tell)?',
        answer: 'di',
        explanation: 'decir is one of 8 irregular tú affirmative commands to memorize: di, haz, ve, pon, sal, sé, ten, ven.',
      },
      {
        prompt: 'Where does the pronoun go in "Don’t tell it to me" (a negative command)?',
        options: ['Attached to the end: Dímelo', 'Before the verb, unattached: No me lo digas'],
        answer: 'Before the verb, unattached: No me lo digas',
        explanation: 'Negative commands keep the pronoun in front of the verb — only affirmative commands attach it to the end.',
      },
    ],
    productionPrompts: [
      'Rewrite this as a tú command: "Vas a la tienda" → tell a friend to go to the store (remember, ir is irregular here).',
      'Write one negative usted command telling someone not to do something, and one affirmative ustedes command telling a group to do something.',
    ],
  },
  {
    id: 'comparatives-superlatives',
    scope: 'shared',
    title: 'Comparing things',
    objective: 'More than, less than, as much as, and the best/worst of all — comparatives and superlatives, including the handful of words that break the pattern.',
    input: [
      'For "more/less ... than," use más/menos + adjective + que: Mi hermano es más alto que yo. Ella es menos tímida que su hermana.',
      'For "as ... as" (equal comparison), use tan + adjective + como: Mi casa es tan grande como la tuya.',
      'Comparing amounts of a noun (not a quality) uses a different word: más/menos + noun + que works the same way, but equal amounts use tanto — and tanto has to agree in gender and number with the noun it’s describing: Tengo tantos libros como tú (masculine plural), Tengo tanta paciencia como él (feminine singular).',
      'Four everyday adjectives don’t use más + adjective at all — they have their own irregular comparative word: bueno → mejor (better), malo → peor (worse), viejo → mayor (older, for people), joven → menor (younger). mejor/peor don’t change for gender, only number: mejores, peores.',
      'The superlative ("the most/least ___") adds the article in front: el/la/los/las + más/menos + adjective + de — and the group being compared uses de, not "en" the way English "in" might tempt you to translate: Es el más alto de la clase (He’s the tallest in the class).',
      'The same four irregular words carry over into the superlative, just with an article added: el mejor, la peor, los mayores — Es el mejor estudiante de la escuela.',
      'A different, unrelated pattern worth knowing alongside these: adding -ísimo/a to an adjective makes it "extremely ___" with nothing being compared at all: Es buenísimo (It’s really/extremely good) — this isn’t a comparison, just intensity.',
    ],
    checks: [
      {
        prompt: 'Fill in the blank: "Ella es ___ alta que su hermana." (She is taller than her sister)',
        answer: 'más',
        explanation: 'más + adjective + que = more ... than.',
      },
      {
        prompt: 'Which pattern means "as ... as" (an equal comparison)?',
        options: ['más...que', 'tan...como', 'menos...que'],
        answer: 'tan...como',
        explanation: 'tan + adjective + como expresses equality — neither side is "more" than the other.',
      },
      {
        prompt: 'What’s the comparative form of "bueno" (good)?',
        options: ['más bueno', 'mejor'],
        answer: 'mejor',
        explanation: 'bueno has its own irregular comparative, mejor, instead of using más + bueno.',
      },
    ],
    productionPrompts: [
      'Compare two people or things you know, using más...que or menos...que.',
      'Write one sentence using tan...como (an equal comparison), and one using mejor or peor.',
    ],
  },
  {
    id: 'future-and-conditional',
    scope: 'shared',
    title: 'What will happen, what would happen',
    objective: 'ir + a + infinitive covers most everyday "going to" talk — the real future and the conditional cover predictions, promises, wondering aloud, and "would."',
    input: [
      'You already know ir + a + infinitive for everyday plans (Voy a llamar mañana). The real future tense exists too, and native speakers reach for it specifically for predictions, promises, and wondering aloud — not for ordinary plans, which still mostly use ir + a.',
      'Formation is unusual among Spanish tenses: the endings attach directly to the infinitive itself, and the same endings work across all three verb families. hablar → hablaré, hablarás, hablará, hablaremos, hablarán. comer → comeré, comerás, comerá, comeremos, comerán. vivir → viviré, vivirás, vivirá, viviremos, vivirán.',
      'About a dozen common verbs keep the regular future endings but change the stem they attach to: tendré (tener), pondré (poner), saldré (salir), vendré (venir), diré (decir), haré (hacer), podré (poder), querré (querer), sabré (saber). Memorize the stem, not a whole new ending set.',
      'A use that surprises most learners: the future tense can describe present-moment conjecture or probability, not future time at all. ¿Qué hora será? (I wonder what time it is / What time could it be?) Estará en casa (He’s probably home right now).',
      'The future also carries real weight for promises, in a way ir + a doesn’t: Te prometo que te llamaré (I promise I’ll call you) sounds more committed than Voy a llamarte, which just states a plan.',
      'The conditional shares the exact same stems as the future — including the same irregulars — just with different endings: hablaría, hablarías, hablaría, hablaríamos, hablarían; and tendría, pondría, diría, haría, following the same irregular stems above.',
      'Use the conditional for "would" (Yo iría, pero no puedo — I would go, but I can’t), for softening a request politely (¿Podrías ayudarme? — Could you help me?), and for hypotheticals you’ll build on further once conditions ("if…") are covered later in this journey.',
    ],
    checks: [
      {
        prompt: 'Fill in the blank: "Mañana ___ con mi abuela." (I will talk with my grandmother)',
        answer: 'hablaré',
        explanation: 'Regular -ar future: the ending -é attaches directly to the infinitive hablar.',
      },
      {
        prompt: 'Which is correct for "I will do it"?',
        options: ['Yo haré eso.', 'Yo haceré eso.'],
        answer: 'Yo haré eso.',
        explanation: 'hacer has an irregular future stem (har-), not the regular infinitive-based "haceré."',
      },
      {
        prompt: '"¿Qué hora será?" most naturally means:',
        options: ['What time will it be, far in the future?', 'I wonder what time it is right now?'],
        answer: 'I wonder what time it is right now?',
        explanation: 'The future tense can express present-moment conjecture or probability, not just literal future time — a real, common use that surprises most learners.',
      },
    ],
    productionPrompts: [
      'Rewrite this sentence using the real future tense instead of ir + a: "Voy a llamar a mi mamá mañana." Then write one more sentence making a real promise to someone, using the future tense.',
      'Write one sentence using the conditional to say what you would do if you had more free time.',
    ],
  },
  {
    id: 'por-vs-para',
    scope: 'shared',
    title: 'Por vs. para',
    objective: 'Both often translate to "for" in English, but carry genuinely different meanings in Spanish — picking the wrong one is one of the most common intermediate mistakes.',
    input: [
      'para points forward: destination (Salgo para Nueva York — heading toward), purpose (Estudio para aprender — in order to), a deadline (Para el lunes — by Monday), or a recipient (Esto es para ti — this is for you).',
      'por points through, around, or behind something: duration (Viví allí por dos años), exchange (Pagué veinte dólares por el libro), reason or motivation (Lo hice por amor — because of/out of love), or movement through space (Caminé por el parque — through/along the park).',
      'A memory hook that holds up surprisingly well: para points forward toward a goal, destination, deadline, or recipient; por points through duration, cause, exchange, or physical space.',
      'The same sentence shape can mean genuinely different things depending on which one you pick: Trabajo para mi tío (I work for my uncle — he’s my employer, a purpose/recipient relationship) vs. Trabajo por mi tío (I’m covering for my uncle — working in his place, on his behalf).',
      'Same idea with a gift vs. a motivation: Hice esto para ella (I did this for her — it’s a gift, she’s the recipient) vs. Hice esto por ella (I did this because of her / for her sake — she’s the reason, not necessarily the recipient).',
      'Fixed expressions with por worth memorizing as exceptions rather than reasoning out: por favor (please), por ejemplo (for example), por fin (finally), por supuesto (of course), por eso (that’s why).',
      'Fixed expressions with para worth the same treatment: para siempre (forever), para nada (not at all, or "for nothing").',
    ],
    checks: [
      {
        prompt: 'Fill in the blank: "Este regalo es ___ ti." (This gift is for you)',
        answer: 'para',
        explanation: 'A recipient — who something is intended for — uses para.',
      },
      {
        prompt: 'Which means "I did it because of love"?',
        options: ['Lo hice para amor.', 'Lo hice por amor.'],
        answer: 'Lo hice por amor.',
        explanation: 'Reason or motivation behind an action uses por, not para.',
      },
      {
        prompt: 'Fill in the blank: "Caminamos ___ el parque." (We walked through the park)',
        answer: 'por',
        explanation: 'Moving through or along a physical space uses por.',
      },
    ],
    productionPrompts: [
      'Write one sentence using para for a deadline or destination, and one sentence using por for a duration or exchange.',
      'Write the same short sentence shape twice — "Lo hice ___ ti" — once with por and once with para. Then, in one more sentence, say how the meaning changes between the two.',
    ],
  },
  {
    id: 'relative-pronouns',
    scope: 'shared',
    title: 'Connecting ideas: que, quien, lo que',
    objective: 'Stop restarting every sentence from scratch — relative pronouns let you link ideas the way you already do in English with "that," "who," and "what."',
    input: [
      'que is the all-purpose relative pronoun — it works for people AND things, which makes it the one to reach for by default: El libro que leí es bueno (The book that I read is good). La mujer que conocí es mi tía (The woman that I met is my aunt).',
      'English sometimes drops "that"/"who" entirely ("The book I read"), but Spanish never drops que — it’s always there: not "El libro leí," always "El libro que leí."',
      'quien/quienes is people-only, and in everyday speech it mostly shows up right after a preposition or a comma — not as a general substitute for que: La persona con quien hablé (The person with whom I spoke). Mi hermano, quien vive en Chicago, me llamó (My brother, who lives in Chicago, called me).',
      'A common mistake: using quien where que would actually sound more natural. "El hombre quien vive aquí" is understandable but stiff — "El hombre que vive aquí" is how it’s actually said day to day. Save quien for after a preposition or a comma-set-off clause.',
      'lo que doesn’t point at a specific noun at all — it refers to an idea, a situation, or "the thing that," the same role "what" plays in English sentences like "I don’t understand what you said": No entiendo lo que dices. Lo que más me gusta es la comida (What I like most is the food).',
      'Quick decision rule: a specific noun (person or thing) → que. A specific person, right after a comma or preposition → quien/quienes. No specific noun at all, just an idea → lo que.',
      'Stacking it together: Lo que dijiste sobre la persona con quien trabajas me sorprendió (What you said about the person you work with surprised me) — all three patterns can combine in one real sentence.',
    ],
    checks: [
      {
        prompt: 'Fill in the blank: "La película ___ vimos anoche fue excelente." (The movie that we watched last night was excellent)',
        answer: 'que',
        explanation: 'A specific thing (la película) with no preposition or comma before the pronoun — que is the default choice, people or things.',
      },
      {
        prompt: 'Which is more natural for "My cousin, who lives in Mexico, is visiting"?',
        options: ['Mi prima, que vive en México, nos visita.', 'Mi prima, quien vive en México, nos visita.'],
        answer: 'Mi prima, quien vive en México, nos visita.',
        explanation: 'A comma-set-off clause about a specific person is exactly where quien fits naturally — both are technically understood, but quien is the more typical choice here.',
      },
      {
        prompt: 'Which pronoun refers to an idea or situation rather than a specific noun — like "what" in "I don’t know what happened"?',
        options: ['que', 'quien', 'lo que'],
        answer: 'lo que',
        explanation: 'lo que doesn’t point at a noun at all — it stands in for an abstract idea or situation, exactly the role "what" plays here.',
      },
    ],
    productionPrompts: [
      'Rewrite these two short sentences as one, connecting them with "que": "Tengo un amigo. Mi amigo vive en Puerto Rico." (e.g. "Tengo un amigo que vive en Puerto Rico.")',
      'Write one original sentence using "lo que" to talk about something you like, want, or don’t understand.',
    ],
  },
  {
    id: 'negation-patterns',
    scope: 'shared',
    title: 'Saying no the Spanish way',
    objective: 'Spanish actually wants you to stack negatives together — fighting that instinct is what makes a learner sound stiff.',
    input: [
      'The core negative words: nada (nothing), nadie (nobody), nunca/jamás (never — jamás is a bit stronger/more emphatic), tampoco (neither/not either), ninguno/a (none/not any).',
      'The rule that trips up English speakers: Spanish uses double (or triple) negatives where English can’t. "No tengo nada" is correct and means "I don’t have anything" — NOT the "I don’t have nothing" double-negative-cancels-out logic English speakers instinctively expect.',
      'Word order has two real options: "no" + conjugated verb + the negative word after it (No tengo nada. No conozco a nadie. No voy nunca), OR the negative word alone, before the verb, with no "no" needed at all (Nada tengo. Nadie lo sabe. Nunca voy). The second pattern is less common in casual speech but completely correct — you’ll see it, especially with nunca.',
      'ninguno/a shortens to ningún right before a masculine singular noun, the same pattern bueno → buen and malo → mal follow: No tengo ningún problema (not ninguno problema). No hay ninguna razón.',
      'tampoco is the negative echo of también (also) — use it to agree with a negative statement: —No me gusta el café. —A mí tampoco. (—I don’t like coffee. —Me neither.)',
      'ni...ni links two things you’re negating together, working like "neither...nor": No quiero ni el rojo ni el azul (I want neither the red one nor the blue one / I don’t want the red one or the blue one).',
      'These stack freely in real speech — it’s common, not an error, to use several negative words in one sentence: Nunca le dice nada a nadie (He never tells anybody anything) — three negative words, one grammatical sentence.',
    ],
    checks: [
      {
        prompt: 'Which correctly says "I don’t know anybody here"?',
        options: ['No conozco nadie aquí.', 'No conozco a nadie aquí.'],
        answer: 'No conozco a nadie aquí.',
        explanation: 'nadie refers to a person as a direct object, so it needs the personal "a" (conozco a nadie) — a detail separate from the negation pattern itself, but one that trips learners up at the same time.',
      },
      {
        prompt: '"—No me gusta el café. —A mí ___." (—I don’t like coffee. —Me neither.)',
        answer: 'tampoco',
        explanation: 'tampoco is how you agree with a negative statement — the negative counterpart to también.',
      },
      {
        prompt: 'Which is grammatically correct in Spanish (unlike in English)?',
        options: ['Nunca le dice nada a nadie. (stacking three negative words)', 'Only one negative word is ever allowed per sentence'],
        answer: 'Nunca le dice nada a nadie. (stacking three negative words)',
        explanation: 'Spanish freely stacks negative words in one sentence — this is normal, correct grammar, the opposite of the English "double negatives cancel out" instinct.',
      },
    ],
    productionPrompts: [
      'Write 2 sentences using "no + verb + nada" and "no + verb + nadie" about something true for you.',
      'Write a short two-line exchange like the tampoco example — one negative statement, and a response agreeing with "a mí tampoco."',
    ],
  },

  // ---- Level 2: "Saying what you mean, not just what happened" (the subjunctive arc) ----
  // Drafted 2026-12-03 by 3 parallel agents (grouped by real dependency,
  // not an even split — formation+triggers together, clauses alone,
  // imperfect-subjunctive+si-clauses together), reviewed for grammatical
  // accuracy and merged by hand. One claim softened before merging: a
  // cited "D-I-S-H-E-S" mnemonic for the six irregular subjunctive verbs
  // didn't actually hold up letter-by-letter, so it's stated as a plain
  // list instead of an unverified mnemonic.

  {
    id: 'subjunctive-formation',
    scope: 'shared',
    title: 'A different way of talking',
    objective: 'Everything so far has stated facts — this is the first tense that marks something as a wish, a doubt, or a reaction instead. The good news: you already know how to build it.',
    input: [
      'Every tense covered so far — present, preterite, imperfect, future, conditional, commands — belongs to what’s called the indicative: it states things as fact, whether they’re true, false, past, or future. The subjunctive is a different mode entirely: it marks that what follows isn’t being stated as settled fact, just a wish, a doubt, an emotional reaction, or something uncertain.',
      'Here’s the shortcut: you’ve already built this. Level 1’s commands lesson taught that tú negative commands and usted/ustedes commands come from the yo-form of the present indicative, drop the -o, then add the "opposite" vowel ending. That wasn’t a separate rule just for commands — it IS the present subjunctive. usted/ustedes commands are literally the present subjunctive doing double duty as an instruction.',
      'The full pattern, every person, not just tú/usted/ustedes: hablar → hablo → habl- → hable, hables, hable, hablemos, hablen. comer → como → com- → coma, comas, coma, comamos, coman. vivir → vivo → viv- → viva, vivas, viva, vivamos, vivan.',
      'Stem-changing -ar/-er verbs (e→ie, o→ue) carry their stem change into the subjunctive the same way they do in the present indicative — including "reverting" to the plain stem for nosotros: querer → quiera, quieras, quiera, queramos, quieran. poder → pueda, puedas, pueda, podamos, puedan.',
      '-ir stem-changing verbs work slightly differently: instead of reverting for nosotros, they pick up a secondary stem change (e→i, or o→u): pedir → pida, pidas, pida, pidamos, pidan. dormir → duerma, duermas, duerma, durmamos, duerman.',
      'Six verbs are genuinely irregular in the present subjunctive, worth memorizing as their own short list: dé (dar), esté (estar — note the accent), haya (haber — this is the "have" that builds compound tenses later in this journey, not tener), vaya (ir), sepa (saber), sea (ser).',
      'None of these forms stand alone in a normal sentence — the subjunctive almost always follows "que," triggered by something in the clause before it: Espero que vengas, never just "Vengas" by itself. What actually triggers it is the next lesson’s whole subject.',
    ],
    checks: [
      {
        prompt: 'The tú negative command and the usted/ustedes command forms from Level 1 are actually which tense, reused?',
        answer: 'subjunctive',
        explanation: 'Present subjunctive forms are what commands for tú-negative, usted, and ustedes are built from — not a coincidence, the same underlying conjugation.',
      },
      {
        prompt: 'Conjugate "comer" for "nosotros" in the present subjunctive:',
        options: ['comamos', 'comemos'],
        answer: 'comamos',
        explanation: 'Drop the -o from "como," add the opposite -er/-ir ending for nosotros: comamos (not comemos, which is the present indicative).',
      },
      {
        prompt: 'What is the present subjunctive form of "ir" for "yo"?',
        answer: 'vaya',
        explanation: 'ir is one of the six genuinely irregular present subjunctive verbs: vaya, vayas, vaya, vayamos, vayan.',
      },
    ],
    productionPrompts: [
      'Conjugate "hablar" in the present subjunctive for "tú" and for "ellos" — write both forms out.',
      'Pick one of the six irregular subjunctive verbs (dé, esté, haya, vaya, sepa, sea) and write its "yo" and "nosotros" forms.',
    ],
  },
  {
    id: 'subjunctive-triggers',
    scope: 'shared',
    title: 'When it kicks in',
    objective: 'You can build the subjunctive now — this lesson is about recognizing exactly when a sentence actually calls for it.',
    input: [
      'The subjunctive almost always shows up in a second clause after "que," triggered by something in the clause before it. If that first clause expresses a wish, an emotion, a doubt, or isn’t stating a plain fact, "que" + subjunctive follows in the second half.',
      'A well-known mnemonic for the main trigger categories, taught across many independent Spanish courses (not from any one source): WEIRDO — Wishes, Emotions, Impersonal expressions, Recommendations/requests, Doubt/Denial, Ojalá.',
      'Wishes: querer que, esperar que — Quiero que vengas (I want you to come). Note the structure shift from English: you can’t say "Quiero tú vengas" or use an infinitive here once the subject changes from "I" to "you" — que + subjunctive is required.',
      'Emotions: alegrarse de que, temer que, sentir que — Me alegro de que estés aquí (I’m glad you’re here). Siento que no puedas venir (I’m sorry you can’t come).',
      'Impersonal expressions: es importante que, es necesario que, es bueno/malo que — Es importante que estudies (It’s important that you study).',
      'Recommendations/requests: recomendar que, sugerir que, pedir que, insistir en que — Recomiendo que leas esto (I recommend that you read this).',
      'Doubt/Denial, and Ojalá as its own standalone trigger: dudar que, no creer que, negar que — and Ojalá (que) + subjunctive means "I hope" or "if only," used on its own with no separate main clause needed: Ojalá que llueva (I hope it rains).',
      'The single most important real pattern: the same verb can trigger indicative OR subjunctive depending on what’s actually being claimed. Creo que viene (I believe he’s coming — stated as likely true, indicative) vs. No creo que venga (I don’t believe he’s coming — doubt/denial flips it to subjunctive). Negating a belief verb is what flips it.',
    ],
    checks: [
      {
        prompt: 'Which category does "Es importante que estudies" belong to?',
        options: ['Wishes', 'Impersonal expressions', 'Doubt/Denial'],
        answer: 'Impersonal expressions',
        explanation: '"Es importante que..." is an impersonal expression — an evaluation, not tied to a specific person’s wish, emotion, or doubt.',
      },
      {
        prompt: 'Which is correct: "Creo que ___ mañana." (stating a belief as likely true, not a doubt)',
        options: ['viene', 'venga'],
        answer: 'viene',
        explanation: 'A plain, non-negated belief statement stays indicative (viene) — subjunctive (venga) would only kick in with "No creo que," once doubt/denial is introduced.',
      },
      {
        prompt: 'Fill in the blank: "Ojalá que ___ hoy." (I hope it rains today)',
        answer: 'llueva',
        explanation: 'Ojalá always triggers the subjunctive — llueva is the present subjunctive of llover (o→ue stem-changing, same pattern as poder).',
      },
    ],
    productionPrompts: [
      'Write one sentence using querer que or esperar que about something you want someone else to do.',
      'Write the same belief two ways — one with creo que (indicative) and one with no creo que (subjunctive) — showing how the meaning flips.',
    ],
  },
  {
    id: 'subjunctive-clauses',
    scope: 'shared',
    title: 'Describing the uncertain',
    objective: 'The subjunctive isn’t only about "que + a trigger verb" — it also shows up when you’re describing someone who might not exist, or an event that hasn’t happened yet.',
    input: [
      'So far the subjunctive has shown up in noun clauses — "que" plus a WEIRDO trigger (quiero que vengas, dudo que sepa). Two more clause types trigger it too, for a different reason each time.',
      'Adjective clauses describe a noun — but if that noun is indefinite or might not exist, the clause describing it takes the subjunctive instead of the indicative. Compare: "Tengo un amigo que habla japonés" (indicative — a specific, real friend who exists and does speak Japanese) vs. "Busco un amigo que hable japonés" (subjunctive — any friend matching that description, not someone specific you have in mind yet).',
      'The same pattern shows up constantly with "nadie" and "ningún/a," since both claim something doesn’t exist: "No hay nadie que sepa la respuesta" (there’s no one who knows the answer — subjunctive, because no such person is known to exist). Change "nadie" to a real, known person, and it flips back to indicative: "Juan es el único que sabe la respuesta."',
      'Adverbial clauses describe when, why, or under what condition something happens — and a set of conjunctions always trigger the subjunctive because they describe something not-yet-real or hypothetical by definition: antes de que (before), para que (so that), a menos que (unless), con tal de que (provided that), sin que (without). "Te lo explico para que entiendas" (I’m explaining it so that you understand — the understanding hasn’t happened yet, it’s the goal).',
      'A second set of adverbial conjunctions (cuando, después de que, en cuanto, hasta que, tan pronto como) are genuinely dual — subjunctive or indicative, depending on whether you’re describing a habitual/already-completed action (indicative) or one specific future event that hasn’t happened yet (subjunctive).',
      'Worked pair for that dual case: "Cuando llego a casa, como" (indicative — a routine, this happens every time) vs. "Cuando llegue a casa, voy a comer" (subjunctive — one specific time, today, that hasn’t happened yet). Same conjunction, same rough meaning in English ("when I get home"), genuinely different grammar depending on whether it’s a habit or a pending future event.',
      'Quick decision rule to carry forward: ask whether the noun or event being described is a known, existing, already-true thing (indicative) or an unknown, nonexistent, not-yet-real one (subjunctive) — that one question covers noun, adjective, and adverbial clauses alike.',
    ],
    checks: [
      {
        prompt: 'Which is correct for "I’m looking for a house that has a garden" (no specific house in mind yet)?',
        options: ['Busco una casa que tiene jardín.', 'Busco una casa que tenga jardín.'],
        answer: 'Busco una casa que tenga jardín.',
        explanation: 'The house is indefinite — any house matching the description, not a specific one you already know exists — so the describing clause takes the subjunctive.',
      },
      {
        prompt: 'Which is correct for "When I get home (every day), I rest" (a habitual routine)?',
        options: ['Cuando llego a casa, descanso.', 'Cuando llegue a casa, descanso.'],
        answer: 'Cuando llego a casa, descanso.',
        explanation: 'A repeated, already-established habit uses the indicative with cuando — the subjunctive version would describe one specific, not-yet-happened future instance instead.',
      },
      {
        prompt: 'Fill in the blank: "No conozco a nadie que ___ cocinar." (I don’t know anyone who knows how to cook)',
        answer: 'sepa',
        explanation: 'nadie claims no such person is known to exist, so the clause describing them takes the subjunctive (sepa, not sabe).',
      },
    ],
    productionPrompts: [
      'Write one sentence about a real, specific person you know (indicative), and one sentence about the kind of person you’re looking for or wish existed but haven’t found (subjunctive) — same structure, different clause.',
      'Write one sentence using "para que" or "antes de que" (always subjunctive), and one using "cuando" to describe something that hasn’t happened yet but will.',
    ],
  },
  {
    id: 'imperfect-subjunctive',
    scope: 'shared',
    title: 'The same idea, in the past',
    objective: 'Everything the subjunctive does — wishes, doubt, reactions to the uncertain — still applies when the whole sentence is in the past; the form just changes shape.',
    input: [
      'Formation is a shortcut, not a new thing to memorize from scratch: take the ustedes/ellos preterite form, drop -ron, and add -ra endings. hablaron → hablara, hablaras, hablara, habláramos, hablaran. comieron → comiera, comieras, comiera, comiéramos, comieran. vivieron → viviera, vivieras, viviera, viviéramos, vivieran.',
      'Because it’s built from the preterite, every irregular preterite you already know carries its irregularity straight into the imperfect subjunctive automatically: tuvieron → tuviera, tuvieras... fueron → fuera, fueras... dijeron → dijera, dijeras... pudieron → pudiera, pudieras... If you know the preterite, you already know this stem — there’s no separate irregular list to learn here.',
      'A second ending set exists too (-se instead of -ra: hablase, hablases, hablase, hablásemos, hablasen) — both are grammatically correct and mean exactly the same thing. The -ra forms are far more common day-to-day across the Spanish-speaking world; the -se forms show up more in writing and lean more toward Spain. Recognize -se forms when you see them, but -ra is the one to actually use.',
      'Same triggers as present subjunctive, just shifted into the past: Quería que vinieras (I wanted you to come — quería is imperfect indicative, vinieras is imperfect subjunctive, because the wanting happened in the past). Dudaba que fuera verdad (I doubted that it was true). Esperaba que te gustara (I hoped you’d like it).',
      'The sequence is what drives this: a past-tense trigger (quería, esperaba, dudaba, me alegré de que...) pulls the verb in its que-clause into the past subjunctive too — present subjunctive pairs with a present-tense trigger, imperfect subjunctive pairs with a past-tense one.',
      'A real payoff, not just a new form: "Quisiera un café" — which you already learned as polite vocabulary all the way back in Level 0’s ordering-food lesson — is grammatically the imperfect subjunctive of querer. That softened, polite "I would like" is this exact form doing double duty as a courtesy pattern, not a separate thing to memorize.',
      'This form is also the foundation the next lesson builds on directly — si-clauses use these same imperfect subjunctive forms to talk about unlikely or imaginary situations, so this grammar isn’t just about reporting a past wish, it’s about to get a second, very common job.',
    ],
    checks: [
      {
        prompt: 'What is the imperfect subjunctive "yo" form of "tener" (built from the preterite "tuvieron")?',
        answer: 'tuviera',
        explanation: 'Drop -ron from the ustedes/ellos preterite (tuvieron) and add the -ra ending: tuviera.',
      },
      {
        prompt: 'Fill in the blank: "Esperaba que tú ___ (venir) a la fiesta."',
        answer: 'vinieras',
        explanation: 'A past-tense trigger (esperaba) pulls the verb in its que-clause into the imperfect subjunctive: vinieras, from the irregular preterite vinieron.',
      },
      {
        prompt: '"Quisiera un café" is grammatically which form?',
        options: ['Present subjunctive', 'Imperfect subjunctive', 'Simple present'],
        answer: 'Imperfect subjunctive',
        explanation: 'Quisiera is the imperfect subjunctive of querer, used here as a softened, polite way of saying "I would like" — the same form taught in this lesson, doing a second job.',
      },
    ],
    productionPrompts: [
      'Write one sentence using a past-tense trigger (quería, esperaba, dudaba, or similar) with the imperfect subjunctive.',
      'Write one sentence using quisiera to politely ask for something, the same way "Quisiera un café" works.',
    ],
  },
  {
    id: 'si-clauses',
    scope: 'shared',
    title: '"If this, then that"',
    objective: 'Real possibilities and pure hypotheticals use genuinely different grammar in Spanish — and this lesson covers both, while being upfront about the one pattern it’s saving for later.',
    input: [
      'Real/possible conditions — something that could actually happen — use si + present indicative, with present, future, or a command in the result: Si tengo tiempo, voy (If I have time, I go/I’m going). Si tengo tiempo, iré (...I will go). Si tienes tiempo, ven (...come). No subjunctive involved at all here — this pattern is just the present tense you already know, applied to a real condition.',
      'Unlikely or contrary-to-fact conditions — imagining something that probably won’t happen, or definitely isn’t true right now — use si + imperfect subjunctive (from the last lesson), with the conditional in the result: Si tuviera dinero, viajaría más (If I had money, I’d travel more — I don’t have it). Si fuera tú, no haría eso (If I were you, I wouldn’t do that).',
      '"Si yo fuera tú..." is worth knowing as a genuinely common, almost fixed way to give advice — it shows up constantly in real conversation, well beyond its literal grammar.',
      'The pairing matters and doesn’t mix: si + present goes with present/future/command (never the conditional); si + imperfect subjunctive goes with the conditional (never the future, and never just the present). "Si tengo dinero, viajaría" and "Si tuviera dinero, viajaré" are both common learner mistakes — real mismatched pairings, not acceptable variations.',
      'A quick way to tell which pattern you need: ask whether the "if" is actually plausible to you right now. "If I have time this weekend" (genuinely possible) → si + present. "If I were a millionaire" (not true, probably never will be) → si + imperfect subjunctive + conditional.',
      'What this lesson is deliberately NOT covering yet: "If I had had time, I would have gone" — a past, already-over hypothetical. That needs the pluperfect subjunctive, which belongs with the other compound/perfect tenses covered later in this journey — not a gap, just not here yet.',
      'si itself never takes an accent in this conditional use (don’t confuse it with sí, "yes," which always does) — a small spelling detail worth being deliberate about, since the two look almost identical otherwise.',
    ],
    checks: [
      {
        prompt: 'Which correctly completes a REAL, possible condition: "Si ___ tiempo, te llamo." (If I have time, I’ll call you)',
        options: ['tengo', 'tuviera'],
        answer: 'tengo',
        explanation: 'A genuinely possible condition uses si + present indicative (tengo), not the imperfect subjunctive, which is reserved for unlikely/contrary-to-fact situations.',
      },
      {
        prompt: 'Fill in the blank for an unlikely condition: "Si ___ más tiempo, aprendería francés también." (If I had more time, I’d learn French too)',
        answer: 'tuviera',
        explanation: 'An unlikely/hypothetical condition pairs si + imperfect subjunctive (tuviera) with the conditional in the result (aprendería) — not si + present.',
      },
      {
        prompt: 'Which pairing is a real mismatch, not an acceptable variation?',
        options: ['Si tengo dinero, viajaré. (present + future)', 'Si tuviera dinero, viajaré. (imperfect subjunctive + future)'],
        answer: 'Si tuviera dinero, viajaré. (imperfect subjunctive + future)',
        explanation: 'Imperfect subjunctive conditions pair with the conditional, never the future — mixing them is a real, common learner error, not a stylistic choice.',
      },
    ],
    productionPrompts: [
      'Write one real/possible si-clause sentence about something you might actually do this week (si + present + present/future/command).',
      'Write one unlikely/hypothetical si-clause sentence about something you’d do if things were different (si + imperfect subjunctive + conditional) — try using "si yo fuera tú" or a similar pattern.',
    ],
  },

  // ---- Level 3: "Talking about then, now, and what could be" (compound/advanced tenses) ----
  // Drafted 2026-12-03 by 2 parallel agents (present-perfect+past-perfect,
  // future-conditional-perfect+passive-voice), reviewed for grammatical
  // accuracy and merged by hand. Closes a loop Level 2 deliberately left
  // open: si-clauses said past-contrary-to-fact needed forms "covered
  // later" — past-perfect delivers that payoff (hubiera + habría).

  {
    id: 'present-perfect',
    scope: 'shared',
    title: 'What you have done',
    objective: 'A new "have" shows up here — not tener, but haber, built just for this job: saying what has happened and still matters right now.',
    input: [
      'Remember haya from the subjunctive-formation lesson ("this is the ‘have’ that builds compound tenses later")? This is what it was setting up. haber in the present indicative: he, has, ha, hemos, han — paired with a past participle, it builds the present perfect.',
      'Regular past participles: -ar verbs → -ado (hablar → hablado), -er/-ir verbs → -ido (comer → comido, vivir → vivido). He hablado. Has comido. Ha vivido aquí.',
      'A real, worth-memorizing list of common irregular past participles: dicho (decir), hecho (hacer), puesto (poner), visto (ver), vuelto (volver), escrito (escribir), abierto (abrir), muerto (morir), roto (romper), cubierto (cubrir). These don’t follow -ado/-ido at all — they just have to be known.',
      'Use the present perfect for an action with present relevance — something that happened and still matters, or the "ever/never" pattern with alguna vez/nunca: ¿Has estado en España? (Have you ever been to Spain?) He comido allí antes (I’ve eaten there before — and that experience still counts now).',
      'haber and the past participle never separate — nothing comes between them, not even a pronoun or "no": Lo he visto (I’ve seen it — not "He lo visto"), No lo he visto (I haven’t seen it). Object pronouns go before haber, not between haber and the participle.',
      'A real, honest regional note, not a mistake either way: Spain uses the present perfect far more often than Latin American Spanish does, including for same-day events where Puerto Rican and most Latin American speech would just reach for the preterite instead. Spain: "Hoy he comido mucho" (Today I’ve eaten a lot). Most of Latin America, same day, same meaning: "Hoy comí mucho." Both are correct Spanish — it’s a genuine difference in what each region’s speakers default to, not an error in either direction.',
      'The past participle itself doesn’t change for gender or number when it’s part of this compound tense (unlike when a participle is used as a plain adjective) — hablado stays hablado whether "yo," "ella," or "ellos" is doing the talking.',
    ],
    checks: [
      {
        prompt: 'What is the irregular past participle of "hacer"?',
        answer: 'hecho',
        explanation: 'hacer’s past participle doesn’t follow the regular -ado/-ido pattern — it’s hecho, one of the ten or so irregular ones worth memorizing.',
      },
      {
        prompt: 'Where does the object pronoun go in "I haven’t seen it"?',
        options: ['No he lo visto.', 'No lo he visto.'],
        answer: 'No lo he visto.',
        explanation: 'Object pronouns go before haber, never between haber and the past participle — the two never separate.',
      },
      {
        prompt: 'Which regional pattern is accurate for the same-day event "I ate a lot today"?',
        options: ['Spain typically says "Hoy he comido mucho"; Latin America typically says "Hoy comí mucho."', 'Only one of these is grammatically correct Spanish.'],
        answer: 'Spain typically says "Hoy he comido mucho"; Latin America typically says "Hoy comí mucho."',
        explanation: 'Both are correct, standard Spanish — this is a genuine regional preference in which tense covers same-day events, not an error on either side.',
      },
    ],
    productionPrompts: [
      'Write 2 sentences about things you have done, using the present perfect — try to use at least one irregular past participle from the list.',
      'Write one question using "¿Has...alguna vez...?" asking someone if they’ve ever done something, and answer it yourself.',
    ],
  },
  {
    id: 'past-perfect',
    scope: 'shared',
    title: 'What had already happened',
    objective: 'The same haber + participle machine from the last lesson, shifted into the past — for saying what had already happened before something else did.',
    input: [
      'Formation reuses everything from the present perfect — just conjugate haber in the imperfect instead of the present, and keep the same past participles: había, habías, había, habíamos, habían + hablado/comido/vivido. había hablado, habías comido, había vivido — no new participle rules to learn here.',
      'Use it the same way English uses "had done" — one past action that was already finished before a second, later past action: Cuando llegué, ya había salido (When I arrived, she had already left — the leaving happened before the arriving). Ya había comido cuando me llamaste (I had already eaten when you called me).',
      'The same irregular participles from the present perfect carry over unchanged: había dicho, había hecho, había puesto, había visto, había vuelto, había escrito, había abierto, había muerto, había roto, había cubierto.',
      'And the same rule about never separating haber from its participle still applies: Ya lo había hecho (I had already done it), not "Ya había lo hecho."',
      'Real payoff, closing a loop from Level 2: the si-clauses lesson deliberately didn’t cover "If I had had time, I would have gone," because it needs forms this journey hadn’t reached yet. Now it has — combine this lesson’s past participles with hubiera (the imperfect subjunctive of haber, from the irregular preterite hubieron — same -ra pattern Level 2’s imperfect-subjunctive lesson already taught) to get the pluperfect subjunctive: hubiera hablado, hubiera comido, hubiera hecho.',
      'That pluperfect subjunctive pairs with the conditional perfect (habría + past participle — habría hablado, habría comido) for the exact pattern si-clauses promised would come later: "Si hubiera sabido, habría ido" (If I had known, I would have gone). Same logic as the present-day si-clauses (imperfect subjunctive condition + conditional result), just both halves pushed one step further into the past.',
      'This completes the full haber + participle family in one place: he hablado (present perfect — have done), había hablado (past perfect — had done), habría hablado (conditional perfect — would have done), hubiera hablado (pluperfect subjunctive — the "had" inside an unreal past condition).',
    ],
    checks: [
      {
        prompt: 'Fill in the blank: "Cuando llegué a casa, mi hermano ya ___ (salir)." (...had already left)',
        answer: 'había salido',
        explanation: 'The imperfect of haber (había) plus the past participle (salido) expresses an action already completed before another past event.',
      },
      {
        prompt: 'What is the pluperfect subjunctive of "hacer" for "yo" (I had done — in an unreal past condition)?',
        answer: 'hubiera hecho',
        explanation: 'hubiera (imperfect subjunctive of haber) + hecho (the same irregular participle from the present/past perfect) = hubiera hecho.',
      },
      {
        prompt: 'Which correctly completes "If I had known, I would have gone"?',
        options: ['Si hubiera sabido, habría ido.', 'Si había sabido, habré ido.'],
        answer: 'Si hubiera sabido, habría ido.',
        explanation: 'Past-contrary-to-fact conditions pair the pluperfect subjunctive (hubiera sabido) with the conditional perfect (habría ido) — the same present-day si-clause logic, both halves shifted further into the past.',
      },
    ],
    productionPrompts: [
      'Write one sentence describing something that had already happened before another past event in your life (using había + a past participle).',
      'Write one "Si hubiera..., habría..." sentence about something you would have done differently, if something earlier had been different.',
    ],
  },
  {
    id: 'future-conditional-perfect',
    scope: 'shared',
    title: 'What will have, would have',
    objective: 'Two more jobs for haber + past participle — one points at a deadline in the future, the other imagines what would have happened.',
    input: [
      'Future perfect = future of haber (habré, habrás, habrá, habremos, habrán — the same irregular stem pattern as tendré, pondré, saldré, vendré, diré, haré, podré, querré, sabré from Level 1) + past participle: habré hablado, habrás comido, habrá salido.',
      'Use it for "will have done [X] by [a point in time]": Para las cinco, habré terminado el proyecto (By five, I’ll have finished the project). Para el próximo año, habremos ahorrado suficiente (By next year, we’ll have saved enough).',
      'Just like the plain future tense can express present-moment conjecture ("¿Qué hora será?"), the future perfect does the same thing but about the past: Habrá llegado ya (She’s probably arrived already / She must have arrived by now) — a guess about something already completed, not a true future meaning at all.',
      'Conditional perfect = conditional of haber (habría, habrías, habría, habríamos, habrían — same stems as the future perfect, different endings) + past participle: habría hablado, habrías comido, habría salido.',
      'Use it for "would have done [X]": Yo habría ido, pero no pude (I would have gone, but I couldn’t). Ella habría llamado, pero perdió tu número (She would have called, but she lost your number).',
      'The conditional perfect also pairs with the pluperfect subjunctive (hubiera + participle) for the past-contrary-to-fact si-clause pattern — "Si hubiera sabido, habría ido" (If I had known, I would have gone). The past-perfect lesson earlier in this level walks through that full pairing in detail — here, it’s enough to recognize habría + participle as the "would have" half of it.',
      'A quick way to tell future perfect and conditional perfect apart on sight: habr- + é/ás/á/emos/án (future perfect, from -é endings) vs. habr- + ía/ías/ía/íamos/ían (conditional perfect) — same stem, the ending is what carries the real difference.',
    ],
    checks: [
      {
        prompt: 'Fill in the blank: "Para mañana, ___ terminado el informe." (By tomorrow, I will have finished the report)',
        answer: 'habré',
        explanation: 'Future perfect = future of haber (habré) + past participle (terminado).',
      },
      {
        prompt: 'Which best captures "She must have already left" (a guess about something already completed)?',
        options: ['Ella habrá salido ya.', 'Ella saldrá ya.'],
        answer: 'Ella habrá salido ya.',
        explanation: 'The future perfect can express conjecture about the past, the same way the plain future expresses conjecture about the present — "habrá salido" guesses at something already finished.',
      },
      {
        prompt: 'Fill in the blank: "Yo ___ ido, pero no pude." (I would have gone, but I couldn’t)',
        answer: 'habría',
        explanation: 'Conditional perfect = conditional of haber (habría) + past participle (ido), for "would have done."',
      },
    ],
    productionPrompts: [
      'Write one sentence using the future perfect about something you’ll have accomplished by a specific point in time (this week, this year).',
      'Write one sentence using the conditional perfect about something you would have done, but didn’t, and say why.',
    ],
  },
  {
    id: 'passive-voice',
    scope: 'shared',
    title: 'When the subject isn’t the one doing it',
    objective: 'Spanish has a true passive voice, but reaches for it far less often than English does — knowing when NOT to use it matters as much as knowing how.',
    input: [
      'True passive voice: ser + past participle, with the participle agreeing in gender and number with the subject — a real difference from compound tenses, where the participle after haber never changes (he hablado, ha hablado, hemos hablado — always -ado, never -ada or -ados).',
      'Worked examples: El puente fue construido por los romanos (The bridge was built by the Romans — construido is masculine singular, agreeing with "el puente"). La carta fue escrita por mi abuela (The letter was written by my grandmother — escrita is feminine singular, agreeing with "la carta"). Los documentos fueron firmados ayer (The documents were signed yesterday — firmados is masculine plural).',
      'The agent (who actually did the action) is optional and introduced with "por": you can state it (fue construido por los romanos) or leave it out entirely if it’s unknown or unimportant (fue construido en el año 100).',
      '"Passive se" is a completely different, far more common construction: se + a verb in third person, with no agent ever stated. Se habla español aquí (Spanish is spoken here). Se venden casas (Houses are sold / Houses for sale). Se necesitan voluntarios (Volunteers are needed).',
      'The real-world pattern worth internalizing: ser-passive shows up mostly in formal or written contexts — news reports, history, official announcements — while passive se is what actually comes up constantly in everyday spoken Spanish. Reaching for ser + participle as a direct, word-for-word translation of an English passive sentence is one of the clearest signs of a learner translating too literally.',
      'Spanish in general prefers active voice or se constructions over passive voice far more than English does — where English might default to "The window was broken," Spanish is just as likely, if not more likely, to say "Alguien rompió la ventana" (Someone broke the window, active) or "Se rompió la ventana" (The window broke/got broken, using se to describe the event without assigning blame to anyone).',
      'Quick decision rule: talking about a specific, known event with a clear agent, especially in writing? Either active voice or ser-passive both work, ser-passive sounds more formal. Describing a general rule, a sign, a store policy, or something with no specific agent in mind? Reach for passive se — it’s what a native speaker would actually say.',
    ],
    checks: [
      {
        prompt: 'Fill in the blank with the correctly agreeing participle: "La novela fue ___ por un autor famoso." (escribir)',
        answer: 'escrita',
        explanation: 'In ser-passive, the participle agrees with the subject — "la novela" is feminine singular, so escrita (not escrito).',
      },
      {
        prompt: 'Which is the more natural, commonly-heard way to say "Spanish is spoken here"?',
        options: ['El español es hablado aquí.', 'Se habla español aquí.'],
        answer: 'Se habla español aquí.',
        explanation: 'Passive se is far more common in everyday Spanish than the ser-passive, which tends to sound formal or overly literal here.',
      },
      {
        prompt: 'In ser-passive, who performed the action is introduced with which word?',
        options: ['para', 'por'],
        answer: 'por',
        explanation: '"Por" introduces the agent in a ser-passive sentence (fue construido por los romanos) — a different job than "para" (destination/purpose/deadline) from Level 1’s por-vs-para lesson.',
      },
    ],
    productionPrompts: [
      'Write one true ser-passive sentence about something that was made, written, or built by someone — make sure the participle agrees with the subject.',
      'Write one passive se sentence describing a general rule, sign, or store policy (what’s sold, needed, or allowed somewhere).',
    ],
  },

  // ---- Level 4: "Sounding like yourself in Spanish" (nuance and register) ----
  // Drafted 2026-12-03 by 3 parallel agents (2 independent topics each —
  // unlike Levels 2-3, these 6 don't build on each other), reviewed for
  // grammatical accuracy and merged by hand.

  {
    id: 'ser-estar-exceptions',
    scope: 'shared',
    title: 'The exceptions worth knowing',
    objective: 'A handful of idiomatic ser/estar pairs go beyond the lasting-trait-vs-temporary-state rule you already know — including one that seems to break it entirely.',
    input: [
      'ser listo means clever/smart (a lasting trait); estar listo means ready (a temporary state, right now): Juan es listo (Juan is a smart guy) vs. Juan está listo (Juan is ready to go) — same word, genuinely different claim.',
      'ser verde describes a color (green); estar verde means unripe (for fruit) or inexperienced/green at something (for a person): El plátano es verde (The plantain is [a] green [variety]) vs. El plátano está verde (The plantain isn’t ripe yet) — and figuratively, Estoy verde en este trabajo (I’m still green/new at this job).',
      'ser malo describes a bad or evil person (a lasting character trait); estar malo means sick, or in poor condition (temporary): Ese hombre es malo (That man is a bad person) vs. Estoy malo hoy (I’m sick today) — the same malo/mala pair you already saw with food (está malo = has gone bad) extends to people feeling ill, not just spoiled food.',
      'ser bueno describes a good person (lasting trait); estar bueno is colloquial for attractive, or (like the food example you already know) tasty: Ella es buena (She’s a good person) vs. Él está bueno (He’s attractive — informal, be aware of the register) vs. La sopa está buena (The soup is tasty).',
      'One real exception that looks like it should break the whole ser/estar system: estar muerto (to be dead) always uses estar, even though death is about as permanent as anything gets. The logic holds up once you reframe it: estar doesn’t actually mean "temporary" — it marks a resulting condition or state something is IN, and death is grammatically treated as the state a person ends up in, not a lasting identity trait the way "tall" or "Puerto Rican" is.',
      'The same resulting-state logic explains why estar is also used for things like estar roto (broken), estar casado (married), estar muerto (dead) — all permanent-or-long-lasting outcomes, yet all estar, because grammatically they describe a condition someone/something is in, not what they fundamentally are.',
      'Quick way to hold onto this: if you can reframe the sentence as "is in the state/condition of ___" rather than "is fundamentally/essentially ___," reach for estar even when the state happens to be permanent in real life.',
    ],
    checks: [
      {
        prompt: 'Which is correct for "My brother is clever" (a lasting personality trait)?',
        options: ['Mi hermano es listo.', 'Mi hermano está listo.'],
        answer: 'Mi hermano es listo.',
        explanation: 'ser listo = clever/smart, a lasting trait. estar listo would instead mean "ready," a temporary state.',
      },
      {
        prompt: 'Fill in the blank: "Mi abuelo ___ muerto." (My grandfather is dead)',
        answer: 'está',
        explanation: 'estar muerto is the one true exception that looks permanent but still uses estar — death is grammatically a resulting state/condition, not a ser-type identity trait.',
      },
      {
        prompt: 'Which is correct for "This fruit isn’t ripe yet"?',
        options: ['Esta fruta es verde.', 'Esta fruta está verde.'],
        answer: 'Esta fruta está verde.',
        explanation: 'estar verde means unripe (a temporary state the fruit is in) — ser verde would just describe its color instead.',
      },
    ],
    productionPrompts: [
      'Write one sentence using "es listo/lista" about someone’s intelligence, and one using "está listo/lista" about them being ready for something.',
      'Write one sentence using "estar verde" about being new/inexperienced at something — a job, a hobby, or learning Spanish itself.',
    ],
  },
  {
    id: 'wider-gustar-family',
    scope: 'shared',
    title: 'More backwards verbs',
    objective: 'Gustar wasn’t a one-off — a whole family of everyday verbs works the same backwards way, and you’ll use these constantly once you notice them.',
    input: [
      'faltar (to be lacking/missing) follows gustar’s exact pattern: the thing missing is the subject, not the person. Me falta dinero (I’m missing money / I need money — literally "money is lacking to me"). Te faltan dos pesos (You’re two pesos short).',
      'quedar has three genuinely different everyday uses, all backwards the same way. (1) "to have left": Me quedan dos días (I have two days left — literally "two days remain to me"). (2) "to fit" (for clothing): Me queda bien esta camisa (This shirt fits me well). Esos pantalones te quedan grandes (Those pants are too big on you). (3) "to make plans/meet up" — this use works a little differently, more like a regular reflexive-feeling verb than the backwards pattern: ¿Quedamos a las cinco? (Shall we meet at five?) Quedé con mi amigo el sábado (I made plans with my friend for Saturday).',
      'parecer (to seem) is a clean backwards verb, same shape as gustar: Me parece interesante (It seems interesting to me). ¿Qué te parece? (What do you think? — literally "what does it seem to you?") is one of the most common everyday questions you’ll hear asking for an opinion.',
      'hacer falta (to need/be necessary) sits right next to faltar in meaning, and both are worth knowing since you’ll hear either: Me hace falta tiempo (I need time) is close to Me falta tiempo (I’m short on time) — hacer falta leans slightly more toward "is necessary," faltar leans slightly more toward "is missing/insufficient," but in casual speech they overlap heavily.',
      'The same pronoun-agreement rule from gustar still governs all of these: the verb agrees with the thing lacking/remaining/seeming, not with the person. Me faltan cinco dólares (plural faltan, because cinco dólares is plural) vs. Me falta un dólar (singular falta, one dollar).',
      'And the same "a + person" clarification trick from gustar still works here too, for when le/les is ambiguous: A mi hermano le quedan dos exámenes (My brother has two exams left) — le alone wouldn’t tell you who.',
      'Recognizing this whole family by its shared shape — pronoun + verb + the real grammatical subject coming after — means you don’t need to memorize each one as a separate, unrelated rule. Once gustar clicked, faltar, quedar, and parecer are the same mechanism wearing different vocabulary.',
    ],
    checks: [
      {
        prompt: 'Fill in the blank: "Me ___ cinco dólares." (I’m missing/short five dollars — plural agreement)',
        answer: 'faltan',
        explanation: 'The verb agrees with "cinco dólares" (plural), the real grammatical subject — not with "me," the same rule gustar follows.',
      },
      {
        prompt: 'Which use of "quedar" is happening in "¿Quedamos a las siete?"',
        options: ['Having something left over', 'Clothing fitting', 'Making plans to meet up'],
        answer: 'Making plans to meet up',
        explanation: '"¿Quedamos a las siete?" (Shall we meet at seven?) uses quedar’s "make plans" sense — a different everyday use from "have left" or "fits."',
      },
      {
        prompt: 'What does "¿Qué te parece?" literally ask, and what does it mean in everyday use?',
        answer: 'What does it seem to you — asking for your opinion',
        explanation: 'parecer works like gustar (the idea/thing is the subject) — "¿Qué te parece?" is a common, casual way to ask "what do you think?"',
      },
    ],
    productionPrompts: [
      'Write one sentence using "faltar" about something you’re missing or short on (time, money, patience).',
      'Write one sentence using "quedar" for clothing fitting (or not), and one sentence using "parecer" to give your opinion on something.',
    ],
  },
  {
    id: 'diminutives',
    scope: 'shared',
    title: 'Making things smaller, or warmer',
    objective: 'Adding a few letters to the end of a word can shrink it, soften a request, or make it sound affectionate — this is one of the most expressive tools in everyday Spanish.',
    input: [
      'The core pattern: -ito/-ita attaches to a noun or adjective to mean smaller, or to add warmth/affection — casa → casita (little house, or "my cozy home"), perro → perrito (puppy/little dog), mamá → mamita (a warm, affectionate way to say "mom").',
      'Three spelling adjustments keep the pronunciation consistent when you add -ito/-ita — these aren’t optional style choices, they’re required: words ending in -co/-ca change c→qu (poco → poquito, chica → chiquita); words ending in -go/-ga change g→gu (largo → larguito, amiga → amiguita); words ending in z change z→c right before adding the ending (luz → lucecita, pez → pececito).',
      'Diminutives aren’t really about literal size most of the time — they carry real emotional warmth or softening. "Un momentito" doesn’t mean the moment is physically small; it makes the request feel smaller, more casual, less demanding than "un momento." "Ahorita" (from ahora, "now") softens timing the same way, and in some dialects can even mean "in a little while" rather than "right now."',
      'Augmentatives work the opposite direction — -ón/-ona and -azo/-aza add bigness or intensity, and sometimes a derogatory or exaggerated edge: un hombrón (a big, imposing man), un golpazo (a huge hit/blow), una casona (a big, grand house).',
      'A real, specifically Caribbean dialect note: in Caribbean Spanish, including Puerto Rican, words ending in -t sometimes take -ico/-ica instead of -ito/-ita as the diminutive — ratico instead of ratito, momentico instead of momentito. Both forms are understood everywhere in the Spanish-speaking world, but -ico is a genuine regional marker, commonly reported for this region — worth a closer academic look before treating it as fully settled fact, the same caveat this project already applies to other Puerto Rico-specific pronunciation claims.',
      'Diminutives can stack onto adjectives and even some adverbs, not just nouns: pequeño → pequeñito (quite small), cerca → cerquita (pretty close by), rápido → rapidito (quick, in a light/casual way).',
      'Context decides the tone — the same word can sound sweet, dismissive, or even sarcastic depending on who says it and how: calling an adult "amiguito" can be warm between close friends, or faintly condescending from a stranger. Diminutives carry attitude, not just size.',
    ],
    checks: [
      {
        prompt: 'What is the correct diminutive of "poco" (a little)?',
        answer: 'poquito',
        explanation: 'Words ending in -co change c→qu before adding -ito, to keep the hard "k" sound: poco → poquito.',
      },
      {
        prompt: 'Which best explains why someone says "un momentito" instead of "un momento"?',
        options: ['The moment is physically shorter than a normal one', 'It softens the request and makes it feel smaller/more casual'],
        answer: 'It softens the request and makes it feel smaller/more casual',
        explanation: 'Diminutives often carry emotional softening rather than literal size — "momentito" makes the ask feel lighter, not literally shorter.',
      },
      {
        prompt: 'In Caribbean Spanish, which ending sometimes replaces -ito on words ending in -t, like "rato" or "momento"?',
        options: ['-illo', '-ico', '-azo'],
        answer: '-ico',
        explanation: 'ratico, momentico — a real, commonly-reported Caribbean regional pattern alongside the standard -ito/-ita.',
      },
    ],
    productionPrompts: [
      'Take 3 nouns or adjectives from earlier lessons and write their diminutive forms, including at least one that needs a spelling change (c→qu, g→gu, or z→c).',
      'Write one sentence using a diminutive to soften a request, the way "un momentito" softens "un momento."',
    ],
  },
  {
    id: 'discourse-connectors',
    scope: 'shared',
    title: 'How real conversation flows',
    objective: 'Real spoken Spanish doesn’t move from one complete sentence to the next in isolation — these small, constant words are what actually stitch a conversation together.',
    input: [
      'o sea — "that is" or "I mean," used to clarify, rephrase, or correct yourself mid-thought: Llego a las ocho, o sea, un poco tarde (I’ll arrive at eight — I mean, a bit late).',
      'pues — "well" or "so," one of the most common fillers/connectors in spoken Spanish, often opening a response while you think: Pues, no sé (Well, I don’t know). ¿Pues qué hacemos? (So what do we do?)',
      'entonces — "so" or "then," used to move a conversation forward or draw a conclusion from what was just said: Entonces, ¿vienes o no? (So, are you coming or not?)',
      'igual — here meaning "maybe/perhaps" in casual speech, a different sense from its literal meaning "equal/same": Igual voy a la fiesta (Maybe I’ll go to the party) — context tells you which meaning is meant.',
      'bueno — as a filler, "well," not just its literal meaning "good": Bueno, vamos a ver (Well, let’s see). It can also signal you’re about to shift topics or wrap up: Bueno, ya me voy (Well, I’m heading out now).',
      'a ver ("let’s see") for thinking something through out loud, and oye/mira ("hey/look") for grabbing someone’s attention before saying something: Oye, ¿tienes un minuto? (Hey, got a minute?) Mira, esto es lo que pasó (Look, here’s what happened).',
      'These stack naturally in real conversation, not one at a time: "Bueno, a ver... pues, no sé, o sea, igual sí voy, entonces te aviso" (Well, let’s see... I mean, I don’t know, like, maybe I will go, so I’ll let you know) — a real, if exaggerated, example of how thinking-out-loud actually sounds.',
    ],
    checks: [
      {
        prompt: 'Which word means "maybe/perhaps" in casual speech, distinct from its literal meaning "equal/same"?',
        options: ['entonces', 'igual', 'pues'],
        answer: 'igual',
        explanation: '"Igual voy" uses igual to mean "maybe," a casual sense separate from its literal "equal/same" meaning.',
      },
      {
        prompt: 'Fill in the blank: "___, ¿vienes o no?" (So, are you coming or not?)',
        answer: 'Entonces',
        explanation: 'entonces draws a conclusion or moves the conversation forward — "so, [given all that]..."',
      },
      {
        prompt: 'Which phrase would you use to grab someone’s attention before saying something important?',
        options: ['a ver', 'oye', 'o sea'],
        answer: 'oye',
        explanation: 'oye (and mira) are used to get someone’s attention before you say what you actually want to say — a ver is for thinking aloud, o sea is for rephrasing/clarifying.',
      },
    ],
    productionPrompts: [
      'Write a short 3-4 line exchange using at least 3 different discourse connectors from this lesson (o sea, pues, entonces, igual, bueno, a ver, oye/mira).',
      'Rewrite one of your own sentences from an earlier lesson, adding a discourse connector at the start to make it sound more like natural spoken Spanish.',
    ],
  },
  {
    id: 'register-switching',
    scope: 'shared',
    title: 'Formal vs. casual',
    objective: 'You already know how to conjugate tú and usted — this is about reading the room: which one you reach for in the first place, and how that choice actually shifts in a real relationship.',
    input: [
      'Default to usted with someone you just met, a clear authority figure (a boss, a doctor, a police officer), or an elder you don’t know well — it signals respect and a bit of distance, not coldness.',
      'Default to tú with friends, family, peers your own age, and children — and, increasingly across the Spanish-speaking world, with other young people you’ve just met too, especially in casual settings.',
      'Regional variation here is real and worth knowing, not a mistake either way: some countries (Colombia and Costa Rica are often cited) default to usted far more broadly, even inside close family, where a parent and child might usted each other their whole lives. Puerto Rico and most of the Caribbean lean toward tú more readily than that — closer to how most of Latin America and Spain already work.',
      'Switching from usted to tú is a real, common social move, not just a grammar choice made once and forgotten — someone can explicitly invite it: "Puedes tutearme" (You can use tú with me) or "No me hables de usted" (Don’t use usted with me). Until that invitation (spoken or just clearly implied by how the other person already talks to you), staying with usted is the safer, more respectful default.',
      'Getting it backwards reads as a real social signal, not a neutral error: using tú with someone expecting usted can come across as overly familiar or even disrespectful; staying stuck on usted with someone who’s already moved to tú can come across as stiff or like you’re keeping distance on purpose.',
      'When in doubt — meeting someone for the first time, writing a formal email, talking to an older relative you don’t know well — usted is the safer opening move almost everywhere; you can always shift to tú once it’s clearly welcomed.',
      'One more form exists outside this tú/usted/ustedes system entirely, worth knowing about even though it’s not taught in depth here: "vos," used instead of tú in Argentina and parts of Central America, with its own distinct conjugation (vos tenés, not tú tienes). It doesn’t show up in the Puerto Rican, Mexican, or Peninsular Spanish this project goes deep on, but you may hear or read it from speakers of those countries.',
    ],
    checks: [
      {
        prompt: 'You’re meeting your girlfriend’s grandmother for the first time. Which do you default to?',
        options: ['tú', 'usted'],
        answer: 'usted',
        explanation: 'An elder you don’t know well, in a first meeting, is exactly the kind of situation where usted is the safer, more respectful default.',
      },
      {
        prompt: 'What does "Puedes tutearme" mean?',
        answer: 'You can use tú with me',
        explanation: 'This is the real, common phrase someone uses to explicitly invite a switch from usted to tú, once they want less formal distance.',
      },
      {
        prompt: 'Which region is often cited as defaulting to usted more broadly, even within close family?',
        options: ['Puerto Rico', 'Colombia / Costa Rica'],
        answer: 'Colombia / Costa Rica',
        explanation: 'Puerto Rico and most of the Caribbean lean toward tú more readily; Colombia and Costa Rica are commonly cited examples of a broader usted default, even among family.',
      },
    ],
    productionPrompts: [
      'Describe a real or imagined situation where you’d use usted, and explain why in one more sentence.',
      'Write a short line you could actually say to invite someone to switch from usted to tú with you.',
    ],
  },
  {
    id: 'idioms-and-modismos',
    scope: 'shared',
    title: 'Sayings that don’t translate',
    objective: 'Every language has sayings that make no sense word-for-word — knowing a handful of real ones is what separates sounding fluent from sounding like a dictionary.',
    input: [
      'No tener pelos en la lengua — literally "to not have hairs on your tongue," meaning to speak bluntly, without mincing words: Mi abuela no tiene pelos en la lengua (My grandmother doesn’t hold back).',
      'Tomar el pelo — literally "to take the hair," meaning to tease someone or pull their leg: ¿Me estás tomando el pelo? (Are you messing with me?)',
      'Costar un ojo de la cara — literally "to cost an eye from the face," meaning something is very expensive, the direct equivalent of "to cost an arm and a leg": Ese carro me costó un ojo de la cara.',
      'Meter la pata — literally "to put in the paw/hoof," meaning to mess up or put your foot in it: Metí la pata cuando le pregunté por su ex.',
      'Estar en las nubes — literally "to be in the clouds," meaning to be daydreaming or not paying attention: Perdón, estaba en las nubes, ¿qué dijiste?',
      'No hay mal que por bien no venga — a fixed saying meaning "every cloud has a silver lining," literally closer to "there’s no bad that doesn’t come for a good reason."',
      'These are general, widely-used idioms across the Spanish-speaking world, not specific to any one dialect — real Puerto Rican-specific sayings exist too, but this project is deliberately careful not to state a dialect-specific idiom as settled fact without the same closer-check caveat already flagged for this project’s other Puerto Rico content (see the PR pronunciation and vocabulary lessons); none are included here that couldn’t be backed with real confidence.',
    ],
    checks: [
      {
        prompt: 'What does "meter la pata" mean?',
        answer: 'to mess up',
        explanation: 'Literally "to put in the paw/hoof," it means to mess up or put your foot in it — not a literal statement about feet or paws.',
      },
      {
        prompt: 'Which idiom means "to cost a lot of money"?',
        options: ['Estar en las nubes', 'Costar un ojo de la cara'],
        answer: 'Costar un ojo de la cara',
        explanation: 'Literally "to cost an eye from the face" — the direct Spanish equivalent of "to cost an arm and a leg."',
      },
      {
        prompt: 'If someone says "¿Me estás tomando el pelo?", what are they asking?',
        answer: 'Are you joking with me / messing with me',
        explanation: '"Tomar el pelo" (literally "to take the hair") means to tease or pull someone’s leg.',
      },
    ],
    productionPrompts: [
      'Write one sentence using "meter la pata" or "estar en las nubes" about something that actually happened to you (or could).',
      'Write a short exchange (2-3 lines) where one person uses "¿Me estás tomando el pelo?" and the other responds.',
    ],
  },

  // ---- Level 5: "Your family's Spanish" (Puerto Rico mastery track — runs alongside the other levels, not strictly after them) ----
  {
    id: 'pr-phonology-deep',
    scope: 'pr',
    title: 'The accent, in detail',
    objective:
      'Building on what you noticed earlier — before you only had to recognize this, now it’s time to actually produce it: aspiration, liquid swaps, and elision patterns beyond what Level 0 introduced, with real drill material instead of just more things to spot.',
    input: [
      'Level 0’s pronunciation lesson was recognition-only on purpose — matching what you read to what you hear, nothing more. This lesson picks up exactly where that one stopped: the same three families of sound change (s-weakening, liquid swaps, elision), gone deeper, with material built for you to actually say out loud, not just notice.',
      'Aspiration is the missing middle step in the "s disappears" story. Syllable-final /s/ doesn’t just vanish — in a lot of everyday speech it first weakens to a light, breathy [h] sound before it drops entirely: "los dos" can land closer to "loh doh," "ustedes" closer to "uhtedeh" (two separate syllable-final /s/ in one word — the first ending "us-," the second ending the whole word — both can weaken independently), "estás" closer to "ehtás" (here the s softens toward [h], a step short of Level 0’s fully-dropped "etá"). Thinking of it as full [s] → aspirated [h] → zero gives you a real target to aim for when a word doesn’t fully drop the sound, which is extremely common.',
      'Level 0 covered syllable-final r sounding like l (puerta → puelta, verde → velde) — that’s the single best-documented liquid pattern in Puerto Rican Spanish, and it reaches further than those first two examples: cuerpo → cuelpo, cuerda → cuelda, amor → amol, calor → calol, mejor (said fast, casual) → mejol.',
      'Honest sourcing on the reverse direction, l → r (a lateral sounding like a trill): it’s a real, attested Caribbean Spanish feature, but it’s far more strongly associated with Dominican Spanish ("el carro" sounding like "er carro") than with Puerto Rican Spanish specifically — general/learner references describe it as present in Puerto Rico too, but much less consistently and less often remarked on than r → l. Worth knowing it exists in the wider Caribbean family of patterns; don’t treat it as an equally dominant Puerto Rican rule the way r → l actually is.',
      'Elision beyond intervocalic /d/: in very casual speech, infinitives often drop their final r entirely — comer → comé, hablar → hablá, trabajar → trabajá ("¿Qué tú vas a comé?"). "Para" commonly reduces to "pa’" (pa’ allá, pa’ la casa, ¿pa’ dónde vas?), and "nada" can reduce to "ná" (no sé ná). None of these are "lazy" or incorrect Spanish — they’re regular, rule-governed reductions that show up constantly in real casual speech, the same honest framing Level 0 used for /d/-dropping.',
      'These patterns stack, same as Level 0’s did: "¿Para dónde vas tú?" said fast and casually can come out close to "¿Pa’ dónde va’ tú?" — aspirated/dropped final s on "vas," plus "para" reduced to "pa’" — two patterns on top of each other in one ordinary sentence, not a special or exaggerated case.',
      'Real drill material — actually practice producing these, don’t just read them: los dos → loh doh, ustedes van → uhtedeh van, cuerpo → cuelpo, amor → amol, para allá → pa’ allá, voy a comer → voy a comé, nada que ver → ná que ver. Say each one out loud at a normal, casual speaking pace — not exaggerated — a few times. The FSI Spanish Headstart for Puerto Rico audio course (free/public domain, already in this app’s Library) is real Puerto Rico-specific recorded speech you can listen to for how these sounds actually land in context, rather than guessing from text alone.',
      'Sourcing note, same convention as both Level 0 lessons: the aspiration stage and the elision patterns above are drawn from general/learner references on Caribbean Spanish phonology, well enough reported to be a reasonable production target — but, as always, a living accent varies person to person and situation to situation. Your own family, and the FSI recordings, are better authorities on exactly how these land than any single rule stated here.',
    ],
    checks: [
      {
        prompt: 'Aspiration refers to syllable-final /s/ doing what, specifically?',
        options: [
          'Disappearing completely in one step',
          'First weakening to a breathy [h]-like sound, as a stage before it may disappear',
        ],
        answer: 'First weakening to a breathy [h]-like sound, as a stage before it may disappear',
        explanation: 'Aspiration is the in-between stage — full [s] → aspirated [h] → zero — not a synonym for the s just vanishing outright.',
      },
      {
        prompt: 'Rewrite "comer" the way it might sound in very casual, elided speech (infinitive r-dropping):',
        answer: 'comé',
        explanation: 'In casual Caribbean speech, infinitives commonly drop their final r entirely: comer → comé, hablar → hablá.',
      },
      {
        prompt: 'Which direction of liquid swap (l/r) is the well-documented, dominant Puerto Rican pattern?',
        options: ['l sounding like r (lateral → trill)', 'r sounding like l (trill → lateral)'],
        answer: 'r sounding like l (trill → lateral)',
        explanation: 'Syllable-final r sounding like l (puerta → puelta, cuerpo → cuelpo) is the best-documented Puerto Rican pattern. The reverse (l → r) is real in Caribbean Spanish but much more associated with Dominican Spanish specifically.',
      },
    ],
    productionPrompts: [
      'Say the drill list out loud (or record yourself) at a normal casual pace: los dos, ustedes van, cuerpo, amor, para allá, voy a comer, nada que ver — applying aspiration, the r→l swap, and elision where each word calls for it. Then write out, phonetically, how you actually produced two of them.',
      'Listen to one short unit of the FSI Spanish Headstart for Puerto Rico audio course in the Library, pick one sentence from it, and write that sentence out twice: once in standard spelling, once showing how you’d say it with at least two of today’s three patterns (aspiration, l/r, elision) applied.',
    ],
  },
  {
    id: 'pr-vocabulary-sets',
    scope: 'pr',
    title: 'The words your family actually uses',
    objective: 'Move past tourist Spanish and the greetings-lesson basics — real home, food, slang, and family vocabulary your relatives actually reach for every day.',
    input: [
      'This lesson picks up where the Level 0 greetings lesson left off, into new territory across four areas: what you call things around the house, real Puerto Rican dishes by name, everyday slang, and the family terms you’ll actually hear, not just the tío/a and hermano/a from the shared family-vocabulary lesson. For a deeper published guide to all of this (regional slang changes fast and varies family to family), Jared Romey’s Speaking Boricua is a real, well-known resource worth checking once you’re past this lesson — but everything taught here is independent, standard, widely documented Puerto Rican vocabulary, written fresh, not pulled from that book.',
      'Around the house: la nevera (the fridge) is what you’ll hear far more than el refrigerador — shared with Spain and several other Caribbean/northern South American countries, so it’s not uniquely Puerto Rican, but it is the word your family uses. La marquesina, on the other hand, is distinctly Puerto Rican: the covered carport built into the front of practically every PR house — most other dialects would just say el garaje, which usually implies an enclosed structure PR homes often don’t have.',
      'Three real, named Puerto Rican dishes worth knowing before you sit down at your family’s table: mofongo (fried green plantains mashed with garlic, olive oil, and pork cracklings, often topped with meat or seafood), alcapurria (a fritter of grated green banana/yautía dough, usually stuffed with picadillo and deep-fried), and asopao (a soupy, gumbo-like rice stew, usually with chicken — not quite the same thing as an "arroz caldoso" elsewhere).',
      'Pasteles deserve their own note because the word is a trap: in general Spanish, "pastel" usually means cake or pastry. In Puerto Rico, pasteles are a savory Christmas dish — a masa of grated root vegetables (yautía, green banana, plantain) and meat, wrapped in banana leaves and boiled, closer to a tamale than anything sweet. If a family member says they’re "making pasteles" in December, don’t expect dessert.',
      'Janguear ("to hang out") is a clean example of a whole category of Puerto Rican slang: an English word (hang, as in "hang out") given a regular Spanish -ear verb ending and conjugated like any other -ar verb — jangueo, jangueas, janguea. Dar pon works the other direction: a fully Spanish idiom with no direct English equivalent — pon is a ride/lift, and dar pon or pedir un pon are how Puerto Ricans actually talk about giving or asking for one: ¿Me das un pon? (Can you give me a ride?).',
      'Pana and corillo both live in "friend" territory but aren’t identical: pana (also common in Venezuela and the Dominican Republic, not exclusively PR) means a friend, usually a close one — mi pana. Corillo refers to the group itself, your whole circle of friends: salí con el corillo (I went out with my friend group).',
      'Titi is the word you’ll actually hear for "aunt" in casual, warm family speech — tía still exists and is understood everywhere, but titi (sometimes tete for an uncle, though that one is used far less consistently) is what a Puerto Rican kid grows up calling the actual person. Mijo/mija (a contraction of mi hijo/mi hija) gets used even more broadly than literally "my son/my daughter" — a parent, grandparent, or family friend will say it affectionately to someone much younger than them, without literally claiming parentage.',
      'Sourcing note, same caveat as the other pr- lessons in this course: this vocabulary is drawn from general/learner references on Puerto Rican Spanish, not an exhaustive academic survey — spelling and usage can vary family to family and generation to generation (jangueo vs. janguear, titi used alongside tía). Treat this as a solid starting point, and your own family’s actual usage as the final word.',
    ],
    checks: [
      {
        prompt: 'What is mofongo?',
        options: ['A sweet pastry', 'Mashed fried green plantains with garlic and pork cracklings', 'A type of public bus'],
        answer: 'Mashed fried green plantains with garlic and pork cracklings',
        explanation: 'Mofongo is one of Puerto Rico’s signature dishes — fried plantains mashed with garlic, olive oil, and pork cracklings, often topped with meat or seafood.',
      },
      {
        prompt: 'Fill in the blank: "¿Me ___ un pon al aeropuerto?" (Can you give me a ride to the airport?)',
        answer: 'das',
        explanation: 'dar pon is the Puerto Rican idiom for giving someone a ride — pon is the ride itself, and dar (conjugated das for tú) is the verb that gives it.',
      },
      {
        prompt: 'In casual Puerto Rican family speech, what does "titi" mean?',
        options: ['Grandmother', 'A warm, everyday word for aunt', 'A formal title for an elder'],
        answer: 'A warm, everyday word for aunt',
        explanation: 'titi is what most Puerto Rican kids actually call their aunt growing up — tía still exists and is understood, but titi is the warmer, more common family-speech version.',
      },
    ],
    productionPrompts: [
      'Describe what’s actually in your (or your family’s) nevera right now — at least 2 sentences, using "la nevera," not "el refrigerador."',
      'Write a real text message you’d send a pana, asking if they can dar pon somewhere — keep it casual, the way you’d actually text it.',
    ],
  },
  {
    id: 'code-meshing-identity',
    scope: 'pr',
    title: 'Spanish, English, and in-between',
    objective: 'If you already catch yourself mixing English and Spanish mid-sentence with family, that’s not a sign you don’t know Spanish well enough — it’s a real, well-studied bilingual skill with its own grammar, and this lesson is about using it on purpose instead of feeling like you need to apologize for it.',
    input: [
      'Code-switching and code-meshing are real, well-studied linguistic terms for alternating or blending two languages within a conversation or even a single sentence — not "broken" Spanish, English, or some in-between half-language. Decades of research (Shana Poplack’s foundational work on Puerto Rican bilinguals in New York is some of the most-cited in the field) show fluent code-switchers follow real grammatical rules most of the time, not random insertion. If you want the fuller social/historical angle — Duany’s point that language and identity aren’t the same thing, Zentella’s research on Nuyorican dual identity, the Nuyorican Poets Café — see Culture →; this lesson is about actually using the skill, not just reading about it.',
      'Inter-sentential switching happens between whole sentences or clauses, each one staying fully grammatical in its own language: "Me encanta el pernil que hace mi abuela. I could eat it every single day." Nothing inside either sentence is mixed — the switch happens at the biggest possible boundary, the seam between two complete thoughts.',
      'Intra-sentential switching happens mid-sentence, and this is where the real grammar shows up: the switch tends to land at a natural phrase boundary — right before a noun phrase, a verb phrase, or a clause — not in the middle of one. "Voy a hacer mi tarea before I lose the light" switches cleanly at the edge of a full clause. "Tengo que ir to the store antes de que cierre" switches right at a prepositional phrase’s edge. Both sound natural to a fluent bilingual ear because the switch respects each language’s own sentence structure.',
      'Compare that to a switch that breaks the pattern: "Teng-o que ir to the store" — splitting tengo itself in half mid-word — sounds wrong to any bilingual speaker, fluent or not, for the same reason splitting any single word between two languages always sounds wrong. That’s the actual evidence this is grammar, not randomness: speakers who’ve never studied linguistics still reliably reject the mid-word break and accept the phrase-boundary switch, every time, without being taught the rule explicitly.',
      'A specific, teachable pattern you’ll hear constantly from Puerto Rican and Nuyorican speakers: English verb roots get folded into regular -ar conjugation, the exact same pattern you already know from hablar. textear (to text): texteo, texteas, textea, texteamos, textean. Three more real, widely used ones: parquear (to park a car — not the more formal estacionar, but what people actually say), lonchear (to have lunch), printear (to print, alongside the more formal imprimir).',
      'These aren’t mistakes or a sign of "forgetting" Spanish — they’re new vocabulary built the same way Spanish has always built vocabulary, by taking a root and applying a regular conjugation pattern to it. The verb root changed (an English word instead of a Latin one), but the grammar doing the work is 100% real, standard Spanish -ar conjugation, the same five endings you use on every other -ar verb.',
      'Here’s the part worth saying directly: this isn’t a lesser, "watered-down," or incomplete version of either language. Linguists treat a fluent bilingual’s code-switching/code-meshing as its own coherent system, with its own real rules — not two languages leaking into each other by accident. If you already catch yourself mixing English and Spanish mid-sentence with your family, that’s not something to train out of yourself before you’ll "really" know Spanish. It’s evidence you’re already doing something a monolingual speaker can’t do at all.',
      'You’re allowed to write this way too, not just speak it — a text to a cousin, a journal entry, a sentence in Tutor Chat. Code-meshing in writing follows the same logic as speech: pick whichever word or phrase actually comes to mind first, mid-sentence if that’s how it naturally lands, instead of translating a thought into "pure" Spanish (or "pure" English) before you’re allowed to say it.',
    ],
    checks: [
      {
        prompt: 'Which of these is the kind of switch a fluent bilingual speaker would actually produce (and accept as sounding right)?',
        options: ['Tengo que ir to the store antes de que cierre.', 'Teng-o que ir to the store antes de que cierre.'],
        answer: 'Tengo que ir to the store antes de que cierre.',
        explanation: 'Real code-switching lands at a phrase boundary — right before "to the store" — never splitting a single word like tengo in half; that mid-word break is what every fluent bilingual rejects, switched language or not.',
      },
      {
        prompt: 'Conjugate "textear" (to text) for "nosotros," following the same regular -ar pattern as hablar:',
        answer: 'texteamos',
        explanation: 'textear takes an English root but conjugates with completely regular -ar endings: text + eamos = texteamos, same pattern as habl + amos = hablamos.',
      },
      {
        prompt: 'What do linguists who study fluent code-switchers (like Shana Poplack’s research on Puerto Rican bilinguals in New York) actually find?',
        options: ['Switching is random — a sign the speaker never fully learned either language', 'Switching follows real grammatical patterns and reflects strong command of both languages'],
        answer: 'Switching follows real grammatical patterns and reflects strong command of both languages',
        explanation: 'Fluent code-switching is rule-governed, not random insertion — the opposite of the "doesn’t really know either language" stereotype it’s often judged by.',
      },
    ],
    productionPrompts: [
      'Write a short text message (3-4 lines) to a cousin or friend, mixing English and Spanish the way you’d actually text it — don’t force a switch in or force yourself to stay in one language the whole time, just write it the way it would really come out.',
      'Pick one of textear, parquear, lonchear, or printear, conjugate it for a person other than "yo," and use it in one real sentence about something you actually did or do.',
    ],
  },
  // ---- Level 6: "Living in the language" (year two and beyond — maintenance, not a finish line) ----
  {
    id: 'extensive-reading-ladder',
    scope: 'shared',
    title: 'Reading real Spanish',
    objective: 'Reading grows your Spanish faster than almost anything else once you can do it for real — but only if you read in a way that keeps you reading, not stuck looking up every third word.',
    input: [
      'There are two genuinely different ways to read, and this app already does one of them: intensive reading is what Lessons and Reference’s grammar tables are — slow, precise, look-up-everything study of a short passage. Extensive reading is the opposite: reading a lot, for enjoyment and exposure, at a level where you already understand roughly 90%+ of the words without a dictionary. Both are real, useful skills — this lesson is specifically about building the second one, since nothing else in this app does.',
      'Here’s why most people who try extensive reading quit within a chapter: they start with something too hard. If you’re stopping to look up a word every sentence or two, you’re not actually reading anymore — you’re decoding, one word at a time, which is exhausting and defeats the entire point. Extensive reading only works at a level where you can move through pages at something close to a normal reading pace.',
      'That’s what the "ladder" really is: starting a level too hard, not a lack of discipline, is the thing that actually kills the habit — so the fix is picking an easier book, not trying harder on a book that’s wrong for you yet.',
      'Reference’s real reading list (the "Reference" page in this app, not a new list — go there to actually pick something) is already organized as that ladder: beginner-tier graded readers and short stories (Easy Spanish Reader, Spanish Short Stories for Beginners Vols. 1 and 2) are written specifically so a first-time reader can get through them without a dictionary; intermediate-tier real novels and memoirs (Spanish Short Stories for Intermediate Learners, Cuando era puertorriqueña, Como agua para chocolate, Sin noticias de Gurb) use natural, un-simplified prose but stay approachable; advanced-tier novels (Marina) are denser, fully literary Spanish with no training wheels. Climb it in that order — don’t skip to a 300-page novel because the beginner stuff looks too easy to bother with; "too easy" is exactly the point at first.',
      'A concrete signal for when to move up: once you can get through a whole chapter (or several pages) at your current level without needing to stop more than a couple of times to check a word, that level has done its job — the next rung is ready for you. If you’re still stopping constantly, stay where you are; there’s no prize for rushing the ladder.',
      'The single skill that actually makes extensive reading work, more than book choice: what to do about a word you don’t know. The rule — if you can still follow what the sentence means overall without that word, skip it and keep reading; only stop and look it up if not knowing that one word breaks the whole sentence, so you genuinely can’t tell what’s happening. Most unknown words clear up from context a page or two later anyway. Skip this rule and extensive reading quietly turns back into intensive reading, word by word, which is the exact thing you’re trying to get away from.',
      'This lesson’s job was teaching the strategy, not handing you a book — the real list, tagged by level and, where it matters, by dialect (Cuando era puertorriqueña is tagged for Puerto Rican Spanish, Sin noticias de Gurb and Marina for Peninsular Spanish, Como agua para chocolate for Mexican Spanish), lives on Reference. Go there, find your level and your dialect if it has one, and start the book you can actually get through this week — not the one that sounds most impressive.',
    ],
    checks: [
      {
        prompt: 'What actually makes reading "extensive" rather than "intensive"?',
        options: [
          'Reading a lot, at a level you understand well enough to not need a dictionary',
          'Reading slowly and looking up every unfamiliar word for precision',
        ],
        answer: 'Reading a lot, at a level you understand well enough to not need a dictionary',
        explanation: 'Intensive reading (what Lessons/Reference’s grammar tables already give you) is the slow, look-everything-up mode. Extensive reading is volume- and comprehension-driven — understanding roughly 90%+ without stopping — which is what this lesson is building.',
      },
      {
        prompt: 'Fill in the blank: comfortable extensive reading means understanding roughly ___ of the page without a dictionary.',
        answer: '90%',
        explanation: 'That’s the rough threshold that keeps reading feeling like reading instead of decoding — well below it, and you’re stopping so often the habit stops being sustainable.',
      },
      {
        prompt: 'You’re reading a page and hit a word you don’t know, but you can still tell exactly what the sentence means without it. What should you do?',
        options: ['Stop and look it up before continuing', 'Skip it and keep reading'],
        answer: 'Skip it and keep reading',
        explanation: 'Only stop when not knowing the word breaks the sentence’s meaning entirely. Stopping for every unknown word you could otherwise follow around is exactly what turns extensive reading back into intensive reading by accident.',
      },
    ],
    productionPrompts: [
      'Open Reference’s reading list (it’s organized by level, with your own dialect’s pick surfaced first). Write 2-3 sentences: which book you’d actually start with this week, what level it’s tagged at, and why you picked that one over the others.',
      'Next time you read anything real in Spanish — a text, a label, a song lyric, a page of one of these books — notice one word you didn’t know but could skip without losing the sentence. Write down what the word was and how you still followed the sentence without it.',
    ],
  },
  {
    id: 'media-habit',
    scope: 'shared',
    title: 'Spanish in your daily life',
    objective:
      'This is maintenance, not acquisition — the question for a Level 6 media habit isn’t "am I learning something new from this," it’s "do I understand and enjoy most of this, regularly."',
    input: [
      'Comprehensible, enjoyable input consumed regularly — not studied — is what keeps a language alive once you’re past the acquisition phase. That’s a real shift in what "good input" means: at Level 0-5, input was there to teach you something; here, its job is just to keep Spanish genuinely running through your week, the same way you keep reading in your first language without "studying" most of it.',
      'Immersion (the feature, not this lesson) already covers the foundational habits worth having running at all times: watching shows/movies with Spanish subtitles instead of English ones, looping a small set of Spanish songs you actually like instead of chasing a constantly-new playlist, and switching a few phone apps to Spanish. Those stay exactly as useful at Level 6 as they were when you started — this lesson isn’t re-teaching them, it’s building on top of them.',
      'The genuinely new angle Immersion doesn’t cover: a regular Spanish-language news or podcast habit. News and podcasts fill a different gap than shows or songs — they’re current (today’s actual world, not a fixed script), spoken-register (closer to how people really talk than a song’s lyrics or a show’s written dialogue), and often slower and more clearly enunciated than fast conversational speech, because a host or anchor is usually speaking to be understood by a wide audience, not just to a friend.',
      'Pick a format that matches something you’d actually read or listen to in English anyway — checking a Spanish-language news site’s headlines over coffee, or a specific podcast category you already like (interview shows, true crime, history, comedy) in Spanish instead of English. Matching your real interests is what makes this a habit instead of a chore — the same "pick something you’d watch anyway" logic Immersion already uses for shows.',
      'How to tell a habit has gotten too easy to be doing real work anymore: you understand it effortlessly, without pausing or re-reading/re-listening; you can’t remember the last time it taught you a word or phrase you didn’t already know; your mind can wander and you still follow it completely. None of that is bad — it means the habit succeeded — but "succeeded" at this level means it’s time to escalate, not time to stop.',
      'What escalating actually looks like in practice, concretely: a show moves from Spanish subtitles on to subtitles off entirely; a podcast moves from a produced, edited interview show (where hosts speak clearly and in turns) to a more natural conversational format — a call-in show, friends talking over each other, unscripted vlogging — where real speech is faster, messier, and full of the overlapping/trailing-off patterns scripted or produced speech edits out.',
      'The goal isn’t finishing a checklist of harder and harder media — it’s having Spanish genuinely mixed into normal daily life, the same way Immersion framed its own habits from day one. A rotating stack of 2-3 active habits (one show/song habit, one news/podcast habit, maybe one escalated one you’re working up to) is plenty; this is about what’s still running next year, not about stacking on more than you can sustain.',
    ],
    checks: [
      {
        prompt: 'What’s the actual bar for whether a Level 6 media habit is "working" — understanding and enjoying most of it, or learning something new from it every time?',
        options: ['Learning something new every time', 'Understanding and enjoying most of it, regularly'],
        answer: 'Understanding and enjoying most of it, regularly',
        explanation: 'At this level the goal is maintenance, not new acquisition — a habit succeeding looks like effortless, regular understanding, not a constant stream of new vocabulary.',
      },
      {
        prompt: 'Name one new kind of media this lesson adds that Immersion doesn’t already cover, and say briefly why it fills a different gap than shows or songs.',
        answer: 'News or podcasts — spoken-register, current, and often clearer/slower than fast conversational speech',
        explanation: 'Shows and songs are either scripted/written or lyrical; news and podcasts are current, spoken to be broadly understood, and usually slower and more clearly enunciated than two native speakers talking to each other.',
      },
      {
        prompt: 'You’ve followed a subtitled show for months and now understand it completely without ever needing to look at the subtitles. What should you do?',
        options: ['Keep it exactly as is — it’s still working, don’t touch it', 'Turn the subtitles off, or move to something genuinely harder'],
        answer: 'Turn the subtitles off, or move to something genuinely harder',
        explanation: 'Effortless, no-pause understanding is the signal a habit has gotten too easy to be doing real work anymore — the response is escalation, not abandoning the habit or leaving it unchanged.',
      },
    ],
    productionPrompts: [
      'Pick one real Spanish-language news source or podcast (not a hypothetical one) and actually bookmark or subscribe to it today. Then write 2-3 sentences in Spanish about what you expect to understand easily versus where you think you’ll struggle.',
      'Think of one Immersion habit (a show, a song rotation, a phone app) you’ve had running for a while. Write in Spanish whether it still challenges you at all — and if it doesn’t, name the specific next step up you’ll actually take (subtitles off, a harder podcast register, etc.), not just "make it harder."',
    ],
  },
  {
    id: 'long-form-conversation',
    scope: 'shared',
    title: 'Harder conversations',
    objective: 'Every tool for this already exists in your head — subjunctive, si-clauses, discourse connectors, register-switching. This lesson is the first time you’re asked to use several of them together, in one real back-and-forth, instead of one at a time.',
    input: [
      'Every piece you need for a real, sustained conversation is already built: the subjunctive lessons gave you how to express doubt and opinion (no creo que sea cierto, dudo que..., es posible que...), si-clauses gave you how to float a hypothetical (si yo fuera tú..., si pudiera...), discourse connectors gave you how to actually bridge one idea to the next instead of a string of disconnected sentences (o sea, pues, entonces, igual), and register-switching gave you a tú/usted sense of tone. This lesson isn’t a new grammar point — it’s the first time you’re asked to use several of those tools in the same conversation, back to back, the way a real conversation actually demands.',
      'The single biggest difference between a real conversation and a scripted exchange is whether you ask a genuine follow-up question. Answering and stopping — tutor: "¿Qué opinas de las redes sociales?" you: "No me gustan." — ends the exchange right there. Add a follow-up and it keeps going: ¿Y tú qué piensas? (And what do you think?), ¿Por qué dices eso? (Why do you say that?), ¿Tú crees que...? (Do you think that...?) turn your answer into the start of the next exchange instead of its end.',
      'Disagreeing with a flat "no" shuts a conversation down just as fast as answering and stopping does. Softer, more natural ways to push back while still making your actual point: no estoy tan seguro/a de eso (I’m not so sure about that), lo veo de otra manera (I see it differently), entiendo tu punto, pero... (I get your point, but...), tienes razón en parte, pero... (you’re partly right, but...). All four let you actually disagree — they’re not a way of avoiding disagreement, just a way of doing it like a real conversation partner would, not like an argument.',
      'A flat opinion (Es bueno. Es malo.) reads as a one-line judgment; a nuanced one sounds like you actually thought about it: me parece que... (it seems to me that...) states a real opinion of your own — note it normally takes the indicative, the same way creo que does, since stating your own view affirmatively isn’t the doubt the subjunctive-triggers lesson covered (though no me parece que + subjunctive works exactly like no creo que did). depende de... (it depends on...) sets up a condition without fully committing to one side, and por un lado... por otro lado... (on one hand... on the other hand...) lets you hold two sides of an issue in the same breath — exactly the shape a real debate or opinion exchange takes, not a single verdict.',
      'The moment that derails more real conversations than any grammar gap: not understanding something someone just said. The instinct is to freeze or switch to English — but a short list of clarifying phrases keeps you in Spanish and keeps the conversation moving instead of ending it: ¿Cómo? (a quick, natural "what/come again?"), ¿Puedes repetir eso? (Can you repeat that?), ¿Qué quiere decir "X"? (What does "X" mean?), ¿Puedes explicarlo de otra manera? (Can you explain it another way?). Every one of these is a normal thing a native speaker says constantly, not a beginner’s crutch — using one is what makes a conversation recoverable instead of over.',
      'What a "harder conversation" concretely looks like in Tutor Chat: pick one real opinion topic — a show you actually have a take on, a current event, a hypothetical ("¿qué harías si...?") — and deliberately try to sustain 5 or more exchanges on it, not a quick question-and-answer. That’s long enough that you’ll likely need at least one follow-up question, one moment of disagreement or nuance, and realistically one point where you don’t fully understand something the tutor says — real practice for everything above at once, not an isolated drill for each one.',
      'Tutor Chat defaults to a conversational tú register, matching a friendly tutor role — but reading the room still matters here, the same skill from register-switching: if you’re rehearsing a conversation you’d actually have with an older relative or someone you’d address as usted, deliberately switch your own phrasing instead of defaulting to tú just because that’s the app’s normal mode.',
    ],
    checks: [
      {
        prompt: 'Your tutor says "Me parece que el fútbol es el deporte más importante del mundo." Which reply keeps the conversation going instead of just agreeing and stopping?',
        options: ['Sí, tienes razón.', '¿Por qué piensas eso? A mí me gusta más el béisbol.', 'OK.'],
        answer: '¿Por qué piensas eso? A mí me gusta más el béisbol.',
        explanation: 'A genuine follow-up question plus your own opinion keeps the exchange going; "Sí, tienes razón" and "OK" both close the conversation instead of extending it.',
      },
      {
        prompt: 'Rewrite "No, estás equivocado" (No, you’re wrong) as a politer disagreement that still makes your actual point.',
        answer: 'No estoy tan seguro/a de eso',
        explanation: 'Phrases like "no estoy tan seguro/a de eso" or "lo veo de otra manera" disagree just as directly as a flat "no" without its bluntness — you’re still pushing back, just the way a real conversation partner would.',
      },
      {
        prompt: 'Your tutor uses a word you don’t recognize mid-conversation. Instead of switching to English or going silent, what should you say?',
        answer: '¿Qué quiere decir eso?',
        explanation: 'Asking for clarification in Spanish (¿cómo?, ¿puedes repetir eso?, ¿qué quiere decir "X"?) keeps the conversation in Spanish and moving, instead of freezing or switching to English — exactly the moment that derails a real conversation if you don’t have a phrase ready for it.',
      },
    ],
    productionPrompts: [
      'Open Tutor Chat and pick one real opinion — a show, a current event, something you actually disagree with a friend about — and try to sustain at least 5 exchanges on it, using at least one follow-up question and one polite disagreement from this lesson.',
      'Write down, in Spanish, one clarifying question you’d use the next time you don’t understand something mid-conversation — then actually use it for real the next time it happens, in Tutor Chat or with family.',
    ],
  },
  {
    id: 'spanish-journaling',
    scope: 'shared',
    title: 'Thinking in Spanish on paper',
    objective: 'Writing is slower than speaking, and that slowness is the point — it surfaces exactly the gaps fast conversation lets you paper over. This lesson turns the Journal you already have into a real maintenance habit, not just a place notes land automatically.',
    input: [
      'Speaking has momentum on its side: a wrong verb ending or a dropped word often slides by unnoticed because the conversation keeps moving. Writing has no momentum to hide behind — you sit with every sentence, which means you actually notice when "voy a ido" doesn’t look right, in a way you might not catch it out loud. That friction is a feature, not an annoyance; it’s the same "Output-first" idea this whole app is built on (see this app’s own CLAUDE.md), just applied to a slower, more deliberate kind of output than Tutor Chat’s back-and-forth.',
      'You already have the tool for this: "Mi diario de español," the Journal you’ve seen auto-fill with lesson milestones and tutor corrections. Those auto-logged entries are a record of what happened to you in the app. A written reflection you compose yourself — the "＋ Write a note" form — is a different, more active use of the same feature: deliberately producing Spanish, not just reviewing a record of it.',
      'Don’t aim for a polished essay. A few real, honest sentences about your actual day — what you did, who you talked to, what annoyed or pleased you — is a complete entry. Low friction matters more than length here: three true sentences you actually write beat ten you never start.',
      '"Thinking in Spanish on paper" (this lesson’s own title) means starting from what actually happened or what you actually think, in Spanish, rather than forming the sentence in English first and translating it word for word. That’s the exact trap Level 0’s very first lesson (ser vs. tener) was built to break: "I’m 20 years old" translated literally gives you "Soy 20 años," which is wrong, because Spanish doesn’t carve up that idea the same way English does. The same trap shows up at the sentence level in a journal: "I was annoyed at my brother today" translated piece by piece can come out as something like "Yo fui muy molesto en mi hermano hoy" — stiff and wrong in more than one place — where thinking the thought directly in Spanish gives you something more natural, like "Mi hermano me molestó hoy."',
      'The real test comes mid-entry, the moment you don’t know a word for something you actually want to say. Stopping to look it up right there breaks your flow and turns writing practice into a dictionary errand. Two better moves: write the English word in brackets and keep going — "Fui al [DMV] a renovar mi licencia" — and look it up after you finish the entry; or rephrase around the gap using words you do know, which is its own real production skill (circumlocution), not a workaround to feel bad about — "fui a la oficina donde se renuevan las licencias" instead of reaching for a word you don’t have yet.',
      'Journaling is also a natural place to process something that actually matters to you, not just log a day. Adrian’s own reason for building this whole app was reconnecting with family and thinking in Spanish instead of translating — a real family memory, a conversation you had (or wish you’d had) with a relative, or a question you want to ask someone in your family makes a far more meaningful entry than a generic "describe your day," and it gives you real vocabulary you’ll actually need the next time that conversation happens for real.',
      'Rereading old entries later is part of the habit too, not an afterthought: a line you wrote a few months ago, in your own words about your own life, is a better review prompt than a random flashcard — you’ll notice both how a phrase you once reached around now comes easily, and which gaps are still there.',
    ],
    checks: [
      {
        prompt: 'Why does writing in your Journal tend to expose mistakes that fast spoken conversation can let slide by?',
        options: [
          'Because the Journal feature automatically corrects your Spanish as you type',
          'Because writing is slower, so a wrong verb ending or word choice doesn’t get carried past you by momentum the way it can in quick speech',
          'Because journal entries are graded on grammar',
        ],
        answer: 'Because writing is slower, so a wrong verb ending or word choice doesn’t get carried past you by momentum the way it can in quick speech',
        explanation: 'Speech moves fast enough that small errors often slide by unnoticed; writing forces you to sit with each sentence, which is exactly why it catches different gaps than conversation does — not because anything in the app is correcting you.',
      },
      {
        prompt: 'You’re mid-entry and don’t know the Spanish word for something you want to say. What should you do instead of stopping to look it up immediately?',
        answer: 'Write the English word in brackets and keep going, or rephrase around it with words you already know',
        explanation: 'Stopping to look up a word breaks your flow and turns writing practice into a dictionary errand. Bracketing the English word (to look up later) or rephrasing around the gap are both real strategies — the second one, circumlocution, is a genuine production skill, not just a stopgap.',
      },
      {
        prompt: 'Which version is actually "thinking in Spanish on paper," rather than translating an English thought word for word?',
        options: [
          '"Yo fui muy molesto en mi hermano hoy." (built by translating "I was annoyed at my brother today" piece by piece)',
          '"Mi hermano me molestó hoy." (built by thinking directly about what happened, in Spanish)',
        ],
        answer: '"Mi hermano me molestó hoy." (built by thinking directly about what happened, in Spanish)',
        explanation: 'Translating English word for word often forces the wrong structure into Spanish (English "annoyed at" doesn’t map onto "molesto en"). Starting from the event itself and reaching for how Spanish actually expresses it — using molestar as the verb that does the work — gives you the natural sentence, the same trap the ser-vs-tener lesson first taught you to watch for.',
      },
    ],
    productionPrompts: [
      'Open a blank Journal entry and write 3-4 real sentences about something that actually happened today — not an imagined "perfect day." If you hit a word you don’t know partway through, bracket the English word or rephrase around it and keep writing, rather than stopping to look it up.',
      'Write a Journal entry about one real family memory, a conversation you’ve had (or want to have) with a relative, or a question you’d actually want to ask someone in your family — in Spanish, starting from what you actually remember or want to ask, not from an English sentence you translate afterward.',
    ],
  },
  {
    id: 'maintenance-review',
    scope: 'shared',
    title: 'Not losing what you’ve built',
    objective: 'You’ve finished Levels 0-5 — a real amount of grammar, vocabulary, phonology, and culture. None of it stays automatically; this lesson is about the actual system this app uses to keep it, and how to use that system sustainably for years, not weeks.',
    input: [
      'Name the problem honestly: you’ve now been through ser/tener, every verb tense through the subjunctive and compound tenses, object pronouns, commands, Puerto Rican phonology and vocabulary sets, and real culture content. That’s genuinely a lot, and the honest fact — backed by over a century of memory research, not a scare tactic — is that anything you stop actively using will fade. That isn’t a sign you learned it wrong; it’s just how memory works for everyone, which is exactly why this app has a review system at all.',
      'The actual mechanism behind why review works is called the spacing effect, first documented by Hermann Ebbinghaus in 1885 and one of the most replicated findings in learning research since. A fact or phrase reviewed right around the moment you’re about to forget it gets locked in far more durably than the same fact crammed ten times in one sitting, or reviewed so often it never gets the chance to fade and re-strengthen. The timing of the review — catching it near the edge of forgetting — is what does the work, not the raw number of times you’ve seen it.',
      'This app’s Flashcards deck isn’t a vocabulary list someone else built for you. Look at how a card actually gets made (`src/logic/srs.ts`’s `createCardFromMistake`): right now, every real correction Tutor Chat gives you during a conversation automatically becomes its own flashcard (`src/ui/tutorChat.ts`), and you can add any card yourself by hand in Flashcards too. The deck you review is built out of your own actual gaps, not a fixed generic list every learner gets.',
      'Why that matters practically: reviewing something you already have cold wastes a review slot that could’ve gone to something you’re genuinely shaky on. "The 20 phrases you personally got wrong this week" is a far better use of limited review time than "200 words a textbook decided every learner should know" — the app is already doing that sorting for you, since the only things that land in your deck are things you actually got wrong.',
      'The scheduling itself is deterministic plain code, not something the model decides turn to turn (`scheduleNextReview` in `srs.ts` — an SM-2-style algorithm, the same family SuperMemo and Anki are built on). Get a brand-new card right for the first time and it comes back in 1 day; get it right a second time and it jumps to 6 days; every correct review after that multiplies the previous interval by the card’s own "ease factor," which itself nudges up or down depending on how easy or hard you marked it (with a floor, so a card can never spiral down to reviewing every few hours forever).',
      'Get a card wrong — grade it "Again" — and it isn’t deleted or buried somewhere you’ll never see it again: it just resets to 0 repetitions and a 1-day interval, so you see it tomorrow instead of in three weeks. A missed or wrong review means a short reset, never a lost card and never starting the whole deck over.',
      'A realistic cadence for this stage: checking Flashcards for whatever’s actually due a few times a week — three or four short sessions beat one long cram, and definitely beat an everyday-or-nothing streak you’ll eventually break — is enough, because the algorithm is already doing the timing work for you. And missing a review here and there genuinely isn’t the same kind of setback it may have felt like earlier in the course, when skipping a day meant stalling your progress through new lessons. At this stage there’s no new ground to lose, only old ground to keep a light hold on — an occasional missed day just means one card resets to a 1-day interval, not that months of work are gone.',
    ],
    checks: [
      {
        prompt: 'Why does reviewing a phrase right around when you’re about to forget it work better than cramming it many times in one sitting?',
        options: [
          'Reviewing at the edge of forgetting resets the forgetting curve and builds much longer-lasting retention',
          'Cramming produces equally durable memory, just faster',
          'Timing doesn’t matter, only the total number of reviews',
        ],
        answer: 'Reviewing at the edge of forgetting resets the forgetting curve and builds much longer-lasting retention',
        explanation: 'This is the spacing effect Ebbinghaus documented in 1885: timing a review to just before you’d forget something is what makes it stick — cramming or reviewing too often doesn’t give the memory the chance to fade and re-strengthen the way spaced review does.',
      },
      {
        prompt: 'In Think in Spanish, where do new flashcards actually come from right now?',
        answer: 'your own mistakes',
        explanation: '`createCardFromMistake` in src/logic/srs.ts is what builds a card, and Tutor Chat calls it on every real correction it gives you (src/ui/tutorChat.ts) — the deck is personalized to your own actual gaps, not a pre-made generic list.',
      },
      {
        prompt: 'You review a card and grade it "Again" because you got it wrong. How long until it’s due again?',
        answer: '1 day',
        explanation: 'A grade below 3 resets repetitions to 0 and sets the interval back to 1 day in `scheduleNextReview` — the card isn’t lost, it just re-enters the short review cycle so you see it again soon, not that you’ve undone any progress.',
      },
    ],
    productionPrompts: [
      'Open Flashcards right now, clear out whatever’s actually due, and write one sentence in Spanish about how many cards were waiting and whether any of them surprised you.',
      'Decide on your own realistic review cadence for this stage — for example, three set days a week rather than "every day forever" — and write that plan down as a sentence in Spanish, something you can actually keep.',
    ],
  },
]

export function lessonsForDialect(dialect: DialectId): Lesson[] {
  return LESSONS.filter((lesson) => lesson.scope === 'shared' || lesson.scope === dialect)
}
