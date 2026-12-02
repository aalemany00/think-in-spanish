/**
 * "Spanish isn't just textbook learning, it's integration in your daily
 * life" (Adrian's own framing, see LOG.md 2026-12-02). Every item here is
 * graded by how strong its actual evidence is — some of this is
 * well-replicated research, some is a reasonable habit worth trying with no
 * real study behind it, and the content says which is which rather than
 * presenting all of it as equally proven.
 */
export type EvidenceStrength = 'strong' | 'modest' | 'weak' | 'anecdote'

export const EVIDENCE_LABELS: Record<EvidenceStrength, string> = {
  strong: 'Well-replicated research',
  modest: 'Real, but modest',
  weak: 'Worth trying, not research-backed',
  anecdote: 'Framing/anecdote, not a tested method',
}

export interface DailyHabit {
  id: string
  title: string
  strength: EvidenceStrength
  summary: string
  advice: string
  source: string
}

export const DAILY_HABITS: DailyHabit[] = [
  {
    id: 'subtitled-viewing',
    title: 'Watch shows or movies with Spanish (not English) subtitles',
    strength: 'strong',
    summary:
      'Captioned viewing produces a real, repeatedly-measured vocabulary gain over uncaptioned viewing. Same-language (Spanish) captions teach the actual target words better than English ones, which pull attention toward the translation instead.',
    advice: 'Pick something you would watch anyway, and turn on Spanish subtitles once you can follow along even roughly.',
    source:
      'Kurokawa, Hein & Uchihara (2025), Language Learning, meta-analysis (g = 0.56); Wang & Pellicer-Sánchez (2022), Language Learning, eye-tracking study.',
  },
  {
    id: 'music-repetition',
    title: 'Loop the same handful of Spanish songs instead of a new playlist every day',
    strength: 'modest',
    summary:
      'Songs do help vocabulary retention, but the effect comes mostly from repetition — one listen barely registers, while repeated plays of the same songs show measurable gains weeks later.',
    advice: 'Pick a few songs you genuinely like and replay them often, rather than constantly chasing new ones.',
    source: 'Murphy Odo meta-analysis (27 studies, 1,864 participants, 1990–2020); Nie et al. (2022), Frontiers in Psychology.',
  },
  {
    id: 'phone-language',
    title: 'Switch a few apps (not necessarily your whole phone) to Spanish',
    strength: 'weak',
    summary:
      'Only one, not-independently-verifiable study claims this helps; several learners report the opposite — that it becomes invisible background noise rather than real practice.',
    advice: 'Low cost either way — try switching one or two apps you use constantly before committing to the whole OS.',
    source: "A study summarized secondhand via todoele.net (original source unverifiable); PopSci and Mango Languages practical guidance.",
  },
]

export interface MethodEntry {
  id: string
  name: string
  strength: EvidenceStrength
  description: string
  fitNote: string
  source: string
}

