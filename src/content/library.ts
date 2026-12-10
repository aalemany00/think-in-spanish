/**
 * Catalog for the personal textbook/resource library — see LOG.md
 * 2026-12-02 "Problem #4". Every file here lives under `resources/` on
 * Adrian's own machine (gitignored, never committed — see that folder's own
 * README). Rather than uploading these anywhere, the Library page
 * (`src/ui/library.ts`) loads them straight from a local file picker into
 * this device's own IndexedDB (`src/data/library.ts`/`src/data/
 * localFiles.ts`) — a 2026-12-09 simplification, Adrian's own idea
 * ("the site can store those files on the machine uploading them"), in
 * place of an earlier Firebase Storage design. This catalog only holds
 * metadata + relative paths; `storagePath`'s last path segment must exactly
 * match the real file's name on disk, since that's what the file picker
 * matches against (see `loadLibraryFiles`).
 *
 * `license` is shown honestly in the UI, same "graded, not oversold"
 * standard as Immersion's evidence tags:
 * - 'oer'            — openly licensed (Creative Commons), free to use as-is.
 * - 'public-domain'  — a 1982 US government course, no copyright at all.
 * - 'copyrighted'    — a real, commercially published or copyrighted work;
 *                      this library exists so it's never committed to this
 *                      public repo (see root `.gitignore`), only ever
 *                      loaded from Adrian's own local files, never shared.
 */
import type { DialectId } from '../logic/dialects.ts'

export type LibraryLicense = 'oer' | 'public-domain' | 'copyrighted'

export type LibraryCategory = 'heritage-oer' | 'audio-course' | 'grammar' | 'reader' | 'diaspora-essay'

export interface LibraryFile {
  /** Shown in the UI when an item has more than one file (e.g. one per audio module). Omitted for single-file items. */
  label?: string
  /** Relative to `resources/` locally, and to `users/{uid}/library/` in Storage — see file header. */
  storagePath: string
  kind: 'pdf' | 'audio'
}

export interface LibraryItem {
  id: string
  title: string
  author?: string
  category: LibraryCategory
  license: LibraryLicense
  note: string
  files: LibraryFile[]
  /**
   * Set only when this item's own `note` already states it's written for one
   * dialect specifically (never inferred past what's already claimed there)
   * — most grammar references and general readers are dialect-neutral and
   * stay untagged. Drives the Library page's "loaded sources in a different
   * dialect" callout (`src/ui/library.ts`).
   */
  dialect?: DialectId
}

export const LIBRARY_CATEGORY_LABELS: Record<LibraryCategory, string> = {
  'heritage-oer': 'Heritage-learner textbooks (free, openly licensed)',
  'audio-course': 'Audio course',
  grammar: 'Grammar & verb references',
  reader: 'Readers & novels',
  'diaspora-essay': 'Puerto Rico diaspora essays (CENTRO, Hunter College)',
}

export const LIBRARY_LICENSE_LABELS: Record<LibraryLicense, string> = {
  oer: 'Openly licensed (CC BY-NC-SA)',
  'public-domain': 'Public domain',
  copyrighted: 'Copyrighted — private to your account',
}

const TEXTBOOKS = 'textbooks'
/** Exported so `src/content/audioCourse.ts` can build the same real storagePaths without a second copy of this path. */
export const FSI_DIR = 'textbooks/FSI Spanish Headstart for Puerto Rico (Defense Language Institute, 1982, public domain)'
const DIASPORA = 'puerto-rico-diaspora'

