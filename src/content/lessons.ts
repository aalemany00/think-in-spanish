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
]

export function lessonsForDialect(dialect: DialectId): Lesson[] {
  return LESSONS.filter((lesson) => lesson.scope === 'shared' || lesson.scope === dialect)
}
