# Plans / Changes Log

Course-required record for this artifact: what was asked for, what was
decided, what was abandoned. Chronological.

## 2026-11-27 — Planning session, scaffold

**Context:** Chose this over a second idea (a personal career/job-search
tool) as the extra-credit artifact; the career tool is planned for later,
personal use only, not for class.

**Asked for:** A Spanish-learning site to get conversational and understand
media (novels/movies), research-backed, resource-heavy, with a tutoring
feature and a dialect picker (Spain, Puerto Rican, etc.).

**Interview before building (per course AI-use guidance):** Asked Adrian
about starting level, dialect default, AI-tutor approach, and tech stack
before writing any code.

- Level: false beginner — HS through college Spanish, can read/write some,
  knows some vocab, but can't hold a conversation. Comes from a Puerto Rican
  family. Goal: think in Spanish instead of translating, and be able to
  speak the Puerto Rican Spanish his family speaks.
- Dialect: Mexican as the broadest default content library, but the site
  should adapt itself to the learner via an onboarding questionnaire (like
  `upkeep`'s onboarding), not lock everyone into one dialect. Puerto Rican
  built out as a first-class option from the start, given Adrian's actual
  goal.
- AI tutor: wants a real AI tutor, accepted a free/toggleable approach, but
  asked that the provider be chosen only after checking it's actually good
  enough — not picked for cost alone.
- Accounts: wants accounts with strong per-user security specifically so
  people (himself and others who use it) feel safe being honest — this
  shaped the Firestore-rules approach, not just a general "add auth" ask.
- Stack: wants fast, efficient, low-bug, in-depth/interactive; said a larger
  backend is fine if it's warranted.

**Research done before writing code:**
- Heritage/returning-learner Spanish pedagogy — comprehension doesn't
  automatically transfer to speaking; found no study specific to "returning
  heritage learner," but general sources agree oral production needs
  explicit, speaking-focused tasks.
- Comprehensible input vs. spaced repetition vs. shadowing — spacing effect
  has the strongest evidence; a 2025 Frontiers in Psychology paper argues
  pure comprehensible-input theory is outdated/insufficient on its own.
- Puerto Rican Spanish's actual distinguishing features (pronunciation +
  vocabulary), sourced from general/learner references — flagged in
  `CLAUDE.md` as needing a closer academic check before being stated to
  users as settled fact.