export const LIBRARY_ITEMS: LibraryItem[] = [
  // --- Heritage-learner OER, free to use as-is ---
  {
    id: 'asi-me-expreso',
    title: 'Así me expreso: Discovering Your Spanish Proficiency',
    author: 'Melissa Dae Murphy & Sarah Jey Whitehead (UT Austin COERLL)',
    category: 'heritage-oer',
    license: 'oer',
    note: 'A free, discovery-based intermediate textbook — Chapter 4 ("Quién soy en el mundo") is built entirely around heritage/identity/ancestry.',
    files: [{ storagePath: `${TEXTBOOKS}/Asi me expreso - Discovering Your Spanish Proficiency (Murphy, Whitehead; UT Austin COERLL, CC BY-NC-SA).pdf`, kind: 'pdf' }],
  },
  {
    id: 'estamos-aqui-v1',
    title: 'Estamos aquí! Volumen 1',
    author: 'Spanish Heritage Language OER project',
    category: 'heritage-oer',
    license: 'oer',
    note: 'Front matter for a full heritage-Spanish OER textbook.',
    files: [{ storagePath: `${TEXTBOOKS}/Estamos aqui! Volumen 1 (Spanish Heritage Language textbook, OER, CC BY-NC-SA).pdf`, kind: 'pdf' }],
  },
  {
    id: 'estamos-aqui-cap5',
    title: 'Estamos aquí! — Capítulo 5: La región Noreste',
    author: 'Spanish Heritage Language OER project',
    category: 'heritage-oer',
    license: 'oer',
    note: 'The one chapter of this series focused on the NY/NJ Puerto Rican diaspora — real Nuyorican-relevant content nothing else here covers.',
    files: [{ storagePath: `${TEXTBOOKS}/Estamos aqui! Capitulo 5 - La region Noreste (NY-NJ Puerto Rican diaspora focus, SHL OER, CC BY-NC-SA).pdf`, kind: 'pdf' }],
    dialect: 'pr',
  },
  {
    id: 'reflexiones-sobre-nuestra-lengua',
    title: 'Reflexiones sobre nuestra lengua',
    category: 'heritage-oer',
    license: 'oer',
    note: 'An open-access textbook built specifically for heritage speakers (UT Austin / UMN Open Textbooks).',
    files: [{ storagePath: `${TEXTBOOKS}/Reflexiones sobre nuestra lengua.pdf`, kind: 'pdf' }],
  },

  // --- Audio course, public domain ---
  {
    id: 'fsi-headstart-pr',
    title: 'Spanish Headstart for Puerto Rico',
    author: 'Defense Language Institute (1982)',
    category: 'audio-course',
    license: 'public-domain',
    note: 'A real, government-produced, Puerto-Rico-specific audio course — fills a gap nothing commercial covers. 4 modules, each a short lesson plus a self-evaluation quiz, with a student text and glossary.',
    dialect: 'pr',
    files: [
      { label: 'Student text', storagePath: `${FSI_DIR}/Spanish Headstart for Puerto Rico.pdf`, kind: 'pdf' },
      { label: 'Glossary', storagePath: `${FSI_DIR}/Spanish Headstart for Puerto Rico Glossary.pdf`, kind: 'pdf' },
      { label: 'Module 1 — Unit 1A', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 1 Unit 1A.mp3`, kind: 'audio' },
      { label: 'Module 1 — Unit 1B', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 1 Unit 1B.mp3`, kind: 'audio' },
      { label: 'Module 1 — Unit 2A', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 1 Unit 2A.mp3`, kind: 'audio' },
      { label: 'Module 1 — Unit 2B', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 1 Unit 2B.mp3`, kind: 'audio' },
      { label: 'Module 1 — Unit 3A', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 1 Unit 3A.mp3`, kind: 'audio' },
      { label: 'Module 1 — Unit 3B', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 1 Unit 3B.mp3`, kind: 'audio' },
      { label: 'Module 1 — Self-evaluation quiz', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 1 Self Evaluation Quiz.mp3`, kind: 'audio' },
      { label: 'Module 2 — Unit 1A', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 2 Unit 1A.mp3`, kind: 'audio' },
      { label: 'Module 2 — Unit 1B', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 2 Unit 1B.mp3`, kind: 'audio' },
      { label: 'Module 2 — Unit 1C', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 2 Unit 1C.mp3`, kind: 'audio' },
      { label: 'Module 2 — Unit 2A', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 2 Unit 2A.mp3`, kind: 'audio' },
      { label: 'Module 2 — Unit 2B', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 2 Unit 2B.mp3`, kind: 'audio' },
      { label: 'Module 2 — Unit 3A', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 2 Unit 3A.mp3`, kind: 'audio' },
      { label: 'Module 2 — Unit 3B', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 2 Unit 3B.mp3`, kind: 'audio' },
      { label: 'Module 2 — Unit 3C', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 2 Unit 3C.mp3`, kind: 'audio' },
      { label: 'Module 2 — Self-evaluation quiz', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 2 Self Evaluation Quiz.mp3`, kind: 'audio' },
      { label: 'Module 3 — Unit 1A', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 3 Unit 1A.mp3`, kind: 'audio' },
      { label: 'Module 3 — Unit 1B', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 3 Unit 1B.mp3`, kind: 'audio' },
      { label: 'Module 3 — Unit 1C', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 3 Unit 1C.mp3`, kind: 'audio' },
      { label: 'Module 3 — Unit 2A', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 3 Unit 2A.mp3`, kind: 'audio' },
      { label: 'Module 3 — Unit 2B', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 3 Unit 2B.mp3`, kind: 'audio' },
      { label: 'Module 3 — Unit 3A', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 3 Unit 3A.mp3`, kind: 'audio' },
      { label: 'Module 3 — Unit 3B', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 3 Unit 3B.mp3`, kind: 'audio' },
      { label: 'Module 3 — Self-evaluation quiz', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 3 Self Evaluation Quiz.mp3`, kind: 'audio' },
      { label: 'Module 4 — Unit 1A', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 4 Unit 1A.mp3`, kind: 'audio' },
      { label: 'Module 4 — Unit 1B', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 4 Unit 1B.mp3`, kind: 'audio' },
      { label: 'Module 4 — Unit 2A', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 4 Unit 2A.mp3`, kind: 'audio' },
      { label: 'Module 4 — Unit 2B', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 4 Unit 2B.mp3`, kind: 'audio' },
      { label: 'Module 4 — Self-evaluation quiz', storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - Module 4 Self Evaluation Quiz.mp3`, kind: 'audio' },
    ],
  },

  // --- Grammar & verb references ---
  {
    id: '501-spanish-verbs',
    title: '501 Spanish Verbs',
    author: 'Christopher Kendris & Theodore Kendris',
    category: 'grammar',
    license: 'copyrighted',
    note: 'Conjugation reference, not an exercise book.',
    files: [{ storagePath: `${TEXTBOOKS}/501 Spanish Verbs (Christopher Kendris).pdf`, kind: 'pdf' }],
  },
  {
    id: 'big-red-book-verbs',
    title: 'The Big Red Book of Spanish Verbs',
    author: 'Ronni L. Gordon & David M. Stillman',
    category: 'grammar',
    license: 'copyrighted',
    note: 'A chart-style conjugation reference, a direct alternative to 501 Spanish Verbs.',
    files: [{ storagePath: `${TEXTBOOKS}/The Big Red Book of Spanish Verbs (Ronni L. Gordon, David M. Stillman).pdf`, kind: 'pdf' }],
  },
  {
    id: 'spanish-verbs-made-simpler',
    title: 'Spanish Verbs Made Simple(r)',
    author: 'David Brodsky',
    category: 'grammar',
    license: 'copyrighted',
    note: 'A pattern-based approach to verbs, instead of rote lookup.',
    files: [{ storagePath: `${TEXTBOOKS}/Spanish Verbs Made Simple(r) (David Brodsky).pdf`, kind: 'pdf' }],
  },
  {
    id: 'assimil-spanish-with-ease',
    title: 'Assimil Spanish with Ease',
    author: 'J. Antón, John Smellie',
    category: 'grammar',
    license: 'copyrighted',
    note: 'Book + audio hybrid — the best-evidenced fit for converting existing reading/grammar knowledge into active listening and speaking.',
    files: [{ storagePath: `${TEXTBOOKS}/Assimil Spanish with Ease (J. Anton, John Smellie).pdf`, kind: 'pdf' }],
  },
  {
    id: 'complete-spanish-all-in-one',
    title: 'Complete Spanish All-in-One, 3rd Edition',
    author: 'Gilda Nissenberg',
    category: 'grammar',
    license: 'copyrighted',
    note: 'A single self-study core grammar text.',
    files: [{ storagePath: `${TEXTBOOKS}/Complete Spanish All-in-One, 3rd Edition (Gilda Nissenberg).pdf`, kind: 'pdf' }],
  },
  {
    id: 'complete-spanish-step-by-step',
    title: 'Complete Spanish Step-by-Step',
    author: 'Barbara Bregstein',
    category: 'grammar',
    license: 'copyrighted',
    note: 'A beginner-through-intermediate grammar course.',
    files: [{ storagePath: `${TEXTBOOKS}/Complete Spanish Step-by-Step (Barbara Bregstein).pdf`, kind: 'pdf' }],
  },
  {
    id: 'madrigals-magic-key',
    title: "Madrigal's Magic Key to Spanish",
    author: 'Margarita Madrigal',
    category: 'grammar',
    license: 'copyrighted',
    note: 'Beginner-friendly, mnemonic-heavy approach.',
    files: [{ storagePath: `${TEXTBOOKS}/Madrigal's Magic Key to Spanish (Margarita Madrigal).pdf`, kind: 'pdf' }],
  },
  {
    id: 'pmp-pronouns-prepositions',
    title: 'Practice Makes Perfect: Spanish Pronouns and Prepositions',
    author: 'Dorothy Richmond',
    category: 'grammar',
    license: 'copyrighted',
    note: 'Exercise-focused workbook.',
    files: [{ storagePath: `${TEXTBOOKS}/Practice Makes Perfect - Spanish Pronouns and Prepositions (Dorothy Richmond).pdf`, kind: 'pdf' }],
  },
  {
    id: 'pmp-subjunctive',
    title: 'Practice Makes Perfect: The Spanish Subjunctive Up Close',
    author: 'Eric W. Vogt',
    category: 'grammar',
    license: 'copyrighted',
    note: 'Exercise-focused workbook with an answer key, specifically on the subjunctive.',
    files: [{ storagePath: `${TEXTBOOKS}/Practice Makes Perfect - Spanish Subjunctive Up Close (Eric W. Vogt).pdf`, kind: 'pdf' }],
  },
  {
    id: 'pmp-verb-tenses',
    title: 'Practice Makes Perfect: Spanish Verb Tenses, 2nd Edition',
    author: 'Dorothy Richmond',
    category: 'grammar',
    license: 'copyrighted',
    note: 'Exercise-focused workbook on verb tenses — pairs well with Complete Spanish All-in-One above.',
    files: [{ storagePath: `${TEXTBOOKS}/Practice Makes Perfect - Spanish Verb Tenses, 2nd Edition (Dorothy Richmond).pdf`, kind: 'pdf' }],
  },
  {
    id: 'practising-spanish-grammar',
    title: 'Practising Spanish Grammar',
    author: 'Angela Howkins, Richard Pountain & Teresa de Carlos',
    category: 'grammar',
    license: 'copyrighted',
    note: 'Companion exercise book to the Routledge grammar-reference line.',
    files: [{ storagePath: `${TEXTBOOKS}/Practising Spanish Grammar (Angela Howkins, Pountain).pdf`, kind: 'pdf' }],
  },
  {
    id: 'schaums-outline',
    title: "Schaum's Outline of Spanish Grammar",
    author: 'Conrad J. Schmitt',
    category: 'grammar',
    license: 'copyrighted',
    note: 'Fits "studied Spanish in school and stopped using it" closely — ~368 exercises with answers, verb charts, Latin American usage notes.',
    files: [{ storagePath: `${TEXTBOOKS}/Schaum's Outline of Spanish Grammar (Conrad J. Schmitt).pdf`, kind: 'pdf' }],
  },
  {
    id: 'spanish-grammar-in-context',
    title: 'Spanish Grammar in Context, 3rd Edition',
    author: 'Juan Kattán-Ibarra & Angela Howkins',
    category: 'grammar',
    license: 'copyrighted',
    note: 'A university-level reference grammar.',
    files: [{ storagePath: `${TEXTBOOKS}/Spanish Grammar in Context, 3rd Edition (Juan Kattan-Ibarra, Angela Howkins).pdf`, kind: 'pdf' }],
  },
  {
    id: 'speaking-boricua',
    title: 'Speaking Boricua: A Guide to Puerto Rican Spanish',
    author: 'Jared Romey',
    category: 'grammar',
    license: 'copyrighted',
    note: 'A colloquial, informal-register guide to Puerto Rican Spanish specifically — the real scholarly source behind PR lexicography (Tesoro.pr) is free online, but this is the closest consumer-level PR phrasebook.',
    files: [{ storagePath: `${TEXTBOOKS}/Speaking Boricua - A Guide to Puerto Rican Spanish (Jared Romey).pdf`, kind: 'pdf' }],
    dialect: 'pr',
  },

  // --- Readers & novels ---
  {
    id: 'easy-spanish-reader',
    title: 'Easy Spanish Reader, 3rd Edition',
    author: 'William T. Tardy',
    category: 'reader',
    license: 'copyrighted',
    note: 'A long-running classic graded reader.',
    files: [{ storagePath: `${TEXTBOOKS}/Easy Spanish Reader, 3rd Edition (William T. Tardy).pdf`, kind: 'pdf' }],
  },
  {
    id: 'short-stories-beginners-1',
    title: 'Spanish Short Stories for Beginners, Vol. 1',
    author: 'Olly Richards',
    category: 'reader',
    license: 'copyrighted',
    note: 'Graded reader for beginners.',
    files: [{ storagePath: `${TEXTBOOKS}/Spanish Short Stories for Beginners, Vol. 1 (Olly Richards).pdf`, kind: 'pdf' }],
  },
  {
    id: 'short-stories-beginners-2',
    title: 'Spanish Short Stories for Beginners, Vol. 2',
    author: 'Olly Richards',
    category: 'reader',
    license: 'copyrighted',
    note: 'Graded reader for beginners.',
    files: [{ storagePath: `${TEXTBOOKS}/Spanish Short Stories for Beginners, Vol. 2 (Olly Richards).pdf`, kind: 'pdf' }],
  },
  {
    id: 'short-stories-intermediate',
    title: 'Spanish Short Stories for Intermediate Learners',
    author: 'Olly Richards',
    category: 'reader',
    license: 'copyrighted',
    note: 'Graded reader for intermediate learners — the natural next step after the Beginners volumes above.',
    files: [{ storagePath: `${TEXTBOOKS}/Spanish Short Stories for Intermediate Learners (Olly Richards).pdf`, kind: 'pdf' }],
  },
  {
    id: 'sin-noticias-de-gurb',
    title: 'Sin noticias de Gurb',
    author: 'Eduardo Mendoza',
    category: 'reader',
    license: 'copyrighted',
    note: 'A short, comic novel — a good first real novel (Spain).',
    files: [{ storagePath: `${TEXTBOOKS}/Sin noticias de Gurb (Eduardo Mendoza).pdf`, kind: 'pdf' }],
    dialect: 'es',
  },
  {
    id: 'marina',
    title: 'Marina',
    author: 'Carlos Ruiz Zafón',
    category: 'reader',
    license: 'copyrighted',
    note: 'Easier than this author\'s La sombra del viento — a good first real novel (Spain).',
    files: [{ storagePath: `${TEXTBOOKS}/Marina (Carlos Ruiz Zafón).pdf`, kind: 'pdf' }],
    dialect: 'es',
  },
  {
    id: 'como-agua-para-chocolate',
    title: 'Como agua para chocolate',
    author: 'Laura Esquivel',
    category: 'reader',
    license: 'copyrighted',
    note: 'Intermediate-advanced — the strongest "first real novel" pick for Mexican Spanish.',
    files: [{ storagePath: `${TEXTBOOKS}/Como agua para chocolate (Laura Esquivel).pdf`, kind: 'pdf' }],
    dialect: 'mx',
  },
  {
    id: 'cuando-era-puertorriquena',
    title: 'Cuando era puertorriqueña',
    author: 'Esmeralda Santiago',
    category: 'reader',
    license: 'copyrighted',
    note: 'A memoir, and the best approachable entry point into real Puerto Rican-dialect reading — no dedicated PR-dialect graded reader exists commercially.',
    files: [{ storagePath: `${TEXTBOOKS}/Cuando era puertorriqueña (Esmeralda Santiago).pdf`, kind: 'pdf' }],
    dialect: 'pr',
  },

  // --- Puerto Rico diaspora essays (CENTRO, Hunter College) ---
  {
    id: 'diaspora-u1l1c',
    title: 'What is Diaspora?',
    author: 'CENTRO (Hunter College), Diasporican Educational Program — Unit 1, Lesson 1',
    category: 'diaspora-essay',
    license: 'copyrighted',
    dialect: 'pr',
    note: 'Foundational framing for the whole program.',
    files: [
      { label: 'Narrative essay', storagePath: `${DIASPORA}/U1L1C-What-is-Diaspora-Narrative-Essay.pdf`, kind: 'pdf' },
      { label: 'Sources', storagePath: `${DIASPORA}/U1L1C-What-is-Diaspora-Sources.pdf`, kind: 'pdf' },
    ],
  },
  {
    id: 'diaspora-u1l2c',
    title: 'Are language and identity inseparable?',
    author: 'CENTRO (Hunter College), Diasporican Educational Program — Unit 1, Lesson 2',
    category: 'diaspora-essay',
    license: 'copyrighted',
    dialect: 'pr',
    note: "Duany's \"ideological premise\" framing and Zentella's diaspora-generation research — the source behind the PR Culture entry's identity section.",
    files: [
      { label: 'Narrative essay', storagePath: `${DIASPORA}/U1L2C-Language-and-Identity-Narrative-Essay.pdf`, kind: 'pdf' },
      { label: 'Sources', storagePath: `${DIASPORA}/U1L2C-Language-and-Identity-Sources.pdf`, kind: 'pdf' },
    ],
  },
  {
    id: 'diaspora-u3l1c',
    title: 'Family, wage labor, and migration in Puerto Rico',
    author: 'CENTRO (Hunter College), Diasporican Educational Program — Unit 3, Lesson 1',
    category: 'diaspora-essay',
    license: 'copyrighted',
    dialect: 'pr',
    note: 'Ties directly to family/heritage-connection motivations.',
    files: [
      { label: 'Narrative essay', storagePath: `${DIASPORA}/U3L1C-Family-Labor-Migration-Narrative-Essay.pdf`, kind: 'pdf' },
      { label: 'Sources', storagePath: `${DIASPORA}/U3L1C-Family-Labor-Migration-Sources.pdf`, kind: 'pdf' },
    ],
  },
  {
    id: 'diaspora-u4l2c',
    title: 'How is Nuyorican Poetry a popular sign of Puerto Rican identity?',
    author: 'CENTRO (Hunter College), Diasporican Educational Program — Unit 4, Lesson 2',
    category: 'diaspora-essay',
    license: 'copyrighted',
    dialect: 'pr',
    note: 'The source behind the PR Culture entry\'s Nuyorican-movement section.',
    files: [
      { label: 'Narrative essay', storagePath: `${DIASPORA}/U4L2C-Nuyorican-Poetry-Narrative-Essay.pdf`, kind: 'pdf' },
      { label: 'Sources', storagePath: `${DIASPORA}/U4L2C-Nuyorican-Poetry-Sources.pdf`, kind: 'pdf' },
    ],
  },
]

export function libraryItemsByCategory(category: LibraryCategory): LibraryItem[] {
  return LIBRARY_ITEMS.filter((item) => item.category === category)
}
