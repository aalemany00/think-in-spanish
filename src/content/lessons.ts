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

export interface Lesson {
  id: string
  /** 'shared' = every dialect; otherwise only that dialect's "deep" tier gets it (see CLAUDE.md "Dialect coverage"). */
  scope: 'shared' | DialectId
  title: string
  objective: string
  /** Each string is one paragraph/bullet of teaching content, shown before the checks. */
  input: string[]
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
]

export function lessonsForDialect(dialect: DialectId): Lesson[] {
  return LESSONS.filter((lesson) => lesson.scope === 'shared' || lesson.scope === dialect)
}
