import type { DialectId } from '../logic/dialects.ts'

export interface GrammarTable {
  headers: string[]
  rows: string[][]
}

export interface GrammarTopic {
  id: string
  title: string
  summary: string
  table?: GrammarTable
  notes: string[]
  /** A real book in Adrian's own collection that goes deeper on this — a pointer, not a claim the app ships its content. */
  furtherReading?: string
}

/**
 * A fast lookup table, not a sequence — the opposite learning mode from
 * Lessons' guided, one-at-a-time path. Grammar here is standard, widely
 * agreed-upon fact (conjugation patterns), so it doesn't carry the
 * per-claim citations Culture/Immersion use for contested history or
 * research claims — "furtherReading" instead points at which of the real
 * grammar references already in this project's research already covers it,
 * for someone who wants the deeper version of the same quick fact.
 */
export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 'present-regular',
    title: 'Present tense — regular verbs',
    summary: `Spanish verbs fall into three families by their infinitive ending: -ar, -er, -ir. Drop the ending, add the one that matches the subject.`,
    table: {
      headers: ['', '-ar (hablar)', '-er (comer)', '-ir (vivir)'],
      rows: [
        ['yo', 'hablo', 'como', 'vivo'],
        ['tú', 'hablas', 'comes', 'vives'],
        ['él / ella / usted', 'habla', 'come', 'vive'],
        ['nosotros', 'hablamos', 'comemos', 'vivimos'],
        ['ellos / ellas / ustedes', 'hablan', 'comen', 'viven'],
      ],
    },
    notes: [
      `No vosotros row on purpose — same dialect-aware choice the Lessons content makes (see CLAUDE.md): it isn't used in Puerto Rican, Mexican, or almost any Latin American Spanish.`,
    ],
    furtherReading: 'Complete Spanish Step-by-Step (Barbara Bregstein)',
  },
  {
    id: 'ser-vs-estar',
    title: 'Ser vs. estar — two words for "to be"',
    summary: `Ser is for what something fundamentally is; estar is for where it is or what temporary state it's in. Mixing them up is one of the most common heritage-learner slips, since English only has one "to be."`,
    notes: [
      `Use ser for identity, origin, profession, permanent traits, time and dates: Soy de Puerto Rico. Es doctora. Son las tres.`,
      `Use estar for location, ongoing emotional/physical states, and the progressive (-ando/-iendo): Estoy en casa. Está cansado. Estamos comiendo.`,
      `Same adjective, different meaning depending which one you use: "Es aburrido" = he/she/it is boring (a trait). "Está aburrido" = he/she is bored (right now).`,
    ],
    furtherReading: 'Complete Spanish All-in-One, 3rd Edition (Gilda Nissenberg)',
  },
  {
    id: 'preterite-vs-imperfect',
    title: 'Preterite vs. imperfect — the two Spanish pasts',
    summary: `English has one simple past ("I ate"); Spanish has two, and picking the right one is less about grammar rules and more about what kind of past action it is — the classic gap for a heritage/returning learner who can recognize both but isn't sure which to produce.`,
    table: {
      headers: ['', 'Preterite: hablar', 'Imperfect: hablar'],
      rows: [
        ['yo', 'hablé', 'hablaba'],
        ['tú', 'hablaste', 'hablabas'],
        ['él / ella / usted', 'habló', 'hablaba'],
        ['nosotros', 'hablamos', 'hablábamos'],
        ['ellos / ellas / ustedes', 'hablaron', 'hablaban'],
      ],
    },
    notes: [
      `Preterite = a completed action, a specific moment: Ayer hablé con mi abuela. (I talked to my grandma yesterday — done, one event.)`,
      `Imperfect = background, habits, "used to," ongoing states in the past: Cuando era niño, hablaba español todos los días. (When I was a kid, I used to speak Spanish every day.)`,
      `Three common irregular imperfects to just memorize: ser → era/eras/era/éramos/eran, ir → iba/ibas/iba/íbamos/iban, ver → veía/veías/veía/veíamos/veían.`,
    ],
    furtherReading: 'Practice Makes Perfect - Spanish Verb Tenses, 2nd Edition (Dorothy Richmond)',
  },
  {
    id: 'common-irregulars',
    title: 'The 8 irregular verbs worth memorizing first',
    summary: `These show up constantly and don't follow the regular -ar/-er/-ir patterns above — worth knowing cold before anything else irregular.`,
    table: {
      headers: ['', 'ser', 'estar', 'ir', 'tener', 'querer', 'poder', 'hacer', 'decir'],
      rows: [
        ['yo', 'soy', 'estoy', 'voy', 'tengo', 'quiero', 'puedo', 'hago', 'digo'],
        ['tú', 'eres', 'estás', 'vas', 'tienes', 'quieres', 'puedes', 'haces', 'dices'],
        ['él / ella / usted', 'es', 'está', 'va', 'tiene', 'quiere', 'puede', 'hace', 'dice'],
        ['nosotros', 'somos', 'estamos', 'vamos', 'tenemos', 'queremos', 'podemos', 'hacemos', 'decimos'],
        ['ellos / ellas / ustedes', 'son', 'están', 'van', 'tienen', 'quieren', 'pueden', 'hacen', 'dicen'],
      ],
    },
    notes: [],
    furtherReading: '501 Spanish Verbs (Christopher Kendris) or The Big Red Book of Spanish Verbs (Ronni L. Gordon, David M. Stillman) — for any other verb not listed here.',
  },
  {
    id: 'object-pronouns',
    title: 'Object pronouns — who/what the action lands on',
    summary: `Once you're past "yo hablo español," these are what let you say "I speak it to her" without naming everyone every time.`,
    table: {
      headers: ['', 'yo', 'tú', 'él / ella / usted', 'nosotros', 'ellos / ellas / ustedes'],
      rows: [
        ['Direct object (receives the action)', 'me', 'te', 'lo / la', 'nos', 'los / las'],
        ['Indirect object (to/for whom)', 'me', 'te', 'le', 'nos', 'les'],
        ['Reflexive (does it to themself)', 'me', 'te', 'se', 'nos', 'se'],
      ],
    },
    notes: [
      `Direct object example: La veo. (I see her/it.) Indirect object example: Le escribo una carta. (I write her/him a letter.) Reflexive example: Me levanto a las siete. (I get myself up at seven.)`,
    ],
    furtherReading: 'Practice Makes Perfect - Spanish Pronouns and Prepositions (Dorothy Richmond)',
  },
  {
    id: 'near-future-and-gustar',
    title: 'Two patterns that unlock a lot of sentences fast',
    summary: `Ir + a + infinitive and gustar-type verbs don't follow the usual "subject does the verb" shape English learners expect — once they click, a huge number of everyday sentences open up.`,
    notes: [
      `Near future: ir (conjugated) + a + infinitive. Voy a comer. (I'm going to eat.) Vamos a hablar español. (We're going to speak Spanish.) Much more common in everyday speech than the "true" future tense (hablaré).`,
      `Gustar flips the subject: the thing liked is the grammatical subject, and the person is an indirect object. Me gusta el café (singular thing → gusta). Me gustan los tacos (plural thing → gustan). It's never "yo gusto" — that would mean "I am likeable," not "I like."`,
    ],
    furtherReading: 'Spanish Grammar in Context, 3rd Edition (Juan Kattan-Ibarra, Angela Howkins)',
  },
  {
    id: 'subjunctive-primer',
    title: 'Subjunctive — a quick-start, not the full story',
    summary: `The subjunctive is the thing most false-beginners/returning learners never fully got to — it's real work, so this is a starting point for recognizing it, not a substitute for the dedicated book below.`,
    notes: [
      `Spot the trigger first — subjunctive almost always follows que after a phrase expressing wish, doubt, emotion, or a command: quiero que, espero que, es importante que, ojalá que, dudo que, no creo que.`,
      `The endings swap families: -ar verbs take the -er/-ir-style endings (hable, hables, hable, hablemos, hablen), and -er/-ir verbs take the -ar-style endings (coma, comas, coma, comamos, coman) — the opposite of the present indicative table above.`,
      `Example: Quiero que hables español conmigo. (I want you to speak Spanish with me.) — notice "hables," not "hablas."`,
    ],
    furtherReading: 'Practice Makes Perfect - Spanish Subjunctive Up Close (Eric W. Vogt)',
  },
]

