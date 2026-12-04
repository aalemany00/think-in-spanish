/**
 * The multi-year curriculum roadmap (2026-12-03 planning session with Adrian:
 * "this should be a site you have with you for the years you spend learning
 * Spanish"). `RoadmapLevel` is a distinct concept from `Stage` ('guided' |
 * 'open' in types.ts, the existing short-term nav-gating mechanism) — a
 * level is one multi-month leg of the journey; `Stage` still governs what's
 * reachable within whichever level a learner is currently in.
 *
 * Levels are named in plain, non-intimidating language on purpose — the
 * grammar term ("subjunctive," "compound tenses") shows up once you're
 * actually inside a topic, never in the big-picture label a day-one learner
 * sees first. src/ui/roadmap.ts only ever shows topic-level detail for the
 * learner's *current* level; earlier levels collapse to a checkmark, later
 * ones to a title + one line — see that file for why.
 *
 * As of 2026-12-03, every topic across all 7 levels (0-6) points at real,
 * built lesson content (`lessonId` into src/content/lessons.ts) — all 45
 * roadmap topics now have real lessons. Level 6 ("Living in the language")
 * is the last level in this roadmap; there is no Level 7 to build next. The
 * next real piece of remaining work is the upload-your-own-book feature
 * (see CLAUDE.md), not a new curriculum level. Keep this line current if a
 * later re-pass or new level ever gets added, same as CLAUDE.md's status
 * paragraph.
 *
 * `resourceNote` is a plain citation (title + rough chapter range), never
 * the book's actual text — see CLAUDE.md "Going live" section and this
 * level of LOG.md's 2026-12-03 entries for why that line matters. It's
 * deliberately coarse for now; exact page numbers are a follow-up pass
 * once a level's content actually gets built, not guessed at here.
 */

export interface RoadmapTopic {
  id: string
  title: string
  summary: string
  /** Set once a topic has real lesson content built (all topics, as of Level 6). */
  lessonId?: string
  resourceNote?: string
}

export interface RoadmapLevel {
  id: string
  order: number
  title: string
  /** Shown even when this level is collapsed/locked — keep it short and welcoming. */
  blurb: string
  topics: RoadmapTopic[]
}