- Free LLM API options for the tutor: tried Groq's and Google's own hosted
  chat demos directly, but both require signing in to send a message, and
  creating third-party accounts is Adrian's action, not something done for
  him — so compared providers instead via a third-party benchmark
  ([Artificial Analysis' Spanish-language index](https://artificialanalysis.ai/models/multilingual/spanish)).
  Groq's `gpt-oss-120b` (87/100, fastest model on the board, free tier, no
  inference-data retention by default) chosen as the default tutor backend
  over Gemini Flash (94/100, but Google's free tier uses prompts to improve
  its products — conflicts with the "safe to be honest" goal). Gemini kept
  as a possible later opt-in, not the default.

**Decided:**
- Stack: Vite + TypeScript (no UI framework), Firebase Auth + Firestore for
  accounts/sync, a small Firebase Cloud Function proxying Groq so the API
  key isn't exposed client-side.
- Project name: "Think in Spanish" (folder/repo: `think-in-spanish`).
- Design principles: output-first lessons (not input-only), SRS cards
  generated from the learner's actual tutor-chat/writing mistakes rather
  than a generic deck, shadowing for pronunciation.

**Abandoned / not chosen:**
- The career/job-search site idea — deferred to personal use later, not
  built as part of this artifact.
- A live side-by-side API test of Groq vs. Gemini — blocked by both
  providers' login walls; used a third-party benchmark instead.
- Gemini as the default tutor backend — quality edge didn't outweigh the
  data-use conflict with the privacy goal; kept as an explicit opt-in only.

**Status:** Vite + TS scaffold created and committed locally. GitHub remote
repo not yet created.

## 2026-11-27 — Visual direction

**Asked for:** talk through the app's look before building more, instead of
building screens with no visual direction and reskinning later.

**Interview before building:** mood (warm & personal, heritage-inspired),
reference apps (a deliberate mix of traits, not a clone of one: Duolingo's
gamified daily habit, Babbel's practical conversation framing, Busuu's
native-audio flashcards, Mango's "free via libraries" spirit, italki/Preply's
1:1 conversation practice — which the AI tutor stands in for, Pimsleur/
Language Transfer's audio-first listening-and-speaking focus, Anki/Quizlet's
flashcard drilling, YouTube's native-media comprehensible input), palette
direction (Caribbean vibe, and the look should change by dialect being
learned), and day-to-day structure (efficiency-driven, adaptive: more
guided/strict early on since a brand-new learner doesn't know what they
need, opening up into free choice once they've progressed — not a fixed
split).

**Decided:** a design-canvas artifact (not yet in this repo's code) proposing:
- Palette-per-dialect theming — one shared neutral shell (warm cream paper,
  warm near-black ink, white cards), with accent/flame/secondary colors that
  swap per dialect (Puerto Rico: deep teal/gold/coral; Mexico: terracotta/
  marigold/magenta; Spain: Sevilla red/ochre/olive) via a single set of CSS
  custom properties — same mechanism as `upkeep`'s theme system, keyed by
  dialect instead of light/dark.
- Typography: Fraunces (headings, warm serif character) + Figtree (body/UI,
  friendly rounded sans), both free on Google Fonts.
- A "Guided → Open" structure: the home screen shows one forced next step
  early on, and shifts to an open grid of practice modes (tutor chat,
  flashcards, reading, shadowing) as the learner progresses — driven by
  proficiency, not a fixed toggle the user has to flip themselves.
- Explicitly ruled out: a straight visual clone of any single referenced
  app; a live multi-person tutor marketplace (Lingoda/italki-style human
  tutors) or language-exchange matching (HelloTalk-style) — both out of
  scope for a solo-built class artifact.

**Status:** Design direction artifact made, pending Adrian's reaction before
any of it is written into actual CSS/components.

## 2026-11-27 — Added a culture/appreciation pillar

**Asked for (mid-review of the visual direction):** the site shouldn't just
drill language — it should also teach culture: common phrases, some
history, "a Spanish appreciation site" alongside the learning tool.

**Decided:** added a third artboard to the design-direction artifact — a
long-form "Culture" article page (Puerto Rico example: a short history
timeline from Taíno/Andalusian/Canary Islander roots through the 1898 US
takeover and 1902–1948 English-medium schooling, plus a "phrases you'll
actually hear" card) — to check the same palette/type system reads well for
editorial/reading content, not just app-dashboard screens. Flagged in
`CLAUDE.md` that real Culture content needs the same research-before-
publishing bar as the dialect pronunciation notes, not invented history.

**Status:** Still waiting on concrete feedback on the original mockup's
colors/typography/layout — this was a scope addition, not yet an answer to
that question.

## 2026-11-27 — Visual design handed to ChatGPT; Claude Code focuses on backend

**Decided:** rather than iterating further on look-and-feel here, Adrian is
taking the site summary + a design brief (covering mood, dialect-driven
theming, content pillars, and tech constraints) to ChatGPT to get the actual
colors/typography/component styling finalized. The earlier design-canvas
artifact's palette (Fraunces/Figtree, PR teal/gold/coral, Mexico terracotta/
marigold/magenta, Spain Sevilla red/ochre/olive) was handed over as an
optional starting point, not a requirement — ChatGPT may keep, adapt, or
replace it.

**How this will be built:** the app ships with a plain, neutral placeholder
look for now (no real theme yet) so backend/feature work isn't blocked.
Theme values will live in one isolated place (CSS custom properties) so
swapping in whatever ChatGPT produces later is a contained change, not a
rewrite of components.