export interface ReadingRecommendation {
  id: string
  title: string
  author: string
  level: 'beginner' | 'intermediate' | 'advanced'
  format: string
  /** Only set when the book's setting/dialect ties directly to one of the 3 deep-tier dialects. */
  dialect?: DialectId
  description: string
}

/**
 * Extensive reading — a different modality than any scored pillar: no
 * forced-production gate, no scoring, just real books (already in Adrian's
 * own collection) worth picking up once lessons/tutor chat feel too slow.
 * Metadata only (title/author/level/description) — never the book's own
 * text, same copyright boundary as everything else under resources/.
 */
export const READING_RECOMMENDATIONS: ReadingRecommendation[] = [
  {
    id: 'easy-spanish-reader',
    title: 'Easy Spanish Reader',
    author: 'William T. Tardy',
    level: 'beginner',
    format: 'graded reader',
    description: `Three short, simplified narratives built specifically for first-time readers, ending with a condensed retelling of a Mexican history classic — the standard starting point for reading your first real pages of Spanish.`,
  },
  {
    id: 'short-stories-beginners-1',
    title: 'Spanish Short Stories for Beginners, Vol. 1',
    author: 'Olly Richards',
    level: 'beginner',
    format: 'short stories',
    description: `Eight short, self-contained stories written for beginners, each with a summary and vocabulary list — built to be read without a dictionary in hand.`,
  },
  {
    id: 'short-stories-beginners-2',
    title: 'Spanish Short Stories for Beginners, Vol. 2',
    author: 'Olly Richards',
    level: 'beginner',
    format: 'short stories',
    description: `A second set of eight beginner stories in the same series — good for once Vol. 1 starts feeling easy.`,
  },
  {
    id: 'short-stories-intermediate',
    title: 'Spanish Short Stories for Intermediate Learners',
    author: 'Olly Richards',
    level: 'intermediate',
    format: 'short stories',
    description: `Same series, intermediate level — longer sentences and less simplified vocabulary, the natural next step after the beginner volumes.`,
  },
  {
    id: 'cuando-era-puertorriquena',
    title: 'Cuando era puertorriqueña',
    author: 'Esmeralda Santiago',
    level: 'intermediate',
    format: 'memoir',
    dialect: 'pr',
    description: `A memoir of growing up in rural Puerto Rico and then moving to New York as a teenager — real, idiomatic Puerto Rican Spanish, and directly on-theme for anyone (like Adrian) learning to talk with Puerto Rican family.`,
  },
  {
    id: 'como-agua-para-chocolate',
    title: 'Como agua para chocolate',
    author: 'Laura Esquivel',
    level: 'intermediate',
    format: 'novel',
    dialect: 'mx',
    description: `A Mexican novel told partly through recipes, mixing food, family, and magical realism — approachable, vivid prose and a natural pairing with this course's Mexican-dialect content.`,
  },
  {
    id: 'sin-noticias-de-gurb',
    title: 'Sin noticias de Gurb',
    author: 'Eduardo Mendoza',
    level: 'intermediate',
    format: 'novel',
    dialect: 'es',
    description: `A short, very funny novel (an alien stranded in Barcelona, writing a daily log) — genuinely one of the easiest "real" Spanish novels to start with, and a light way into Peninsular Spanish.`,
  },
  {
    id: 'marina',
    title: 'Marina',
    author: 'Carlos Ruiz Zafón',
    level: 'advanced',
    format: 'novel',
    dialect: 'es',
    description: `A gothic mystery novel set in Barcelona — denser, more literary prose than the others here; a good stretch goal once short stories and lighter novels feel comfortable.`,
  },
]

export function readingRecommendationsForDialect(dialect: DialectId): ReadingRecommendation[] {
  const matching = READING_RECOMMENDATIONS.filter((r) => r.dialect === dialect)
  const rest = READING_RECOMMENDATIONS.filter((r) => r.dialect !== dialect)
  return [...matching, ...rest]
}