export const ROADMAP_LEVELS: RoadmapLevel[] = [
  {
    id: 'footing',
    order: 0,
    title: 'Getting your footing',
    blurb: 'The everyday basics — enough to introduce yourself, ask questions, and talk about your day.',
    topics: [
      { id: 'ser-vs-tener', title: 'Talking about yourself', summary: 'ser vs. tener', lessonId: 'ser-vs-tener' },
      { id: 'present-tense-three-families', title: 'Present-tense verbs', summary: 'the three verb families', lessonId: 'present-tense-three-families' },
      { id: 'asking-questions', title: 'Asking questions', summary: 'qué, cómo, dónde, cuándo…', lessonId: 'asking-questions' },
      { id: 'common-irregular-verbs', title: 'Verbs that break the pattern', summary: 'ir, querer, poder', lessonId: 'common-irregular-verbs' },
      { id: 'gustar-and-friends', title: 'Saying what you like', summary: 'gustar and its family', lessonId: 'gustar-and-friends' },
      { id: 'talking-about-family', title: 'Talking about family', summary: 'vocabulary + possessives', lessonId: 'talking-about-family' },
      { id: 'describing-people-ser-estar', title: 'Describing people', summary: 'ser vs. estar, round two', lessonId: 'describing-people-ser-estar' },
      { id: 'preterite-basics', title: 'Something that happened', summary: 'the preterite', lessonId: 'preterite-basics' },
      { id: 'imperfect-basics', title: 'Something that used to happen', summary: 'the imperfect', lessonId: 'imperfect-basics' },
      { id: 'making-plans-ir-a-infinitive', title: 'Making plans', summary: 'ir + a + infinitive', lessonId: 'making-plans-ir-a-infinitive' },
      { id: 'reflexive-daily-routine', title: 'Your daily routine', summary: 'reflexive verbs', lessonId: 'reflexive-daily-routine' },
      { id: 'ordering-food-small-talk', title: 'Putting it together', summary: 'ordering food, small talk', lessonId: 'ordering-food-small-talk' },
      { id: 'pr-greetings-and-everyday-words', title: 'How your family actually talks', summary: 'PR greetings & everyday words', lessonId: 'pr-greetings-and-everyday-words' },
      { id: 'pr-pronunciation-patterns', title: 'Recognizing the accent', summary: 'PR pronunciation patterns', lessonId: 'pr-pronunciation-patterns' },
    ],
  },
  {
    id: 'real-conversations',
    order: 1,
    title: 'Having real conversations',
    blurb: 'Past vs. used-to, pronouns that replace nouns, giving instructions, comparing things.',
    topics: [
      { id: 'preterite-vs-imperfect', title: 'Past tense, for real this time', summary: 'choosing preterite vs. imperfect on purpose', resourceNote: 'Practice Makes Perfect: Spanish Verb Tenses', lessonId: 'preterite-vs-imperfect' },
      { id: 'object-pronouns', title: 'Replacing nouns with pronouns', summary: 'lo, la, le, and stacking them', resourceNote: 'Practice Makes Perfect: Spanish Pronouns and Prepositions', lessonId: 'object-pronouns' },
      { id: 'commands', title: 'Telling someone what to do', summary: 'tú / usted / ustedes commands', resourceNote: 'Spanish Grammar in Context', lessonId: 'commands' },
      { id: 'comparatives-superlatives', title: 'Comparing things', summary: 'more than, the most, as…as', lessonId: 'comparatives-superlatives' },
      { id: 'future-and-conditional', title: 'What will happen, what would happen', summary: 'the real future tense, and the conditional', resourceNote: 'Practice Makes Perfect: Spanish Verb Tenses', lessonId: 'future-and-conditional' },
      { id: 'por-vs-para', title: 'Por vs. para', summary: 'the preposition pair that trips up everyone', resourceNote: 'Practice Makes Perfect: Spanish Pronouns and Prepositions', lessonId: 'por-vs-para' },
      { id: 'relative-pronouns', title: 'Connecting ideas', summary: 'que, quien, lo que', lessonId: 'relative-pronouns' },
      { id: 'negation-patterns', title: 'Saying no the Spanish way', summary: 'nada, nadie, nunca, tampoco', lessonId: 'negation-patterns' },
    ],
  },
  {
    id: 'meaning-not-just-happening',
    order: 2,
    title: 'Saying what you mean, not just what happened',
    blurb: "The part of Spanish that trips up almost every intermediate learner — and the part that unlocks sounding natural.",
    topics: [
      { id: 'subjunctive-formation', title: 'A different way of talking', summary: 'forming the present subjunctive', resourceNote: 'Practice Makes Perfect: The Spanish Subjunctive Up Close', lessonId: 'subjunctive-formation' },
      { id: 'subjunctive-triggers', title: 'When it kicks in', summary: 'doubt, wish, emotion', resourceNote: 'Practice Makes Perfect: The Spanish Subjunctive Up Close', lessonId: 'subjunctive-triggers' },
      { id: 'subjunctive-clauses', title: 'Describing the uncertain', summary: 'noun, adjective, and adverbial clauses', resourceNote: 'Practice Makes Perfect: The Spanish Subjunctive Up Close', lessonId: 'subjunctive-clauses' },
      { id: 'imperfect-subjunctive', title: 'The same idea, in the past', summary: 'imperfect subjunctive', lessonId: 'imperfect-subjunctive' },
      { id: 'si-clauses', title: '"If this, then that"', summary: 'real, unlikely, and contrary-to-fact conditions', lessonId: 'si-clauses' },
    ],
  },
  {
    id: 'then-now-could-be',
    order: 3,
    title: 'Talking about then, now, and what could be',
    blurb: 'Stacking tenses together — "I had already eaten," "I will have finished," and the passive voice.',
    topics: [
      { id: 'present-perfect', title: 'What you have done', summary: 'he hablado', resourceNote: 'Practice Makes Perfect: Spanish Verb Tenses', lessonId: 'present-perfect' },
      { id: 'past-perfect', title: 'What had already happened', summary: 'había hablado', resourceNote: 'Practice Makes Perfect: Spanish Verb Tenses', lessonId: 'past-perfect' },
      { id: 'future-conditional-perfect', title: 'What will have, would have', summary: 'future perfect, conditional perfect', lessonId: 'future-conditional-perfect' },
      { id: 'passive-voice', title: 'When the subject isn’t the one doing it', summary: 'ser + participle, and passive se', lessonId: 'passive-voice' },
    ],
  },
  {
    id: 'sounding-like-yourself',
    order: 4,
    title: 'Sounding like yourself in Spanish',
    blurb: 'The texture that makes Spanish sound like you, not a textbook — idioms, tone, and natural connectors.',
    topics: [
      { id: 'ser-estar-exceptions', title: 'The exceptions worth knowing', summary: 'idiomatic ser/estar cases', lessonId: 'ser-estar-exceptions' },
      { id: 'wider-gustar-family', title: 'More backwards verbs', summary: 'faltar, quedar, parecer, hacer falta', lessonId: 'wider-gustar-family' },
      { id: 'diminutives', title: 'Making things smaller, or warmer', summary: 'diminutives and augmentatives', lessonId: 'diminutives' },
      { id: 'discourse-connectors', title: 'How real conversation flows', summary: 'o sea, pues, entonces, igual', lessonId: 'discourse-connectors' },
      { id: 'register-switching', title: 'Formal vs. casual', summary: 'tú vs. usted, reading the room', lessonId: 'register-switching' },
      { id: 'idioms-and-modismos', title: 'Sayings that don’t translate', summary: 'dialect-aware idioms', lessonId: 'idioms-and-modismos' },
    ],
  },
  {
    id: 'family-spanish',
    order: 5,
    title: "Your family's Spanish",
    blurb: 'Runs alongside the other levels, not after them — the Puerto Rican Spanish track, in real depth.',
    topics: [
      { id: 'pr-phonology-deep', title: 'The accent, in detail', summary: 'aspiration, l/r swaps, elision — with real drills', resourceNote: 'FSI Spanish Headstart for Puerto Rico (public domain)', lessonId: 'pr-phonology-deep' },
      { id: 'pr-vocabulary-sets', title: 'The words your family actually uses', summary: 'home, food, slang, family terms', resourceNote: 'Speaking Boricua', lessonId: 'pr-vocabulary-sets' },
      { id: 'code-meshing-identity', title: 'Spanish, English, and in-between', summary: 'Nuyorican identity, without judgment', lessonId: 'code-meshing-identity' },
    ],
  },
  {
    id: 'living-in-the-language',
    order: 6,
    title: 'Living in the language',
    blurb: 'Year two and beyond — maintenance, not a finish line. Real books, real media, real conversation.',
    topics: [
      { id: 'extensive-reading-ladder', title: 'Reading real Spanish', summary: 'graded readers → real novels, in order', resourceNote: 'Sin noticias de Gurb → Marina → Cuando era puertorriqueña', lessonId: 'extensive-reading-ladder' },
      { id: 'media-habit', title: 'Spanish in your daily life', summary: 'news, music, shows — ties into Immersion', lessonId: 'media-habit' },
      { id: 'long-form-conversation', title: 'Harder conversations', summary: 'opinions, debates, real scenarios in Tutor Chat', lessonId: 'long-form-conversation' },
      { id: 'spanish-journaling', title: 'Thinking in Spanish on paper', summary: 'writing your Journal entries in Spanish', lessonId: 'spanish-journaling' },
      { id: 'maintenance-review', title: 'Not losing what you’ve built', summary: 'ongoing spaced review across everything', lessonId: 'maintenance-review' },
    ],
  },
]
