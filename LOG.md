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

**Status:** Vite + TS scaffold created, no features built yet. Local git
repo not yet initialized at end of this entry — see next entry for that
and the first commit. GitHub remote repo not yet created.