export const METHODS: MethodEntry[] = [
  {
    id: 'bidirectional-translation',
    name: 'Bidirectional Translation (Luca Lampariello)',
    strength: 'modest',
    description:
      'Translate a short text into your native language, set it aside, then translate your own native-language version back into the target language without looking — forces active recall of grammar and vocabulary you already half-know.',
    fitNote:
      "The strongest structural fit here for a reader/writer who freezes on production — this app's new Translate exercises use this method directly.",
    source: "lucalampariello.com (BDT method); discussed independently on the LingQ forum.",
  },
  {
    id: 'speak-from-day-one',
    name: '"Speak from day one" (Benny Lewis)',
    strength: 'anecdote',
    description:
      'Start speaking immediately, accept mistakes and an accent, and find conversation partners right away rather than waiting to "feel ready."',
    fitNote:
      'A mindset nudge for the exact moment of hesitating to open Tutor Chat — not a structured method, and Lewis himself didn\'t hit his own "fluent in 3 months" claim.',
    source: 'Fluent in 3 Months (Benny Lewis); Wikipedia notes the overclaimed original goal.',
  },
  {
    id: 'comprehensible-input-alone',
    name: 'Comprehensible input alone (Krashen-style, e.g. Dreaming Spanish)',
    strength: 'weak',
    description: 'Pure listening/reading input, deliberately delaying speaking until "enough" has been absorbed.',
    fitNote:
      "A 2025 Frontiers in Psychology critique argues pure-CI is \"conceptually flawed, empirically outdated, and practically insufficient\" — this independently supports this app's own output-first design rather than overturning it.",
    source: '2025 Frontiers in Psychology critique of pure comprehensible-input approaches; Krashen\'s Input Hypothesis (decades-old, about input broadly).',
  },
  {
    id: 'enjoyment-consistency',
    name: 'Enjoyment + consistency over "the one correct method" (Lýdia Machová)',
    strength: 'anecdote',
    description: 'Frames success as picking methods you will actually stick with, not finding a single "correct" technique.',
    fitNote: 'Good motivational framing, not a technique with data behind it on its own.',
    source: 'Lýdia Machová, TED talk "The secrets of learning a new language" (1M+ views); covered independently by NPR.',
  },
  {
    id: 'daily-maximalism',
    name: 'Daily "360°" practice, talking to yourself when no partner is available',
    strength: 'anecdote',
    description: 'Practice in any form, every day, anchored to a clear personal motivation.',
    fitNote: 'Low novelty beyond "practice daily," but the self-talk tactic is concrete and free.',
    source: 'Matthew Youlden interviews (Babbel blog, TEDxClapham) — not tied to the "Language Mastery" podcast, which is hosted by John Fotheringham.',
  },
]

export interface LearnerStory {
  id: string
  name: string
  startingPoint: string
  summary: string
  quote?: string
  url: string
}

export const LEARNER_STORIES: LearnerStory[] = [
  {
    id: 'jaylen-hill',
    name: 'Jaylen Hill',
    startingPoint: 'Puerto Rican heritage — the language skipped a generation in his family',
    summary:
      "His great-grandfather left Utuado, Puerto Rico in 1955 and stopped speaking Spanish after facing discrimination. Hill self-taught starting at 12 (friends, then YouTube/TikTok grammar videos plus nightly notebook review) and was often mistaken for a native speaker by the end of high school.",
    quote: '"Cada error era una invitación a seguir." — Every mistake was motivation to try harder.',
    url: 'https://marquettewire.org/4140538/news/bilingual-news-news/el-eco-del-espanol-en-mi-familia/',
  },
  {
    id: 'maria-carreira-npr',
    name: 'Dr. Maria Carreira (interviewed on NPR Life Kit)',
    startingPoint: 'Heritage-learner researcher, not a personal journey — included for the concrete advice',
    summary:
      'Co-founder of the UCLA National Heritage Language Resource Center. Her core advice: catalogue your actual strengths/weaknesses across listening/speaking/reading/writing rather than assuming you\'re generally "bad" at the language — heritage learners are typically lopsided (strong comprehension, weak production), not uniformly behind.',
    url: 'https://www.npr.org/1101187823',
  },
  {
    id: 'niko-learns-spanish',
    name: 'Niko Learns Spanish (blog, pseudonymous)',
    startingPoint: 'True absolute beginner',
    summary:
      'Tried and abandoned Duolingo in 2013, took a 2-month A1 class in 2022, then logged real comprehensible-input hours: 600 hours by level 5, 1,000 by level 6, 1,421 hours by March 2024 — graded readers started around 600 hours in.',
    url: 'https://learningspanish.bearblog.dev/my-spanish-learning-journey-after-1420-hours-of-immersion/',
  },
  {
    id: 'christian-tapper-lingtuitive',
    name: 'Christian Tapper (Lingtuitive)',
    startingPoint: 'True absolute beginner, 4.5-year timeline',
    summary:
      '1,000 hours of Spanish listening plus a 1,681-day reading streak (~1.18M words) and weekly conversation practice. A realistic, non-hyped timeline — years, not months — that independently corroborates Niko\'s findings above.',
    quote: '"So it came down to learning slowly or not learning at all."',
    url: 'https://lingtuitive.com/blog/1000-hours-of-spanish-listening',
  },
]

export const IMMERSION_REFLECTION_PROMPT =
  'Pick one habit above you will actually try this week, or write about which story above felt closest to your own situation.'
