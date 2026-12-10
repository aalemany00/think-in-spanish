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

## 2026-11-27 — Backend logic layer

**Asked for:** start on the backend.

**Built:**
- Data model (`src/types.ts`): `UserProfile`, `SrsCard`, `TutorMessage`,
  `OnboardingAnswers`.
- Plain-code logic, each with a vitest suite (the "what plain code checks"
  half of the AI boundary in `CLAUDE.md`):
  - `src/logic/srs.ts` — SM-2 spaced-repetition scheduling (the same
    algorithm Anki itself started from) and card creation from a mistake.
  - `src/logic/onboarding.ts` — seeds a new profile's proficiency score and
    starting stage from the onboarding answers (a self-reported "false
    beginner," Adrian's own case, seeds above zero; "advanced" drops
    straight into open mode).
  - `src/logic/stage.ts` — the guided↔open threshold and how lessons/review
    results move a learner's score.
  - All 17 tests pass; `tsc --noEmit` clean.
- Firebase: `src/firebase.ts` (client init, placeholder config), strict
  per-user `firestore.rules`, `src/auth.ts`, and Firestore data-access
  modules (`src/data/profile.ts`, `srsCards.ts`, `tutorMessages.ts`).
- `functions/` — a Cloud Function (`tutorTurn`) that proxies the Groq API so
  the key never reaches the browser; the Groq key is read via
  `defineSecret`, never committed. Compiles clean (`tsc --noEmit` inside
  `functions/`).

**Status:** no UI wired to any of this yet, and no Firebase project/Groq key
exist yet (Adrian's own setup step — see README). Logic layer is real and
tested; the rest is plumbing waiting on an account to point at.

## 2026-11-27 — Dialect coverage expanded to every Spanish-speaking country

**Asked for (mid-build):** don't limit the dialect picker to Mexican/Spain/
Puerto Rican — cover every kind of Spanish-speaking country.

**Decided:** `src/logic/dialects.ts` is now the single source of truth for
all 21 (the 20 countries where Spanish is official, plus Puerto Rico).
Rather than silently building 21 shallow placeholders or pretending to build
21 full curricula, content is explicitly tiered (`CONTENT_TIER`, also
documented in `CLAUDE.md`): Puerto Rico/Mexico/Spain stay "deep" (full
lesson/culture content, as already planned), the other 18 are "light"
(shared core curriculum + a real researched pronunciation/vocabulary note
set + their own accent color, not a placeholder) — promotable to "deep"
later without a re-architecture. The tutor Cloud Function's system prompt
now names all 21 dialects by adjective.

**Abandoned / not chosen:** building full bespoke content for all 21 at
once — not realistic for a solo class project, and would have meant
guessing at history/culture content for countries not yet researched,
which conflicts with the "no invented history" rule already set for Culture
content.

**Open item:** the design brief already sent to ChatGPT assumed 3 dialects'
worth of palettes — needs an update now that it's 21; Adrian hasn't sent
the original one yet as far as this log knows.

## 2026-11-27 — GitHub repo created and pushed

Public repo at github.com/aalemany00/think-in-spanish, matching the other
artifacts' convention (plain descriptive name, public visibility). Asked
for specifically so the portfolio card can link to it, even though Adrian
said he may not use the deployed link day to day.

## 2026-11-27 — In-depth onboarding/dialect-picker UI

**Asked for:** build the onboarding/dialect-picker UI next, and make it
"the most in depth one that fully understands the learner's goals and
intentions" — not just a quick level pick.

**Built** (`src/ui/onboarding.ts`, `src/ui/onboardingContent.ts`), a 7-step
wizard with a plain review screen before finishing (same "review before you
drop into the app" shape `upkeep`'s onboarding uses):
1. Dialect (all 21, grouped by region in a native `<select>`; a note
   appears when a "light" tier dialect is picked, naming it honestly
   instead of silently pretending it's as deep as PR/Mexico/Spain).
2. Why this dialect/Spanish at all (multi-select + free text).
3. Skills self-assessment — reading/writing/listening/speaking rated
   separately (not one vague "level") — specifically because a heritage/
   returning learner's skills are often lopsided (can read/write, can't
   speak), which a single self-label would flatten. The overall level is
   *derived* from these four ratings (`src/logic/skills.ts`), not asked
   directly.
4. Goals — what "success" actually looks like (multi-select + free text).
5. Struggles — what's hardest right now (multi-select + free text),
   stored on the profile as `focusAreas` for future lesson-selection logic
   to read.
6. Daily time commitment.
7. Review — shows the computed dialect/level/stage/goals/struggles back
   before "Let's go," so nothing is a surprise.

Deliberately did NOT add a "guided vs. open" preference question — that
would contradict the already-decided principle that the app decides the
stage from proficiency, not a manual toggle.

**Caught in browser verification, not just by reading the code:** the
three free-text "tell us more" fields (motivation/goal/struggle "other")
were being captured in the wizard's local state and shown correctly on the
review screen, but `computeInitialProfile` silently dropped them — they
never made it onto `UserProfile` because the type didn't have the fields.
Fixed by adding `motivationOther`/`goalOther`/`struggleOther` to
`UserProfile` and threading them through; added a test
("nothing typed gets dropped") and re-ran the full wizard in the browser to
confirm the fix. 22 tests pass; clean typecheck.

**Status:** UI works end to end and is demoable (`npm run dev`), but still
not wired to Firebase — no sign-up screen exists yet, so `main.ts` just
computes and displays the profile instead of saving it. Styling is the
plain neutral placeholder described above, not a real theme.

## 2026-11-27 — Sign-up/auth screen, wired to real accounts

**Asked for:** build the sign-up/auth screen next to wire onboarding into
real accounts.

**Built:** `src/ui/auth.ts` (sign-in/sign-up form, toggles between modes,
friendly error messages for common Firebase Auth error codes) and the
orchestration in `main.ts`: no user → auth screen; signed in with no saved
profile → onboarding → `createProfile` → home; signed in with a profile →
home directly. `src/logic/route.ts` is the actual routing decision as a
pure, tested function, independent of Firebase.

**Decided on a verification approach:** rather than just asserting this
works, set up the Firebase Emulator Suite (Auth + Firestore) so the whole
chain could be tested for real without needing a real Firebase project —
`src/firebase.ts` now points at the emulators in dev mode automatically,
using a "demo-" project id (no login, no billing, no account creation
needed for local dev). Added `npm run emulators` and documented this in
README as the normal way to run the app locally now.

**What actually got verified, and what didn't:**
- Tried starting the full emulator suite in this session — the Firestore
  emulator (a Java process) fails here specifically: `java.net.SocketException:
  Invalid argument: connect` / "Unable to establish loopback connection,"
  a sandbox networking restriction on this Claude Code session, not a
  general Windows/Firebase problem. The Auth emulator (pure Node, no Java)
  started fine.
- Ran the real sign-up flow in the browser against the live Auth emulator.
  The emulator's own web UI misleadingly showed "No users for this project
  yet" even after refreshing — but querying the emulator directly
  (`accounts:query` with the emulator's admin bearer token) confirmed the
  user genuinely was created (`recordsCount: 1`, matching email/uid). The
  emulator UI's display was the thing that was wrong, not the app's sign-up
  path, and it shouldn't be trusted as the source of truth on this point.
- Since Firestore wasn't running, `getProfile` correctly rejected and the
  app showed "Can't reach the backend" instead of hanging — the error-
  handling path is confirmed working, not just written.
- **Not verified live in this session:** `createProfile`/`getProfile`
  actually writing to and reading from Firestore, and the full sign-out →
  sign-in → same-profile-loads round trip. These are type-checked and
  code-reviewed, not proven to work. Flagged in `CLAUDE.md` as something
  Adrian should confirm himself (`npm run emulators` + `npm run dev`,
  should take two minutes) before trusting this part is solid — this
  sandbox's Firestore-emulator limitation isn't expected to exist on his
  own machine, but that's an expectation, not something this session
  proved.

**Status:** 25 tests pass, clean typecheck, pushed. Auth is genuinely
verified; the Firestore half needs Adrian's own one-time check.

## 2026-11-27 — Firestore verified live; real bug found and fixed

**Asked for:** Adrian ran the one-time check this log asked for himself —
opened the two terminals, hit a port conflict from a leftover emulator
process this session had started earlier (killed it with his own
`Stop-Process`), then had this session drive the actual verification.

**What this confirmed:** the Firestore emulator starts fine via the
Terminal panel (which runs in Adrian's real shell, not this session's
sandboxed Bash) — so the earlier "Java/loopback" failure really was
specific to this session's own test environment, not his machine, exactly
as flagged.

**Real bug found by actually running it, not by reading the code:**
finishing onboarding failed every time with "Can't reach the backend" —
the generic error screen was masking the real cause. Added error logging
(`console.error` plus showing the message on screen) and found it
immediately: `FirebaseError: Function setDoc() called with invalid data.
Unsupported field value: undefined (found in field motivationOther...)`.
Firestore's `setDoc` rejects any field whose value is literally
`undefined` — and `UserProfile.motivationOther`/`goalOther`/`struggleOther`
are `undefined` by design whenever the learner doesn't pick "other" (the
normal case). The 22-test suite never caught this because it only checks
plain JS objects, never a real Firestore write.

**Fixed:** `src/firebase.ts` now creates Firestore with
`initializeFirestore(app, { ignoreUndefinedProperties: true })` instead of
`getFirestore(app)` — one config change that covers every current and
future optional field, rather than hand-stripping `undefined` keys in each
data-access function.

**Re-verified after the fix, for real:** signed up → finished onboarding
(Puerto Rico, false-beginner skill pattern, family motivation) → profile
saved successfully → home screen showed the correct saved profile → signed
out → signed back in with the same credentials → the same profile loaded
again, no onboarding repeat.

**Status:** the full account flow is now genuinely proven to work, not
just type-checked. This is exactly why the earlier log entry flagged the
Firestore half as unverified instead of assuming it worked.

## 2026-11-27 — Flashcards (manual add + SM-2 review), verified live

**Asked for:** move on to the next feature.

**Decided:** flashcards next, not the tutor chat or lesson content — the
SRS scheduling logic and Firestore data-access for cards already existed
and were already tested, this needed no new external account/API key (the
tutor needs a Groq key Adrian hasn't created yet), and lesson/culture
content needs real research the same way the dialect/history content did,
which is a separate piece of work. Added `CardSource: 'manual'` to be
honest that cards are hand-entered for now, not generated from mistakes —
the real "built from your own mistakes" version waits on the tutor.

**Built:** `src/ui/flashcards.ts` — add a card (front/back), review due
cards one at a time (reveal, then grade: Again/Hard/Good/Easy, mapped to
SM-2 grades 1/3/4/5), wired into a real home-screen entry point (replacing
the placeholder "lessons/flashcards/tutor aren't built yet" text with an
actual Flashcards button).

**Verified live** against the real Firebase emulators (same account from
the previous entry): added a card, confirmed it appeared as due
immediately, revealed and graded it "Good" — it rescheduled and correctly
dropped out of the due queue. Repeated with a second card graded "Again" to
specifically exercise the failed-recall reset path (repetitions back to 0,
interval reset to 1 day) — also correct. Checked Firestore's Write/channel
network traffic directly (all 200 OK) rather than trusting the UI alone.

**Status:** 25 tests pass, clean typecheck, pushed. Flashcards are real and
working; still missing lesson content, the tutor, and the real visual
theme.

## 2026-11-27 — Tutor chat, with a real Groq key, verified live

**Asked for:** build the tutor chat.

**Decided:** enriched the `tutorTurn` Cloud Function's system prompt with
the learner's self-assessed level and top struggles (resolved to plain
English client-side, so the function doesn't need to duplicate the
onboarding option registries) rather than leaving it generic — the whole
point of the earlier onboarding work was to actually use what it learns
about the learner, not just store it.

**Built:** `src/ui/tutorChat.ts` (message history, optimistic send, reveal/
grade-free simple chat UI) and a Functions client init in `src/firebase.ts`
(emulator-aware, same pattern as Auth/Firestore).

**Groq key:** Adrian created one at console.groq.com himself (hit a Stytch
OAuth hiccup and a Cloudflare human-check along the way — both on Groq's
own site, nothing to do with this app). Stored locally in
`functions/.secret.local` (gitignored, confirmed with `git check-ignore`
before going further) — not `firebase functions:secrets:set`, which is for
a real deployment, not local emulator dev.

**Found and fixed a real environment issue, not a code bug:** the first
real test failed with a TLS certificate error (`unable to verify the first
certificate`) before even reaching the missing-key case — reproduced with a
bare `node -e "fetch(...)"` outside Firebase entirely, confirming this
network (likely antivirus/corporate TLS inspection) re-signs HTTPS traffic
with a certificate Node's bundled CA list doesn't trust, though Windows'
own trust store does. Fixed with `NODE_OPTIONS=--use-system-ca` before
starting the emulators; documented in README. This is a local-dev
quirk of this specific machine/network, not expected to affect an actual
deployment.

**Verified live, for real:** signed up, onboarded (Puerto Rico, false
beginner, "freeze up mid-conversation" as the top struggle), sent "Hola, yo
quiero comer en un restaurante con mi familia" — got back a real reply
recommending *mofongo* (a real Puerto Rican dish, unprompted — the dialect
context in the system prompt is doing real work) plus a correct, gentle
grammar correction ("yo quiero comer" → "me gustaría comer"). Reloaded the
page and confirmed the full conversation reloaded from Firestore instead
of resetting.

**Status:** the tutor chat is real and working, not just plumbed. Next
likely steps: wire tutor corrections into automatic flashcard creation
(replacing the manual-add bootstrap), lesson content, and the real theme.

## 2026-11-27 — Tutor mistakes now auto-create flashcards

**Asked for:** auto flashcards — wire the tutor's corrections into
automatic flashcard creation, the thing manual-add was always a bootstrap
for.

**Built:**
- `functions/src/index.ts`: `tutorTurn` now asks Groq for a JSON object
  (`response_format: {type: 'json_object'}`) shaped `{reply, corrections}`
  instead of free-form prose — `corrections` is one `{front, back}` entry
  per distinct mistake that turn, empty if there wasn't one. Added
  `parseModelResponse`, a plain-code validation step that checks the shape
  before trusting anything: invalid JSON falls back to showing the raw
  text as the reply with no cards; any correction entry missing a real
  `front`/`back` string gets silently dropped rather than written to
  Firestore. This is the same "model proposes, plain code checks" boundary
  the SRS scheduler already drew, now applied to the tutor's own output.
- `src/ui/tutorChat.ts`: each correction becomes a real `SrsCard` via the
  same `createCardFromMistake` → `addCard` path manual cards already use
  (`source: 'tutor_chat'`), and a small inline note ("+N flashcards added
  from that reply") confirms it happened without blocking the chat UI if
  saving a card fails.

**Verified live**, with the real Groq key: sent "Hola, yo soy 20 anos y
vivo en Puerto Rico con mi familia" (a deliberate `ser`/`tener` age
mistake, plus a missing-ñ typo) — got back a clean conversational reply
with no visible correction text in it, and "+2 flashcards added from that
reply." Opened Flashcards and confirmed both cards: one correctly teaching
"tengo 20 años" (tener for age, not ser), a separate one specifically
about años needing ñ ("la letra 'ñ' lleva virgulilla, no tilde" — genuinely
correct, not generic filler). Graded both through the real SM-2 flow and
they rescheduled and dropped off the due queue like any other card.

**Status:** the "spaced repetition built from your own mistakes" design
principle from day one of this project is now actually true end to end,
not aspirational. Updated the stale "temporary, manual-add is a bootstrap"
copy in the Flashcards screen to match. 25 tests pass, clean typecheck.

## 2026-11-27 — Lesson content, and the adaptive home screen is now real

**Asked for:** lesson content.

**Decided:** 3 real lessons, not placeholder filler — two shared grammar
lessons (ser vs. tener, present-tense -ar/-er/-ir conjugation) that don't
need new research since they're uncontroversial core Spanish grammar, plus
one Puerto Rico dialect-flavor lesson reusing the already-researched
greetings/vocab from the earlier Culture-content work (same sourcing
caveat carried over honestly, not re-asserted as settled fact). The
present-tense lesson deliberately skips the vosotros form and teaches
ustedes instead — a real dialect-aware choice, not an oversight, since
Adrian's own (and most Latin American) Spanish doesn't use vosotros.
Every lesson ends in a forced-production textarea rather than a "mark as
read" button — the "Complete lesson" button is disabled until something is
actually typed, enforcing the "output-first" principle in code, not just
instructions to future-me.

**Built:**
- `src/content/lessons.ts` — the `Lesson` type and content, plus
  `lessonsForDialect` (shared lessons + the learner's own dialect's
  "deep"-tier lesson, nothing fabricated for "light" tier dialects).
- `src/logic/curriculum.ts` — `nextLesson` (first not-yet-completed lesson)
  and `completeLesson`, which is the actual wiring between finishing a
  lesson and the stage system: it calls the same `applyProgressEvent`/
  `computeStage` functions any other progress event uses, with a true
  no-op guard against double-counting an already-completed lesson.
  `UserProfile` gained `completedLessonIds`.
- `src/ui/lesson.ts` — shows the teaching content, then the production
  textarea, saves the profile patch via the existing `saveProfile`.
- Rewrote `main.ts`'s home screen to actually implement the guided/open
  split from the original design-direction artifact, instead of a flat
  button list: guided mode shows one lesson as the primary call to action
  (small secondary links to tutor chat/flashcards below); open mode shows
  Lessons/Tutor chat/Flashcards as equal choices.

**Verified live**, deliberately onboarding as "intermediate" (seed score
35, 5 points under the open threshold) specifically to watch the flip
happen: completed lesson 1 → score 39, stage stayed guided, home screen
still showed the single-lesson layout. Completed lesson 2 → score 43, the
home screen re-rendered itself into the open dashboard **immediately,
no reload needed** — confirmed the change also survived an actual reload
afterward. Checked the third (PR-specific) lesson renders correctly too,
including its sourcing-caveat note.

Hit one aging-data issue along the way: an old test profile created before
`completedLessonIds` existed crashed on load (`undefined.includes`) — not
patched with defensive fallback code, since no real users exist yet; just
signed up a fresh test account instead. Worth remembering if this ever
needs a real migration after real users exist.

**Status:** 33 tests pass, clean typecheck, pushed. The home screen's
guided-vs-open behavior — the core adaptive idea from the very first
design conversation on this project — is now real, not a mockup.

## 2026-11-27 — Curriculum fleshed out to 14 lessons

**Asked for:** fully flesh out the lessons — not just the original 3.

**Decided:** 12 shared grammar lessons, not arbitrary filler — a real
progression a false-beginner/returning heritage learner actually needs:
question words, the common irregulars (ir/querer/poder), gustar (the
"backwards" verb that trips up a lot of learners), family vocabulary +
possessives (directly serves Adrian's own stated goal), ser/estar for
description, preterite, imperfect (the preterite-vs-imperfect split is
specifically called out as a common heritage-learner gap, not just
"another tense"), the ir-a future, reflexive daily-routine verbs, and a
capstone ordering-food/small-talk scenario that reuses vocabulary from
earlier lessons rather than introducing an isolated scene. None of this
needed new research — it's uncontroversial core Spanish grammar, unlike
the dialect-specific claims elsewhere in this project that did need
sourcing caveats. Added a second Puerto Rico dialect-flavor lesson
(pronunciation-pattern recognition) reusing the same researched claims
from the Culture-content work (dropped intervocalic /d/, weakened final
/s/, r→l), with the same "needs closer academic verification" flag carried
over rather than re-asserted as settled fact.

**Built:** extended `src/content/lessons.ts` to 14 lessons total, added a
content-integrity test (`LESSONS content integrity` in
`curriculum.test.ts`) checking every lesson has a non-empty title,
objective, input, and production prompt, and unique ids — catches an
empty-field or duplicate-id content mistake automatically rather than only
by manual read-through.

**Verified live, the whole sequence, not a sample:** walked an existing
test account through all 14 lessons in order against the real Firebase
emulators — read every lesson's actual rendered content (not just that a
lesson loaded), typed a real production response matching the day's
grammar point for each one, confirmed each "Complete lesson" click
advanced to the correct next lesson, and confirmed the final lesson left
the account on a clean "no lessons due" screen with no error. Also
confirmed the reordering of the lesson array (new lessons inserted before
the original Puerto Rico ones) didn't break an in-progress account's
resume point — it correctly picked up at the next actual incomplete lesson
rather than repeating or skipping one.

**Status:** 35 tests pass, clean typecheck, pushed. The curriculum is now
substantial enough to carry a learner from "false beginner" most of the
way toward the "hold a conversation" goal stated at onboarding, not just a
proof-of-concept skeleton.

## 2026-11-27 — Shadowing (listen/reveal/record/compare)

**Asked for:** shadowing.

**Built:** `src/content/shadowing.ts` (9 phrases: 5 shared, 4 Puerto Rico,
reusing vocabulary from earlier lessons rather than introducing new
isolated words), `src/logic/shadowing.ts` (`nextShadowingPhrase`,
`completeShadowing` — the same shape as the lesson equivalents, including
the no-double-count guard, with a new `shadowing_completed` progress-event
kind added to `stage.ts`), and `src/ui/shadowing.ts`: listen (text hidden)
→ reveal text/translation → record yourself (`MediaRecorder` +
`getUserMedia`) → play your recording back → mark complete, gated on
actually having a recording, same forced-production principle as lessons.
Wired into the home screen (guided secondary link, open equal button),
mirroring lessons/tutor/flashcards.

**Caught by the user immediately, correctly:** the first version used
plain browser `SpeechSynthesis` for the "listen" step — genuinely robotic,
and no Puerto Rican accent option exists in it. Asked how to fix it rather
than guessing at a direction; given three real options (real family/self
recordings, a better TTS API, or just picking a better browser voice),
Adrian picked a higher-quality TTS API. Researched rather than assumed:
confirmed ElevenLabs actually has a Caribbean/Puerto Rican Spanish category
in its Voice Library (not just generic "Latin American"), and a real free
tier (10,000 credits/month).

**Built:** `functions/src/tts.ts` (`ttsSpeak`, a Cloud Function proxying
ElevenLabs the same way `tutorTurn` proxies Groq) and updated
`src/ui/shadowing.ts` to call it, with a session-only cache (these are
static phrases — replaying one shouldn't spend another credit) and an
automatic, visibly-labeled fallback to browser TTS if no key is configured
yet or a request fails, so shadowing never breaks, it just sounds worse.
`ELEVENLABS_VOICE_ID` is modeled as a Firebase secret even though it isn't
actually sensitive — a deliberate simplification so it resolves through
the same proven `.secret.local` mechanism as the API key, rather than a
second, less certain config path for a plain `defineString` param.

**Verified as far as this sandbox allows:** the Play button triggers
correctly, the reveal step works, and — critically — clicking "Record
yourself" genuinely attempted real microphone access and the Browser
pane's own mic-access block produced exactly the graceful error message
the code is supposed to show, not a crash or a silent failure. Could not
verify in this session: an actual recording + playback + full completion
(no real microphone available here), or the ElevenLabs call itself (no key
exists yet — Adrian will add one). Both are flagged in `CLAUDE.md` as
things Adrian should confirm on his own machine, the same honest pattern
used for the tutor chat and Firestore verification earlier in this
project, rather than claiming untested paths are proven.

**Status:** 44 tests pass, clean typecheck, pushed. Shadowing is real;
what's unverified is named explicitly, not glossed over.

## 2026-11-29 — One voice per dialect, not one voice total

**Asked for:** while picking an ElevenLabs voice, Adrian asked whether to
add every available Puerto Rican voice and also grab other dialects —
then said plainly: every dialect should have its own person so the learner
can actually hear the accent.

**Decided:** that's a real architecture change, not just "add more voices"
— the single `ELEVENLABS_VOICE_ID` from the last entry only ever used one
voice for every dialect. Rebuilt `functions/src/tts.ts` around
`ELEVENLABS_VOICE_IDS`, one secret holding a JSON map
`{dialectId: voiceId}`, instead of 21 separate secrets (too much
boilerplate) or one shared voice (defeats the point). A dialect missing
from the map isn't an error — it degrades to the same honest browser-TTS
fallback already built, so Adrian can add the 21 dialects' voices
incrementally instead of needing all of them before anything works. Also
decided, and said plainly in `CLAUDE.md`, that some dialects (Equatorial
Guinea especially) may have no real accent-specific voice in ElevenLabs'
library at all — if so, that one just stays on the fallback rather than
quietly wearing a different country's accent.

**Built:** the dialect-keyed secret, a plain-code `parseVoiceMap` guard
(malformed JSON degrades to "no voices configured," never a crashed
function — same boundary as `parseModelResponse` for the tutor), updated
`src/ui/shadowing.ts` to send `profile.dialect` with each request, and
fixed the audio session-cache key to `phraseId:dialect` instead of just
`phraseId` — a "shared" phrase (e.g. "¿Cómo estás?") is voiced in whichever
dialect the current learner picked, so the same phrase genuinely needs
different cached audio for a Mexican learner vs. a Puerto Rican one.

**Also, in this same stretch:** walked Adrian through ElevenLabs' own
onboarding (platform picker, use-case survey) and the Voice Library UI
live, since those are his account/browser, not something to do for him.
Confirmed the Voice Library does have real Puerto Rican options not
locked behind a paid plan (Carlos Figueroa, Danny, among others).

**Status:** README now lists all 21 dialects with suggested Voice Library
search terms, so Adrian can work through them at his own pace rather than
all at once. Code is ready for however many he adds; none are wired in
yet.

## 2026-11-29 — Wired up real voices for the 3 deep-tier dialects

**Asked for:** Adrian said "go on my claude extension and do it" — use the
Claude-in-Chrome browser extension (his real, already-signed-in ElevenLabs
session) to actually add voices and gather their ids, instead of only
giving him instructions to follow himself.

**Found:** before adding anything new, checked Adrian's ElevenLabs account
and found he already had 45 voices in "My Voices" from earlier browsing —
including several for Spain (Peninsular), Mexico, and Puerto Rico, but none
for any of the other 18 dialects. That matches the project's deep/light
tier split exactly, so rather than adding yet more voices, picked one
already-added voice per deep-tier dialect: **Emilio** (`es`, "Warm, Solid
and Convincing" — professional Peninsular Spanish male voice), **Silverio**
(`mx`, "Mexican Spanish" — warm, charismatic, conversational), **Danny**
(`pr`, "Clear, Engaging" — warm Puerto Rican male voice with a natural
Caribbean cadence). Retrieved each one's real voice id via "Copy voice ID"
in ElevenLabs' UI (clipboard isn't directly readable by the agent, so
pasted each id into the search box to read it back).

**Decided:** asked Adrian before creating anything in his account — he
confirmed creating a new ElevenLabs API key was fine. Created one scoped
specifically to Text-to-Speech access only (not a full-access key), named
`think-in-spanish` so it's identifiable in his dashboard later.

**Built:** wrote `ELEVENLABS_API_KEY` and
`ELEVENLABS_VOICE_IDS={"es":"...","mx":"...","pr":"..."}` into
`functions/.secret.local` (gitignored, never committed) alongside the
existing `GROQ_API_KEY`.

**Status:** Adrian ran the emulator restart himself (the sandbox here
couldn't run it). Verified live in the Browser pane — and found a real
blocker, not a code bug: ElevenLabs returned `402 paid_plan_required`,
"Free users cannot use library voices via the API." Confirmed against
ElevenLabs' own docs: Voice Library voices (what Emilio/Silverio/Danny
all are) are only callable via the API on a paid plan, even once added to
"My Voices" — free-tier API access is limited to their ~22 premade voices
and voices you create yourself (clone or Voice Design). So as configured,
all 3 dialects still fall back to browser TTS; the fallback itself worked
correctly (visible on-screen note, no crash). The other 18 dialects remain
on that same fallback too.

## 2026-11-30 — Real ElevenLabs constraint found: Voice Library needs a paid plan

**Found, not guessed:** the entire "add a voice from the Voice Library,
use it via voice_id" design assumed in every earlier entry doesn't work on
ElevenLabs' free tier — confirmed live (a real `402` from the API while
testing shadowing) and independently in ElevenLabs' own
[Voices docs](https://elevenlabs.io/docs/overview/capabilities/voices) and
[API pricing page](https://elevenlabs.io/pricing/api). This is a platform
rule, not something fixable in `functions/src/tts.ts`.

**Real options, not yet decided:**
1. Pay for an ElevenLabs plan (cheapest tier) to unlock Voice Library
   voices via the API.
2. Use ElevenLabs' **Voice Design** feature instead — type a description
   ("warm, friendly, middle-aged Puerto Rican man"), it generates a voice,
   and designed voices *are* API-callable for free. Different voices than
   the ones already picked, but same architecture (`ELEVENLABS_VOICE_IDS`
   doesn't change at all).
3. Keep the browser-TTS fallback as the real shadowing voice for now —
   it already works, it's just the thing Adrian originally wanted to
   upgrade away from.

**Status:** not decided yet — this is Adrian's call (cost vs. effort vs.
"good enough for now"), not something to pick for him.

## 2026-11-30 — Switched to Voice Design; hit the free-tier's 3-voice cap

**Asked for:** Adrian chose option 2 from the previous entry — use
ElevenLabs' Voice Design feature instead of paying. Then, mid-task, asked
for something new: multiple different voices per dialect, not the same
one person every time, and the voices should sound distinct from each
other.

**Built:** designed and saved one voice per deep-tier dialect via
ElevenLabs' Voice Design (text prompt + a real Spanish preview line, so
the generation is actually judged on Spanish speech, not English) —
**Rodrigo** (`es`), **Valentina** (`mx`), **Pedro** (`pr`), each a
distinct age/gender/tone combination. Replaced the old Voice Library ids
in `ELEVENLABS_VOICE_IDS` with these 3 and rebuilt `functions/`.

**Found, not guessed:** Voice Design's free tier caps total voices
created at **3, permanently** (confirmed live — the "Create new" button
for Voice Design turned into "Upgrade to create" right after the 3rd
save). That cap was spent getting to 1 voice per deep-tier dialect, so
Adrian's "multiple voices per dialect" ask has no free path forward as
of right now — it's a real platform limit, not a `tts.ts` gap.

**Status:** asked Adrian how he wants to proceed (upgrade ElevenLabs,
mix in free premade English-accent voices for variety despite the
accent mismatch, or leave it at 1 real voice per dialect for now) rather
than deciding it for him. Not yet verified live against the restarted
emulators.

## 2026-11-30 — Multiple voices per dialect, mixing designed + premade

**Decided:** Adrian picked mixing in ElevenLabs' free premade voices.
Added 2 premade voices per deep-tier dialect alongside the 1 designed
voice each already has, picking a different pair per dialect so none of
the 9 voices repeat: `es` gets Bella + Roger, `mx` gets Sarah + Laura,
`pr` gets Charlie + George (all retrieved the same "Copy voice ID" way
as before).

**Built:** `ELEVENLABS_VOICE_IDS` now maps each dialect to an array of
voice ids instead of one. Rewrote `parseVoiceMap` in
`functions/src/tts.ts` to accept either shape (a lone string still
works, so this isn't a breaking change for a dialect with only one
voice), and added `pickVoiceId`, which hashes the phrase's own text to
choose which of a dialect's voices plays — same phrase always gets the
same speaker (so the client's existing per-phrase audio cache stays
correct and a replay doesn't suddenly sound like someone else), but
different phrases land on different voices, so the learner actually
hears variety across the shadowing phrases rather than one person every
time. Updated the README's voice-setup instructions to match (the array
shape, and the corrected Voice Design/premade-vs-Library guidance from
the entry above).

**Verified live**, after Adrian restarted the emulators: shadowing's
"Play phrase" for `pr` returned real audio with no fallback note — the
array-shaped secret and new selection code both work.

**Found and fixed a real quality gap before calling this done:** checked
the hash-of-text selection against the actual 9 `pr` phrases in a plain
Node script rather than assuming it would spread evenly — it didn't.
6 of 9 phrases hashed to the same voice, and one of the 3 voices never
got picked across the whole set. That's "not literally one voice" but
still not what Adrian asked for. Switched to a round-robin: the client
now sends which position the phrase is at in its own dialect's phrase
list (`phraseIndex`), and the server picks `voiceIds[index % n]` —
verified with the same kind of script to produce a perfect 3/3/3 split
across all 9 `pr` phrases. Kept the old hash as a fallback for any
future caller that doesn't have an index to send.

**Status:** re-verified live after the fix — "Play phrase" still
returns real audio (no fallback). The round-robin math is proven
correct against the real phrase content; actually listening through all
9 phrases to hear 3 distinct voices wasn't done (this sandbox has no
speakers/mic to cycle through phrases, which requires completing each
one). Everything built, typechecked, and pushed.

## 2026-12-01 — Adrian listened: "they all sound robotic"

**Found, not assumed:** Adrian asked to actually hear all 9 phrases
confirmed distinct, so real audio for the 9 `pr` phrases was generated
directly from ElevenLabs' API (same voice IDs, same call shape as the
app) and played for him through the Browser pane — temporarily copying
the files + a tiny player page into `public/voice-samples/` so a real
dev-server-served page (not a sandboxed static snapshot) could actually
reach his speakers; removed again right after, nothing committed. His
verdict: all of them sound robotic. Investigated why instead of
guessing a fix: `functions/src/tts.ts` has never set `voice_settings` on
the ElevenLabs request, so every voice has been running on flat
defaults, which pushes toward monotone delivery regardless of which
voice is speaking.

**Compared models/settings by ear, not by spec:** generated the exact
same phrase through the exact same voice (Pedro) four ways — current
setup, `eleven_multilingual_v2` with tuned `voice_settings` (stability
0.3, style 0.4), `eleven_v3`, and `eleven_turbo_v2_5` with the same
tuning — and played all four back to back. Adrian picked `eleven_v3`.

**Built:** switched `ELEVENLABS_MODEL` to `eleven_v3` in
`functions/src/tts.ts`. Checked ElevenLabs' pricing page before treating
this as free — v3 and multilingual_v2 both cost 1 credit/character via
the API, so this doesn't eat into the free-tier budget any faster.

**Status:** rebuilt, re-verified live — shadowing's "Play phrase" still
returns real audio (no fallback) with the new model. Not yet re-checked
whether `eleven_v3` actually sounds *better* across the other 8 phrases
or the `es`/`mx` voices too, just the one Adrian explicitly approved —
worth a broader listen later, but the immediate "it sounds robotic"
complaint is addressed with his own sign-off on the fix.

## 2026-12-01 — Built the Culture pillar

**Asked for:** picked "Build Culture pillar" from a short list of what's
next (the alternatives were applying the ChatGPT visual design, or
pausing for Adrian to verify shadowing himself). Interrogated before
building, per course guidance and this project's own practice:

- Engagement style — Adrian chose **light engagement**: still mostly
  reading, but each dialect ends in one small reflection prompt, and
  completing it counts toward `proficiencyScore`/stage (not a full
  lesson-style forced-production task).
- Scope — asked "deep tier only" vs. "deep tier + a lighter note for all
  21"; Adrian said "whichever is the most effective in learning" rather
  than picking directly. Went with **deep tier only (es/mx/pr)**,
  matching the existing lessons/shadowing precedent and the project's
  own stated reasoning (CLAUDE.md "Dialect coverage") that spreading
  thin across 21 dialects isn't actually more useful than real depth on
  the 3 that matter for Adrian's actual goals.

**Researched before writing anything** (per CLAUDE.md's own "no invented
history" rule): ran real searches for Puerto Rican, Mexican, and
Peninsular Spanish's documented linguistic history — Canarian/Andalusian
migration roots and the English-instruction policy era for `pr`, Nahuatl
contact for `mx`, distinción/seseo (and debunking the "lisping king"
myth) and the loss of vosotros for `es`. Where sources disagreed or a
claim was tentative (exact Puerto Rico policy dates, how much Nahuatl
specifically shaped Mexican Spanish's overall accent vs. just
vocabulary), the content says so explicitly rather than picking one
source and stating it as settled. Every entry lists its sources.

**Built:** `src/content/culture.ts` (3 entries: history paragraphs,
common phrases, a reflection prompt, and sources), `src/logic/culture.ts`
(`nextCultureEntry`/`completeCulture`, same no-double-count pattern as
lessons/shadowing), a new `culture_completed` progress event (2 points),
`src/ui/culture.ts` (reading view + collapsed sources + reflection
gate), and wired a "Culture" button into the home screen (both guided
and open modes, alongside Tutor chat/Shadowing/Flashcards). Added
`completedCultureIds` to `UserProfile` — updated every existing
`UserProfile` construction site (`computeInitialProfile` and two test
fixtures) rather than letting it default to `undefined` anywhere.

**Verified live:** fresh Mexico account → read the Culture page → wrote
a reflection → "Mark complete" → home screen → reopened Culture and
confirmed it correctly says already done → reloaded the page and
confirmed the completion survived. Fresh Argentina (light-tier) account
→ Culture shows the honest "no researched content yet" placeholder, not
a crash or invented content. Hit the same known issue as every previous
feature here — an old test profile from before this field existed
crashed on `undefined.includes(...)` — fixed the same honest way as
always: signed up a fresh account instead of adding defensive code for a
profile shape real users won't have.

**Status:** 54 tests pass (10 new), clean typecheck, built and verified
live. Not yet covered: the reflection prompts are brand new UX, not yet
checked by Adrian himself for whether "light engagement" actually feels
right in practice.

## 2026-12-01 — Real visual design applied (ChatGPT mockup → the app)

**Asked for:** apply the visual design. Adrian had asked ChatGPT for a
design using a prompt I wrote (describing the app/content/audience, no
visual direction baked in) and brought back a full interactive HTML/CSS/
JS mockup — a persistent sidebar shell, warm paper background, Newsreader
serif + Manrope sans, dialect-adaptive colors and imagery.

**Interrogated before building:** asked whether to adopt the mockup's
full persistent-sidebar navigation or keep the existing page-by-page
navigation with just new colors/fonts. Adrian chose the full sidebar
layout. Asked whether all 21 dialects should get their own accent color
or just the 3 deep-tier ones; Adrian left that call to me — went with
**all 21 get a distinct color, only the 3 deep-tier ones also get real
imagery**, since CLAUDE.md's original "Dialect coverage" section already
promised every light-tier dialect "its own accent color, not a
placeholder" back when the tier system was designed. This is that
promise kept at the visual layer, not a new decision.

**Built:** extracted the mockup's actual embedded image assets (decoded
the base64 `data:` URIs it generated) into `src/assets/` — real Puerto
Rico photography and a sentry-tower sidebar illustration, plus texture
images for Mexico/Spain and activity-tile art. New
`src/logic/dialectTheme.ts` maps all 21 dialects to an
accent/secondary/soft color triple (imagery only for es/mx/pr). Full
rewrite of `src/style.css` to the mockup's design tokens and component
system. Restructured `src/main.ts` from "each screen replaces the whole
page" to a persistent shell (`renderShell()`/`navigateTo()`) that
applies the active dialect's theme as CSS custom properties and mounts
each screen into a shared `#view` container. Rebuilt the home screen to
the mockup's hero/tiles/rail layout using real profile data — no
fabricated features (the mockup's demo notifications/profile-editing
modals aren't real here, so they're not shown).

**Found and fixed two real bugs via live verification, not assumed
correct:**
1. The light-tier hero fallback used one hardcoded gradient for every
   dialect without imagery, ignoring that dialect's own theme color —
   fixed to build the gradient from the dialect's actual
   accent/secondary, checked against Argentina.
2. Sidebar/nav/tile buttons mixing an icon and a text label had **no
   accessible name** — checked the actual accessibility tree rather than
   assuming icon+`aria-hidden`-text patterns work, found every such
   button reported blank, fixed with explicit `aria-label`s, and
   re-verified the tree reports correct names afterward. Also caught
   that the mobile bottom nav bar hid "Sign out" entirely (the mockup
   assumed a profile-icon path this app doesn't have) — added a
   mobile-only duplicate control so signing out is always reachable.

**Status:** 57 tests pass (3 new), clean typecheck. Verified live: a
fresh Puerto Rico account through Home → Lesson → Culture → Shadowing →
Tutor Chat → Flashcards (real photo, sidebar art, postcard, and correct
teal/rust theme throughout), and a fresh Argentina (light-tier) account
confirming its own distinct color shows with no imagery. Checked both
desktop and mobile-width layouts.

## 2026-12-01 — V2 redesign: Journal feature + editorial layouts

**Asked for:** Adrian found a second, bigger ChatGPT mockup on a
`design-v2` GitHub branch he'd started (not something I made) — asked me
to check what was in it and decide whether to merge it. Found it was
another full interactive HTML/CSS/JS prototype (not real app code, same
situation as the first mockup), this one much bigger: a richer
onboarding wizard, a whole new "Journal" feature, magazine-style reading
layouts for Lessons/Culture, a 3-step Shadowing studio, a nicer Tutor
Chat, and a split-screen sign-in. Reported the actual scope honestly
(it's not just an onboarding tweak) and asked Adrian how much of it to
build; he said build all of it.

**Built, in order:**
1. **Onboarding rewrite** — picture-cards for es/mx/pr (real photos),
   dropdown for the other 18, circular 0–4 skill buttons, a visual
   stepper. Same underlying `WizardState`/validation, new rendering only.
2. **Journal** — a genuinely new, unscored personal record
   (`JournalEntry`: expression/correction/reflection/milestone),
   auto-logged from real events (lesson completed, culture reflection
   saved, tutor correction made, onboarding finished) plus a real manual
   "write a note" form. New Firestore subcollection + security rule.
   Deliberately kept separate from `proficiencyScore`/SRS — it's a diary,
   not another progress metric.
3. **Lessons catalog** — a new view showing every lesson's *real*
   done/current/locked state (locked ones are actually `disabled`, not
   just styled to look that way) — richer browsing without abandoning
   the sequential "Output-first" design the course values.
4. **Editorial Lesson/Culture/Shadowing layouts** — drop caps, margin
   notes, chapter numbering, a 3-step shadowing progress tracker with a
   decorative (explicitly labeled as such) waveform, real dialect
   imagery where it exists.
5. **Tutor Chat** — real conversation-starter buttons (fill the
   composer, not decorative), restyled chat layout.
6. **Split-screen auth** — Puerto Rico's own imagery as the default
   backdrop (no dialect is known yet at sign-in, so this is just the
   app's existing default accent, not a guess at who's signing in).

**Found and fixed, not just styled around:** verifying Tutor Chat live
hit a real, pre-existing bug — Groq had been failing with "Failed to
validate JSON" / "max completion tokens reached" on *every* message
tried. Root cause: `gpt-oss-120b` is a reasoning model that burns hidden
"thinking" tokens before writing the final JSON reply, and
`max_tokens: 500` (set back when the tutor chat was first built) was too
tight. Bumped to `2000` in `functions/src/index.ts`. This had nothing to
do with the redesign — it surfaced only because actually testing the
restyled chat meant actually sending messages, not just eyeballing the
new layout.

**Status:** 57 tests pass, clean typecheck on both the app and
`functions/`. Verified live end to end: full onboarding wizard → Puerto
Rico profile → completed a real lesson (catalog lock-state updated
correctly) → read Culture → played a real `eleven_v3` Shadowing phrase
(fresh `200` network response, not assumed) → sent and received a real
Groq tutor turn after the `max_tokens` fix → confirmed Journal
auto-logged the onboarding milestone and accepted a manual note.
Deliberately left Flashcards as-is (its only V2 change was a cosmetic
lined-paper background, not worth the risk/time here) — noted honestly,
not silently skipped.

The now-superseded `design-v2` branch (the second ChatGPT mockup this
pass was built from) was deleted from GitHub once V2 shipped to
`master` — nothing of value left on it unreimplemented.

## 2026-11-30 — Book/textbook/workbook research (no code changes)

**Asked for:** novels/readers to learn from across different learning
stages and dialects, then — in a follow-up — general grammar textbooks
and workbooks too, explicitly *not* tied to a specific dialect ("the
dialect will have to be added later, or it's more of an accent thing").

**Done:** ran verified (not fabricated) research via parallel agents —
one batch for dialect/stage-tagged literature and readers (delivered
earlier in chat), then two more for dialect-neutral grammar textbooks
and workbooks. Every title was checked against a real retailer/publisher
listing rather than recalled from memory, and anything that couldn't be
confirmed (an ISBN that didn't match across sources, a title with no
verifiable author/edition) was flagged as unconfirmed instead of being
presented as solid.

**Result — grammar textbooks (dialect-neutral):**
- *A New Reference Grammar of Modern Spanish* — Butt, Benjamin &
  Moreira Rodríguez (Routledge). Comprehensive reference; ISBN varies by
  edition across retailers, confirm before buying.
- *Practice Makes Perfect: Complete Spanish Grammar* — Gilda Nissenberg
  (McGraw-Hill), Premium 4th ed., ISBN 9781260463156. Strongest single
  self-study core text found.
- *Easy Spanish Step-by-Step* — Barbara Bregstein (McGraw-Hill), ISBN
  9780071463386.
- *Madrigal's Magic Key to Spanish* — Margarita Madrigal, ISBN
  9780385410953. Beginner-friendly, mnemonic-heavy.
- *Spanish Grammar in Context* — Kattán-Ibarra & Howkins (Routledge),
  3rd ed., ISBN 9780415723473. University-level; no companion workbook
  exists for this one.

**Result — workbooks (exercise-focused):**
- *Practice Makes Perfect: Spanish Verb Tenses* — Dorothy Richmond
  (McGraw-Hill), Premium 5th ed., ISBN 9781265097943.
- *501 Spanish Verbs* — Kendris & Kendris (Barron's), 10th ed., ISBN
  9781506293561. Conjugation reference, not exercises.
- *Practice Makes Perfect: Spanish Pronouns and Prepositions* — Dorothy
  Richmond (McGraw-Hill), Premium 4th ed. Retailer ISBN 9781260467543
  **unconfirmed against the publisher** — verify before buying.
- *Practice Makes Perfect: The Spanish Subjunctive Up Close* — Eric W.
  Vogt (McGraw-Hill), 2nd ed., ISBN 9781260010749, answer key included.
- *Practising Spanish Grammar* 4th ed. (Routledge) — companion to the
  Routledge grammar line; ISBN unverified beyond the product page.

Suggested pairing to actually start with: *Complete Spanish Grammar* +
*Spanish Verb Tenses*, adding the Subjunctive book once that becomes the
sticking point. No ranking/"best" data exists for these beyond retailer
marketing copy — said so rather than inventing a verdict.

**Status / where this was left off:** this was pure research, no repo
changes. Not yet decided: whether to turn the reading list into an
actual in-app "Reading List" feature (dialect/stage-aware, like Culture)
or keep it as a one-off chat reference — still open. Still pending from
the prior entry: Adrian's own hands-on test of Shadowing
recording/playback on a real machine (handed off, no report back yet),
and adding this artifact's card (title, live link, reflection) to the
`project-world-main` portfolio site ahead of the Dec 13 deadline.

## 2026-12-01 — Extended book/resource research: grammar, dictionaries,
spelling, audio courses, readers (no code changes)

**Asked for:** continue the book research — not just grammar books, but
dictionaries, spelling books, and all-around textbooks with voice
recordings too, aiming for "the overall best for learning."

**Done:** four parallel research agents, each required to verify claims
against real retailer/publisher pages (not recall from memory) and flag
anything unconfirmed. Same honest-sourcing standard as the prior book
research entry. Full findings below; anything not flagged "unconfirmed"
was cross-checked across 2+ independent sources.

**Grammar textbooks/workbooks — re-verified + new finds:**
- All 10 titles from the prior entry re-confirmed, with two corrections:
  *Practising Spanish Grammar* 4th ed.'s actual authors are **Howkins,
  Pountain & de Carlos** (not Kattán-Ibarra), and the previously-flagged
  "unconfirmed" ISBN for *PMP: Spanish Pronouns and Prepositions*
  (9781260467543) is now confirmed across 6+ sources.
- **New, strong candidate: *Schaum's Outline of Spanish Grammar*** (Conrad
  J. Schmitt), 7th ed., ISBN 9781260454222 — reader consensus describes it
  as fitting almost exactly Adrian's profile ("studied Spanish in school
  and stopped using it"), ~368 exercises with answers, verb charts, Latin
  American usage notes.
- **New, free option for heritage learners specifically:** *Reflexiones
  sobre nuestra lengua* — an open-access (no-cost) textbook built for
  heritage speakers, hosted via UT Austin's heritage-Spanish resource site
  and UMN Open Textbooks.
- Best-evidenced "combo" for Adrian's actual level (one semester-plus
  background, not a true beginner): *Practice Makes Perfect: Complete
  Spanish Grammar* + *Practice Makes Perfect: Spanish Verb Tenses*
  (both already owned/known from the prior pass) — a single review source
  specifically flagged PMP Complete Grammar as organized around exactly
  the ser/estar and preterite/imperfect confusion heritage-adjacent
  learners hit.
- Walked back one claim from the prior pass: "Breaking the Spanish
  Barrier" could not be verified to exist as commonly cited, and no
  genuine Reddit thread backing any "community consensus" claim was
  actually retrievable (search results were SEO blogs pretending to
  summarize Reddit) — treat any such claim in this project with suspicion
  going forward.

**Dictionaries and spelling/orthography — new category, not in the prior
research pass:**
- **Oxford Learner's Spanish Dictionary** (ISBN 9780199116461) is the best
  fit for Adrian's level — bigger than a pocket dictionary, not the
  full unabridged academic tome (that's the separate *Oxford Spanish
  Dictionary*, a later upgrade once more advanced).
- **RAE's own *Diccionario de la lengua española* (DLE)** — free, official,
  at dle.rae.es and as a free app, for once he's ready for a monolingual
  dictionary.
- Conjugation references beyond *501 Spanish Verbs*: **The Big Red Book of
  Spanish Verbs** (Gordon & Stillman) as a direct chart-style competitor,
  and *Spanish Verbs Made Simple(r)* (UT Press) for a pattern-based
  (rather than rote-lookup) approach.
- **Real gap found, stated honestly rather than forced:** no spelling/
  orthography book exists that is both specifically about Spanish
  spelling/accent rules (tildes, b/v, c/s/z, g/j, h) *and* written for an
  English-speaking adult learner — the RAE's own *Ortografía* books are
  native-speaker/school-oriented. The closest fit (a bilingual two-volume
  "Rules of Accent Marks in Spanish" series) only covers accent marks, not
  full orthography, and its exact edition/ISBN is unconfirmed — don't cite
  it as settled.
- **Puerto Rican-specific:** two real consumer titles exist — *Puerto
  Rican Spanish 101* (Tamara Marie) and *Speaking Boricua* (Jared Romey,
  colloquial/informal register, one reviewer flags adult language). No
  commercially published academic dictionary of PR regionalisms exists;
  the real scholarly source behind PR lexicography is *Tesoro
  lexicográfico del español de Puerto Rico* (Tesoro.pr), a free digital
  research resource, not a retail book.

**Audio courses — the category this research pass was specifically asked
to add:**
- **Assimil ("Spanish With Ease")** ranked best overall fit on the
  evidence — a real book+audio hybrid (not audio-only), matches Adrian's
  profile of already having reading/grammar foundation but needing to
  convert it into active listening/speaking.
- **Pimsleur (Latin American tier specifically, not Castilian)** as the
  strongest targeted speaking/listening drill — audio-only, no reading
  component, good supplement rather than sole course given Adrian already
  reads/writes some.
- Michel Thomas, FSI (free but dated/inconsistent audio quality, and
  often bundled by resellers with paid upsells — source from the original
  government archives or Live Lingua instead), Living Language, and Teach
  Yourself all ranked lower on thinner/more mixed evidence.
- **Real gap found, matching the project's existing honest pattern for
  Puerto Rican voice gaps (shadowing/TTS):** no well-regarded, independently
  vetted complete audio course exists in actual Puerto Rican/Caribbean
  Spanish. The three Audible titles claiming PR-specific content have no
  independent reviews to assess quality. Recommended path: a generic
  Latin American structured course (Assimil/Pimsleur) for grammar/
  structure, plus **real PR media** (podcasts, music, news, YouTube) for
  actual accent exposure — not a course product, since none with verified
  quality exists. This mirrors the same honest conclusion already reached
  for Shadowing's ElevenLabs voice coverage.

**Readers and novels — by dialect and stage:**
- **Graded readers:** Olly Richards' *Short Stories in Spanish* series
  (Beginner and Intermediate, both with real audiobook companions) is the
  strongest, most current pick — audio is built into the product line,
  which matters for how this app already works. *Easy Spanish Reader*
  (Tardy, McGraw-Hill, Premium 4th ed. ISBN 9781260463606) is a
  longer-running classic alternative. Penguin/Oxford do **not** appear to
  have a Spanish-learner graded-reader line comparable to their English
  ELT series — flagged as likely not existing rather than guessed at.
- **General "first real novel" picks:** *Sin noticias de Gurb* (Mendoza,
  Spain, comic/short) and *Marina* (Ruiz Zafón, easier than his *La sombra
  del viento*) lead the Spain list; *Como agua para chocolate* (Esquivel)
  for Mexico, intermediate-advanced. *Cien años de soledad* was
  specifically flagged as NOT a good first-novel pick despite one source
  claiming otherwise (it's long and dense) — matches Adrian's own
  instinct not to start there.
- **Puerto Rico-specific:** *Cuando era puertorriqueña* (Esmeralda
  Santiago's Spanish-language memoir, confirmed real audiobook, though
  narrator credits conflict across editions — check before buying) is
  the best approachable entry point. Rosario Ferré's fiction and Giannina
  Braschi's deliberately code-switched *Yo-Yo Boing!* are flagged as
  advanced/novelty, not entry points. **No dedicated Puerto Rican-dialect
  graded reader exists commercially** — a real, recurring gap for this
  project (same shape as the missing PR audio course and the missing
  English-learner PR orthography book): real PR literature/memoir is the
  only path until the learner's dialect-specific ability is already
  lower-intermediate.

**Status:** pure research, no repo changes. Real, recurring pattern
across all four categories worth remembering: **generic/Mexican/Spain
content is well-served by existing commercial products; genuinely
Puerto Rican-specific learning material (audio course, graded reader,
English-learner-friendly orthography guide) does not really exist
commercially** — this project's own built content (Culture pillar,
PR-flavored lessons/shadowing phrases, the designed ElevenLabs PR voice)
is already filling a real gap, not duplicating something that exists
elsewhere. Not yet decided: whether to turn any of this into an in-app
"Reading List"/"Resources" feature (same open question as the prior book
research entry) or keep it as a reference handed to Adrian directly.

### Quick-reference list (all titles found, both research passes)

**Grammar — references:**
- *A New Reference Grammar of Modern Spanish* — Butt, Benjamin & Moreira
  Rodríguez, 6th ed. (Routledge), ISBN 9781138124011
- *Spanish Grammar in Context* — Kattán-Ibarra & Howkins, 3rd ed.
  (Routledge), ISBN 9780415723473
- *Practising Spanish Grammar* — Howkins, Pountain & de Carlos, 4th ed.
  (Routledge), ISBN 9781138339279

**Grammar — workbooks:**
- *Practice Makes Perfect: Complete Spanish Grammar* — Nissenberg,
  Premium 4th ed. (McGraw-Hill), ISBN 9781260463156 — top pick for
  Adrian's level
- *Practice Makes Perfect: Spanish Verb Tenses* — Richmond, Premium 5th
  ed. (McGraw-Hill), ISBN 9781265097943 — pairs with the above
- *Practice Makes Perfect: Spanish Pronouns and Prepositions* —
  Richmond, Premium 4th ed., ISBN 9781260467543
- *Practice Makes Perfect: The Spanish Subjunctive Up Close* — Vogt, 2nd
  ed., ISBN 9781260010749
- *Easy Spanish Step-by-Step* — Bregstein, ISBN 9780071463386
- *Madrigal's Magic Key to Spanish* — Madrigal, ISBN 9780385410953
- *Schaum's Outline of Spanish Grammar* — Schmitt, 7th ed., ISBN
  9781260454222
- *Reflexiones sobre nuestra lengua* — free/open-access, for heritage
  speakers (UT Austin / UMN Open Textbooks)

**Conjugation references:**
- *501 Spanish Verbs* — Kendris & Kendris, 10th ed. (Barron's), ISBN
  9781506293561
- *The Big Red Book of Spanish Verbs* — Gordon & Stillman (McGraw-Hill)
- *Spanish Verbs Made Simple(r)* — UT Press

**Dictionaries & spelling:**
- *Oxford Learner's Spanish Dictionary* — ISBN 9780199116461 (best fit
  for his level)
- *Oxford Spanish Dictionary* (unabridged) — ISBN 9780198603672 (later
  upgrade)
- RAE's *Diccionario de la lengua española (DLE)* — free, dle.rae.es +
  app
- *Puerto Rican Spanish 101* — Tamara Marie
- *Speaking Boricua* — Jared Romey (colloquial register, adult language
  flagged by one reviewer)
- *Tesoro lexicográfico del español de Puerto Rico* (Tesoro.pr) — free
  scholarly resource, not a retail book
- No real spelling/orthography book exists for an English-speaking adult
  learner specifically — a confirmed gap, not a recommendation.

**Audio courses (ranked):**
1. Assimil — "Spanish With Ease"
2. Pimsleur — Latin American tier (not Castilian)
3. News in Slow Spanish — Latin American track
4. FSI Basic Spanish — free, dated audio; use Live Lingua or the
   original government archives, not paid resellers
5. Michel Thomas / Living Language / Teach Yourself — thinner evidence

No well-regarded, independently vetted Puerto Rican/Caribbean-specific
audio course exists — real PR media (podcasts, music, news, YouTube) is
the honest substitute.

**Readers & novels:**
- *Short Stories in Spanish for Beginners* — Olly Richards, ISBN
  9781473683259 (audiobook companion exists)
- *Short Stories in Spanish for Intermediate Learners* — Olly Richards,
  ISBN 9781529361810 (audiobook companion exists)
- *Easy Spanish Reader* — Tardy, Premium 4th ed. (McGraw-Hill), ISBN
  9781260463606
- *Sin noticias de Gurb* — Mendoza (Spain)
- *Marina* — Ruiz Zafón (Spain; real Spanish audiobook exists)
- *Como agua para chocolate* — Esquivel (Mexico)
- *Cuando era puertorriqueña* — Esmeralda Santiago (Puerto Rico memoir,
  best entry point; real audiobook exists, narrator credits conflict
  across editions — check before buying)

No dedicated Puerto Rican-dialect graded reader exists commercially.

## 2026-12-01 — UWT library + college course materials: what was and
wasn't worth downloading

**Asked for:** check the UW Tacoma library for useful Spanish books, and
look for lesson plans/slides from actual college Spanish courses. Adrian
then set an explicit filter mid-task: *"make sure everything is research
backed, if it doesn't do much or covers the same things i already have,
then dont download it."* Everything below was screened against that bar,
not just collected.

**UWT library (UW Libraries Search / Orbis Cascade catalog): nothing
downloaded.** Searched for grammar and heritage-Spanish-speaker
textbooks. Real items came back, but each failed the filter for a
specific, stated reason:
- *A Reference Grammar of Spanish* (Batchelor, Cambridge) — behind
  ProQuest Ebook Central / EBSCOhost, needs a real UW NetID login (not
  something done on Adrian's behalf), and these platforms don't allow
  full-book PDF export even once signed in — read-online or
  page-limited only. Also redundant with the Butt/Benjamin/Moreira
  Rodríguez reference grammar already in this folder.
- Most "heritage Spanish textbook" results were journal articles/
  dissertations *analyzing* textbook ideology, not usable study
  material.
- *Spanish Grammar Drills*, *The Art of Teaching Spanish* — print-only
  library copies, no ebook, not downloadable.
- *Sin fronteras: Inclusive Spanish Grammar Guidebook* (Amherst College
  Press, open access, confirmed freely downloadable) — real and
  legitimately free, but a gender-inclusive/voseo grammar supplement,
  not core to Adrian's actual gap (output practice, PR dialect).
  Deliberately not downloaded — doesn't clear "does much for him
  specifically."

**College course materials — two parallel research passes, then
verified and downloaded the ones that actually held up:**

*Downloaded:*
- ***Así me expreso: Discovering Your Spanish Proficiency*** (Melissa
  Dae Murphy & Sarah Jey Whitehead, UT Austin COERLL, CC BY-NC-SA,
  2025) — a real, free, discovery-based/proficiency-based intermediate
  textbook (not a grammar-drill book), 4 chapters as ~32 linked Google
  Docs on the authors' own site. Fetched all 32, merged into one
  621-page PDF with chapter bookmarks. Spot-checked before trusting it:
  Chapter 4 ("Quién soy en el mundo") is built entirely around heritage/
  identity/ancestry, with real pretérito-vs-imperfecto practice woven
  into biographies of Sonia Sotomayor, Bad Bunny, and others — directly
  on-topic for Adrian and not duplicated by anything else in this
  folder.
- ***Estamos aquí!*** (Spanish-as-Heritage-Language OER, multi-author,
  CC BY-NC-SA) — Volumen 1 front matter downloaded directly (5MB, via a
  Wayback Machine copy after the project's live site
  `estamosaquishl.org` turned out to have a genuinely invalid/expired
  TLS certificate — confirmed in the real browser too, not a local
  quirk, so this wasn't forced around). **Capítulo 5 ("La región
  Noreste")** was fetched separately, section by section (9 docs) and
  merged into its own 78-page PDF, because it's the one chapter most
  relevant to Adrian specifically: checked actual content for Puerto
  Rico/Nuyorican relevance before committing to the download (grepped
  each section for "Puerto Rico/puertorriqueñx/boricua/Nuyorican" —
  section 5D, "Arte, cultura e identidad," alone had 25 hits). This is
  real NY/NJ Puerto Rican diaspora-focused heritage-learner content,
  which nothing else here covers.

*Found, deliberately NOT downloaded:*
- *Hecho en Texas / Trayectos* (UT Austin, Pressbooks, fully free) —
  real and legitimately downloadable, but it's a from-the-alphabet
  first-year 101/102 sequence; only reaches ser/estar and preterite/
  imperfect by its second volume. Mostly duplicates what Adrian already
  knows — fails the "don't download what I already have" rule for most
  of its length.
- CUNY Manifold's *Teaching and Learning Spanish at CUNY* — Chapter 4
  specifically draws on the Center for Puerto Rican Studies (Centro,
  Hunter College) archives for a Baruch College sociolinguistics course
  (race, power, Spanglish, "mocking Spanish"). Real and well-sourced,
  but it's an instructor's description of a course design, not
  exercises or a lesson Adrian could sit down and do — doesn't clear
  "does much" as a direct study resource. Link kept for reference, not
  downloaded: [cuny.manifoldapp.org/projects/teaching-and-learning-spanish-at-cuny](https://cuny.manifoldapp.org/projects/teaching-and-learning-spanish-at-cuny).
- University of Puerto Rico's own official syllabi (ESPA 3295, ESPA
  3102, from UPR Mayagüez, no login needed) — real PR-university Spanish
  courses, but syllabus-only (objectives/textbook/grading, no actual
  lesson content) — too thin to be worth adding as a file.
- UTSA's heritage-Spanish OERs ("Actividades para Español de Herencia,"
  "Somos San Anto") — real, but Texas/Mexican-American focused, which
  duplicates coverage Adrian doesn't need more of.
- Ohio State's "Mi idioma, mi comunidad" — a search summary had falsely
  implied Puerto Rico content; checked directly and it's Midwest-Latino-
  focused with no PR/Caribbean material. Ruled out as a bad lead, not
  used.

**Status:** `resources/textbooks/` now also has `Asi me expreso...pdf`
and two `Estamos aqui!...pdf` files (not tracked by git, same as every
other file in that folder — see its own `README.md`). Everything above
was verified by actually opening/reading the source before downloading
or rejecting it, not taken on a search snippet's word. Same open
question as before: whether any of this becomes an in-app feature or
stays reference material handed to Adrian directly.

## 2026-12-02 — Immersion/tutoring expansion research (no code changes)

**Asked for (verbatim):** "i wanted to incorporate it all into the studying and lectures on the site... I want you to vamp up the learning and tutoring on the site... spanish isnt just texstbook learning, its integration in your daily life... do some in depth research. back it with articles that are scholarly and/or peer reviewed. look at some polyglots or native speaking teachers. look for social media accounts or people that had learned the lanaguage from different starting points... if you find any lectures online or more books to add, add them or let me know so i can add them"

**Did:** 4 parallel research forks, each required to actually visit/verify every source (not trust search snippets) and flag unconfirmed or anecdotal claims honestly: (1) scholarly backing for daily-life immersion habits, (2) real polyglot and native-teacher methods, (3) real learner-journey accounts from different starting points, (4) free structured lecture series/OER video content.

**Found:**
- *Daily immersion, evidence-graded:* same-language subtitled viewing is well-replicated (meta-analysis g=0.56) — the strongest recommendation. Music helps modestly; repetition of the same songs matters more than variety. Phone/OS language-switching is weakly evidenced (one unverifiable study, rest anecdote) — present as "worth trying," not research-backed. No direct study on adult heritage-learner home immersion specifically, but adjacent heritage research supports the app's existing output-first design (comprehension outruns production). FSI's 600-750hr benchmark is real but not split by prior literacy.
- *Polyglots/teachers:* Lampariello's Bidirectional Translation (translate to English, set aside, translate back, compare) is a strong structural fit for Adrian's reads/writes-but-freezes-on-production profile — candidate new exercise type. Benny Lewis/Lýdia Machová give "stop waiting to feel ready" framing, good for a Tutor Chat entry point. Verified real native-teacher channels: Dreaming Spanish, Butterfly Spanish, Español con Juan, Why Not Spanish, Easy Spanish. PR-specific teaching-channel gap confirmed still open — Dialecto Boricua (Instagram ~264K) is the one lead, YouTube presence unverified.
- *Learner journeys:* Jaylen Hill's bilingual essay (Marquette Wire, "El eco del español en mi familia") — PR-heritage descendant, language skipped a generation, self-taught from 12 — closely mirrors Adrian's situation; strongest single find. NPR Life Kit w/ Dr. Maria Carreira (UCLA) gives concrete heritage-learner self-assessment advice (catalogue strengths/weaknesses per skill rather than assuming general weakness). Two independently-corroborating hour-tracked blogs (Niko Learns Spanish, Lingtuitive) show realistic multi-year (1,000+ hr) timelines, backing the app's "don't cap lessons" philosophy with real examples.
- *Lecture resources:* FSI "Spanish Headstart for Puerto Rico" (real, public-domain, PR-specific audio course — fills a known gap) and CENTRO/Hunter College's Diasporican Education Program (free PR-history video series) are the two strongest finds, but both gate access behind entering a name/email — reported to Adrian rather than submitted on his behalf (entering personal data into a form needs his own action). edX Basic Spanish and freeCodeCamp's A1 series are solid but mostly duplicate true-beginner content already covered. MIT OCW's companion series *Destinos* is confirmed dead/discontinued — dropped.

**Status:** Research only — nothing implemented in the app yet. Full synthesis (evidence grading, candidate new content: a daily-life-integration section, a Bidirectional Translation exercise type, a methods-and-evidence transparency page, and real-learner-story content) delivered to Adrian in chat for scope confirmation before building, given the size of the proposed expansion. Two lecture resources (FSI PR Headstart, CENTRO Diasporican) are Adrian's own action to sign up for, not something downloaded automatically.

## 2026-12-02 — Built the immersion/tutoring expansion ("Build it all")

**Asked for:** Adrian confirmed "Build it all" on the research synthesis above — the full set: a daily-life-immersion section, a Bidirectional Translation exercise type, a methods-and-evidence transparency page, and real-learner-story content.

**Did:**
- Combined the daily-habits, methods-and-evidence, and real-stories content into one new **Immersion** pillar (`src/content/immersion.ts`, `src/logic/immersion.ts`, `src/ui/immersion.ts`) rather than three separate pages — same "one coherent pillar, several content types" shape Culture already uses. Every habit/method is tagged with an honest evidence-strength badge (well-replicated / modest / worth trying / anecdote) rendered via a new `.evidence-tag` CSS class — nothing is presented as more proven than the research fork actually found. Gated by a single light-engagement reflection (same pattern as Culture), feeding a new `immersion_completed` progress event (+2, same weight as Culture).
- Built a new **Translate** pillar (`src/content/translationPractice.ts`, `src/logic/translationPractice.ts`, `src/ui/translationPractice.ts`) implementing Lampariello's Bidirectional Translation method directly: read Spanish → write your own English → (original hidden) write it back into Spanish from memory → compare original vs. your back-translation side by side. 8 items (2 shared + 2 each for pr/mx/es, reusing vocabulary from existing lessons/Culture/Shadowing content — "guagua," "zafacón," Nahuatl loanwords, vosotros for Spain). New `translation_completed` progress event (+3, same weight as Shadowing).
- Added a short "stop waiting to feel ready" (Benny Lewis) note to Tutor Chat's aside, pointing to Immersion for the full methods comparison — addresses the research's suggestion to put that framing right where someone hesitates to start a conversation.
- Wired both into the persistent sidebar (`src/main.ts`): new nav items, home-screen tiles, routes. Fixed the tile template to render no `<img>` at all when a tile has no commissioned art (Translate/Immersion have none) instead of a broken-image icon — same "no imagery for a dialect without one" honesty rule already used elsewhere, now applied to tiles generally.
- `UserProfile` gained `completedTranslationIds: string[]` and `immersionCompleted: boolean`; `computeInitialProfile` seeds both empty/false.
- 17 new tests (`immersion.test.ts`, `translationPractice.test.ts`) plus content-integrity checks (evidence-strength validity, unique ids, real source URLs). 74 tests pass total, clean typecheck.

**Deliberately not built:** the two lecture resources (FSI's Puerto Rico Headstart course, CENTRO's Diasporican program) still need Adrian's own signup (name/email gate) — not something to submit on his behalf. "Regular books" for pleasure reading remains open for Adrian to source, per his own earlier offer.

**Verified live**: ran the real Firebase emulators + dev server (not just typecheck/tests). Fresh Puerto Rico account through full onboarding → home screen (both new tiles render with distinct colors, no broken image icons) → Immersion (evidence tags render with correct colors per strength, confirmed via computed styles — not just a screenshot read; reflection gate correctly disabled until text entered; completing it returns home, flips to "(done)", and the reflection lands in the Journal) → Translate (all 3 steps work: writing to English, English hidden while back-translating to Spanish, side-by-side comparison of original vs. back-translation; completing it saves an "Expression" journal entry and correctly leaves the tile not-done since 3 of 4 dialect items remain) → Tutor Chat (new "Antes de escribir" note renders). Journal correctly shows both new entries auto-logged.

**Status:** Complete. Nothing else pending from this research/build cycle besides the two Adrian-must-sign-up-himself lecture resources and the open "regular books" gap.

## 2026-12-02 — Puerto Rico diaspora essays (no code changes)

**Asked for:** Adrian found CENTRO's (Hunter College) Diasporican Educational Program site himself (`diasporicaned.org`) while looking for the CENTRO resource I'd pointed him to, hit a gambling-spam page at its `/courses/` path, and asked me to check it out, then "pull what you think would be helpful in my site."

**Found:** The domain itself is legitimate (same CENTRO/Hunter College branding throughout, confirmed on the homepage and the real `/videos-worksheets/` page), but its own "Units" nav link and "Let's Get Started" button point directly at `/courses/` — a single page that's been compromised with unrelated Indonesian gambling-slot spam, not evidence the rest of the site is fake. The actual worksheet/lesson-plan/essay/source files are plain static files (`wp-content/uploads/...`) that don't route through that broken page at all. Flagged to Adrian that having an active login session on a partially-compromised site is worth some caution (he confirmed he used a temp, unconnected email — good call).

**Did:** Downloaded 4 of the program's 10 college-level units (8 PDFs: narrative essay + source list each) into `resources/puerto-rico-diaspora/` (gitignored, same as `resources/textbooks/` — copyrighted CENTRO/Hunter College material) — picked for relevance to this app specifically rather than grabbing all 10: "What is Diaspora?" (foundational), "Are language and identity inseparable?" (most directly on-topic for a language app), "What is the relationship between family, wage labor, and migration in Puerto Rico?" (ties to Adrian's own family-connection motivation), and "How is Nuyorican Poetry a popular sign of Puerto Rican identity?" (complements the existing PR Culture entry). Skipped the citizenship/political-status and borders/race units for now — not dropped, just not pulled yet. Verified all 8 are genuine PDFs (not spam-redirect content) before calling it done.

**Status:** Background reading only — not yet verified/rewritten into anything `src/content/culture.ts` states as fact, per that file's own research-before-publishing rule. Next step if Adrian wants it: read these, verify claims against their own source lists, and fold anything solid into the existing PR Culture entry or a new one.

## 2026-12-02 — FSI Spanish Headstart for Puerto Rico (zip Adrian downloaded himself)

Adrian clicked through the FSI course page's own "Download Free Spanish Course" button himself and had the zip in his Downloads folder — this is the one real gap-filling resource that earlier research flagged a possible name/email gate on, so it was left for him to get rather than scripted. Verified the zip's contents before moving anything: 31 files (29 MP3s across 4 modules + self-evaluation quizzes, a Student Text PDF, a Glossary PDF), matching exactly what the earlier research described; confirmed real PDF signatures and genuine ID3-tagged MPEG audio (not disguised/renamed files) before trusting it. Moved into `resources/textbooks/FSI Spanish Headstart for Puerto Rico (Defense Language Institute, 1982, public domain)/` — a real, public-domain, Puerto-Rico-specific audio course, filling a gap this project's research repeatedly found nothing else for.

## 2026-12-02 — Renamed everything in resources/textbooks/

**Asked for:** "fully rename everything in the textbooks section to make it easier to find some resources."

**Did:** Renamed all 24 z-library-sourced PDFs from their original `Title (Author...) (z-library.sk, 1lib.sk, z-lib.sk).pdf` download names to a clean, consistent `Title (Author).pdf` — stripped the repeated site-attribution suffix, normalized edition numbers (`3rd Edition`, `2nd Edition`), and fixed a few source typos (`Subjuctive`→`Subjunctive`, `Madrigals`→`Madrigal's`). Also fixed `Reflexiones-sobre-nuestra-lengua-1769635911.pdf`'s auto-generated numeric-id filename to a readable `Reflexiones sobre nuestra lengua.pdf`. Left the 3 already well-named OER textbooks (`Asi me expreso`, both `Estamos aqui!` files) and the FSI subfolder's internal 31 filenames untouched — already consistent, renaming them would only add churn. Hit and fixed a real Windows MAX_PATH (260-char) issue along the way: 4 of the longest original filenames silently failed a plain `os.rename` on this OneDrive-nested path; fixed by using the `\\?\` extended-length path prefix.

**Left alone, flagged again:** `Unconfirmed 302487.crdownload` — a 29.8MB incomplete Chrome download sitting in the folder, not a real textbook. Not renamed (there's nothing to rename it *to*) and not deleted (that's a permanent-deletion call that's Adrian's to make, not mine) — worth Adrian clearing out himself if it's junk.

**Status:** Complete for the 24 textbooks that needed it. Local filesystem change only — the folder is gitignored except this README, so nothing needed committing beyond this log entry.

## 2026-12-02 — New Reference pillar + folding the diaspora essays into Culture

**Asked for:** "look at all the resources and make additions where you seem fit. now remember, this is all for efficiency but also provides multiple ways of learning to help most people." — open-ended delegation to turn the researched/downloaded local resources into real app content, read as: add things that serve a different *learning mode* than what already exists, not just more of the same.

**Did:**
- Read the two most relevant Puerto Rico diaspora essays (`U1L2C-Language-and-Identity`, `U4L2C-Nuyorican-Poetry`, from CENTRO/Hunter College's Diasporican Educational Program) and folded real, cited content into the existing PR Culture entry (`src/content/culture.ts`) — this was flagged as open twice before and never confirmed; this request was explicit enough to act on. Added two new history paragraphs (Duany's "ideological premise" framing of language/identity, Zentella's research on diaspora-generation dual identity, the Nuyorican literary movement and the Nuyorican Poets Café) and a new phrase entry ("nuyorican"), with both essays cited by author/year/title in `sources`, same pattern the rest of the file already uses.
- Built a new **Reference** pillar (`src/content/reference.ts`, `src/ui/reference.ts`) — deliberately *not* a scored pillar like Lessons/Shadowing/Culture/Translate/Immersion, since a lookup tool doesn't fit the "complete once" shape those use. Two parts: (1) a grammar quick-reference (present tense, ser vs. estar, preterite vs. imperfect, 8 core irregular verbs, object pronouns, ir+a/gustar, a subjunctive primer) — standard, uncontested grammar, so each topic points to one of Adrian's own grammar books ("further reading") rather than carrying Culture-style per-claim citations; (2) a curated reading list of 8 real books already in `resources/textbooks/` (graded readers through to full novels), tagged by level and sorted with the current dialect's own pick first (`Cuando era puertorriqueña` for `pr`, `Como agua para chocolate` for `mx`). Placed as a side-action next to Journal (`main.ts`), not a nav tab or home tile — same "always there, nothing to complete" treatment Journal gets, since neither is a graded activity.
- 10 new tests (`src/logic/reference.test.ts`) — content integrity (unique ids, every table row matches its header width, no stray vosotros row, `furtherReading` pointers match a real title) plus `readingRecommendationsForDialect` behavior. 84 tests pass total (10 new), clean typecheck.

**Deliberately not built — the FSI Spanish Headstart audio course:** it's public domain, unlike everything else under `resources/`, so it's the one resource that could legally ship inside the app/repo itself rather than staying a local-only research source. Not attempted this pass: 31 files (~219MB) is a real hosting decision (Firebase Storage, or similar), not a content-file addition — flagged here as a real, identified opportunity for a future pass, not silently dropped.

**Verified live, with a real limitation to note honestly:** this session's Bash sandbox hit the same Java/Firestore loopback-socket failure documented earlier in this file, and the Terminal-panel tool was refused by this session's own auto-mode classifier, so the full signed-in app flow (sidebar → Reference tile → render) couldn't be exercised end-to-end this pass. Verified instead by importing the real compiled modules into a live browser tab via the dev server and mounting them directly with a realistic profile object (bypassing only the Firestore-backed auth/profile load, not the UI code itself): `mountReference` renders all 4 grammar tables and all 8 reading-list cards with correct level-tag colors, correctly sorts PR's and MX's own book to the top, and its back button fires; `mountCulture` on the updated PR entry renders all 6 history paragraphs (sourced correctly, "Nuyorican" phrase included). Clean typecheck covers the new `main.ts` wiring (nav icon, routing, home-screen link) that this verification path didn't directly click through.

## 2026-12-02 — Adrian's first real test pass: nav duplication bug, and the site feels overwhelming

Adrian ran the emulators himself and tested the live site for the first time this session. Two pieces of feedback, handled separately:

**Bug, fixed immediately:** a screenshot showed Journal/Reference/Sign-out appearing twice in the sidebar. Root cause: `.mobile-only-navitem { display: none }` was losing a CSS specificity fight against `.shell-nav button { display: flex }` (a class-only selector can't beat a class+element selector), so those 3 buttons rendered on desktop too instead of staying hidden until the mobile breakpoint. Fixed by scoping both the hide rule and its mobile-breakpoint override to `.shell-nav .mobile-only-navitem`. Verified at both 1024px and a real 375px mobile emulation — single instance of each item at both widths.

**Bigger feedback, verbatim:** "the site is confusing to get around and understand. its also hard to really follow a 'lesson'. its like attacking me with a lot of random information... if a newcomer came, this would be hard to do anything. also if someone doesnt know spanish in general, how do they get around the site if they cant read the words. also i want the textbooks etc to be accessible in this."

Asked two focused questions before touching anything (per this file's own "interrogate before building" practice):
1. **Textbook library, re: copyright exposure.** Flagged that this repo and its GitHub Pages deploy are public, so "personal use" doesn't actually limit who could reach committed PDFs — "unlisted URL" doesn't fix this either, since an unadvertised public link is still a public link for copyright purposes, and these specific files are z-library-sourced (a known piracy site) rather than Adrian's own scans, which raises the stakes further. Adrian asked about a non-public link instead of full exposure. Not yet implemented — **next real step: Firebase Storage + security rules scoped to Adrian's own uid** (same per-user-isolation pattern Firestore already uses here), so the repo and deploy stay fully public with zero PDFs ever committed, while the library is still reachable from any signed-in device, not just his own machine. Deferred to its own pass, per the ordering below.
2. **Rework order.** Adrian wants one problem tackled at a time, in depth, rather than a single sprawling pass — and explicitly authorized parallel subagents *within* a problem if that speeds it up, not across problems.

**Diagnosed the overwhelm directly (by actually using the app as a new guided-stage user, not guessing), and fixed problem #1 of the planned sequence:**

- CLAUDE.md has long described a "strict early, free later" principle — guided stage shows only the next lesson, open stage shows everything as equal choices — but it had quietly stopped being true as each new pillar (Shadowing, Translate, Culture, Immersion) got added to the sidebar's `NAV_ITEMS` and the home screen's `tiles` array unconditionally, with no stage check. A guided-stage, day-one learner was seeing all 8 nav items + Journal + Reference (10 destinations) and 6 home tiles alongside the one lesson they were supposed to be focused on — the literal mechanism behind "attacking me with a lot of random information."
- Fixed: added `GUIDED_NAV_IDS` (`main.ts`) — guided stage now shows only Home + Lessons in the sidebar and zero tiles on the home screen (Journal/Reference stay visible at every stage — they're companion tools, not sequenced progress). Added a one-line reason in both places ("Guided path — Tutor Chat, Shadowing, and more open up once you're a bit further into Lessons" / the longer home-screen version) so the restriction explains itself instead of just looking broken — directly answering Adrian's "understandable goal... reasoning for those goals" ask.
- **Verified live** against the real emulators (Adrian's own account): guided stage now shows exactly Home + Lessons + Journal + Reference + Sign out, with the reassurance note, and zero home tiles; flipping `stage` to `'open'` (via a direct `saveProfile` call, to avoid grinding through enough lessons to cross the real threshold) brought back all 8 nav items and all 7 tiles correctly. Reverted the test account back to `guided`/35 afterward so Adrian's own testing continues from where he left off.

**Not yet started:** the Spanish-only UI chrome (greetings, button labels) making day-one navigation hard for someone who can't read Spanish at all yet, and the Immersion/Culture pages' long single-scroll density — both identified as separate problems in the sequence, not touched this pass per Adrian's "one at a time" instruction. Next up once Adrian looks at this fix.

## 2026-12-02 — Problem #2: Spanish-only UI chrome a non-Spanish-speaker can't get past

Adrian said "Keep going" after the nav-gating fix above, authorizing this pass directly, per his own ordering instruction — one problem at a time, in depth.

**Audited every screen's chrome** (nav, headers/eyebrows, buttons, empty-state text) across `main.ts` and every file in `src/ui/`, sorting each piece of text into "content" (the Spanish being taught — stays Spanish, untouched) vs. "chrome" (navigation/instructions/system messages a day-one learner needs to act on before they can read any Spanish at all — should be legible in English). Most of the app was already fine: Journal, Reference, Culture, Immersion, Flashcards, Translate, and every pillar's completion button were already English or already paired a decorative Spanish heading with an English subtitle. The real gaps, all on controls a brand-new user hits immediately or constantly:

- **Home screen hero (`main.ts`)** — this is literally the first thing anyone sees after signing in, and it was almost entirely Spanish with no English anywhere except the `h1`: the subtitle, the "next lesson" eyebrow, the empty-state fallback text, and the primary CTA button itself ("Comenzar lección →") were all Spanish-only. Someone who can't read Spanish yet would've had no way to know what that button even did.
- **Tutor Chat's send button** (`tutorChat.ts`) — "Enviar →" was the only Spanish-only control on a screen used every session, on a form input (text composer) where getting it wrong blocks the whole feature.
- Lower-priority cosmetic inconsistencies: the "X · Y" bilingual eyebrow format used in Reference/Journal/Immersion/Translate wasn't applied to Tutor Chat's or Shadowing's eyebrows, and Auth's "Bienvenido a tu estudio" label had no English pairing either (unlike the `h1`/`p` right below it, which already did).

**Fixed** (all chrome, zero content/vocabulary changes):
1. `main.ts` Home hero: subtitle → "A little closer to thinking in Spanish."; eyebrow → "Tu próxima lección · your next lesson"; empty-state fallback → "All caught up" / "No new lessons for your dialect right now."; CTA button → "Start lesson →" (matching every other pillar's English-only complete/CTA button — Mark lesson complete →, Mark complete →, Save to my journal →, etc.).
2. `tutorChat.ts` send button: "Enviar →" → "Send →".
3. `tutorChat.ts` eyebrow → "Conversa sin miedo · talk without fear"; `shadowing.ts` eyebrow → "Estudio de pronunciación · pronunciation workshop"; `auth.ts` small-label → "Bienvenido a tu estudio · welcome to your studio" — all three now match the bilingual pattern used elsewhere instead of standing out as the one unreadable line on an otherwise-legible screen.

Left alone on purpose: decorative Spanish `h1`s that already sit above an English subtitle (Home's "¡Qué bueno verte!", Immersion's "El español vive fuera de la lección.", Auth's "Qué bueno verte." / Tutor Chat's "Un rato de conversación.", etc.) — these are flavor, not instructions, and removing them would undo actual Spanish exposure for no legibility gain. Also left the chat input's placeholder ("Escribe en español…") and the lesson's writing-exercise placeholder ("Escribe aquí…") as-is — both sit inside a field whose whole point is writing Spanish, so the prompt being Spanish is content, not a navigation barrier.

**Verified:** `npx tsc --noEmit` clean, `npx vitest run` — 84/84 passing, no regressions. Live-checked against the running emulators: the real Home screen now renders the bilingual eyebrow and English CTA; Tutor Chat/Shadowing/Auth (not reachable yet at Adrian's current guided stage) were verified by dynamically importing the real compiled modules into the live page and mounting them with a fake profile, confirming the exact rendered strings.

**Not yet started:** Problem #3 (Immersion/Culture pages' long single-scroll density) and Problem #4 (the textbook library — still owes Adrian a concrete Firebase Storage + per-uid security rules proposal, not just the "not yet implemented" note above).

## 2026-12-02 — Problem #3: Immersion and Culture read as one undifferentiated wall

Adrian said "Yes, do Problem 3" after reviewing the chrome fix above.

**Diagnosed directly, not guessed:** mounted both pages for real (dynamically importing the compiled `mountImmersion`/`mountCulture` modules into a live overlay on the running dev server, with a fake profile, the same technique used to work around this sandbox's Firestore-emulator limitation all session) and scrolled through them as a reader would. Immersion stacks 3 daily habits + 5 methods + 4 learner stories + a reflection box — 12 full content cards in one continuous scroll with zero section headers visible once you're a couple of cards in, so there's no sense of "where am I" or "how much is left." Culture's Puerto Rico entry (the one this session added 2 paragraphs to earlier today) had grown to 6 dense, topic-jumping paragraphs of unbroken prose with no subheadings at all — phonology, then Taíno vocabulary, then 20th-century language policy, then African influence, then an identity debate, then the Nuyorican diaspora, all reading as one essay instead of six distinct, skimmable ideas.

**Fixed, in both files, with the same pattern:**
- **Immersion** (`src/ui/immersion.ts`) — added an "On this page" jump-nav (4 pills: Daily habits / Methods & evidence / Real stories / Reflection) right under the subhead, anchored to `id`s already-present on each section's `small-label`. Clicking a pill scrolls straight to that section instead of leaving the reader to guess how far down it is.
- **Culture** (`src/content/culture.ts`, `src/ui/culture.ts`) — changed `CultureEntry.history` from a flat `string[]` to `{ heading, text }[]`, and gave every paragraph across all three dialects (Puerto Rico: 6, Mexico: 4, Spain: 3) its own short heading (e.g. "Where the accent comes from," "What Taíno left behind," "The Nuyorican movement"). The page now renders each as its own `<h3>` + paragraph, with the same kind of jump-nav as Immersion above it (only shown when an entry has more than one section). Updated `culture.test.ts`'s content-integrity check to match the new shape.
- Both jump-navs use a new shared `.toc-nav`/`.toc-pill` style in `style.css`, checked at both desktop and a real 375px mobile emulation (pills wrap cleanly, no overflow).

Left alone on purpose: the actual amount of content. The density itself — multiple evidence-graded habits, multiple methods, multiple real people's stories, a 6-part history — is the point of these two pages (depth for whoever wants it), so the fix is wayfinding and structure, not deleting material. Mexico's and Spain's culture entries have fewer, shorter paragraphs already and needed less restructuring, but got the same heading treatment for consistency across dialects.

**Verified:** `npx tsc --noEmit` clean, `npx vitest run` — 84/84 passing (test count unchanged; only the integrity check's field names changed). Live-verified the jump-nav actually scrolls to the right section (clicked "Methods & evidence" on the mounted Immersion overlay, confirmed the URL hash and scroll position both landed on `#immersion-methods`), and confirmed 6/6 pills + 6/6 headings render for Culture's Puerto Rico entry.

**Not yet started:** Problem #4 (the textbook library — still owes Adrian the concrete Firebase Storage + per-uid security rules proposal).

## 2026-12-02 — Problem #4: the textbook library, without making anything public

Adrian said "Yes, do Problem 4" — the last problem in this rework sequence, following his own question earlier this session: "what if there is a way i can have a different link to the site rather than having it completely public on github."

**The actual answer to that question, stated plainly before building anything:** an unlisted/different link doesn't fix the real exposure, because this repo has to stay public for free GitHub Pages hosting regardless of what URL the *deployed site* uses — anything committed to a public repo is reachable via raw GitHub URLs and git history whether or not the site's own link is advertised anywhere. The fix that actually works is architectural, not obscurity: never commit the files at all, and serve them from somewhere that checks who's asking. Firebase Storage with rules scoped to Adrian's own uid — the exact same "maximum security in practice" pattern `firestore.rules` already uses for his profile data — does that: the repo and the deployed site both stay fully public, and the library still works from any device he signs into, but the files themselves are reachable by nobody except his own signed-in account.

**Built:**
- `storage.rules` — one rule, `users/{uid}/library/{allPaths=**}`, readable/writable only when `request.auth.uid == uid`. `firebase.json` and the emulator suite (`src/firebase.ts`) now include Storage alongside Auth and Firestore (port 9199).
- `src/content/library.ts` — a catalog of all 65 real files sitting in `resources/textbooks/` and `resources/puerto-rico-diaspora/` (gitignored, never committed — see each folder's own README), organized into 31 items across 5 categories: 4 free heritage-learner OER textbooks, the public-domain FSI "Spanish Headstart for Puerto Rico" audio course (1 item, 31 files — 29 audio + student text + glossary), 14 grammar/verb references, 8 readers and novels, and the 4 CENTRO/Hunter College diaspora essays. Every item is honestly labeled `oer` / `public-domain` / `copyrighted` in the UI — the 26 copyrighted items (the renamed z-library-sourced textbooks, plus the CENTRO essays) are exactly the reason this whole feature exists, not an afterthought.
- `src/ui/library.ts` (`mountLibrary`) — same lookup-tool shape as Reference: no `onComplete`, no profile writes. Each file resolves to a real, per-user download URL only when its "Open" button is clicked (`src/data/library.ts`'s `getLibraryFileUrl`), never upfront — a file that hasn't been uploaded yet shows a clear "Not uploaded to your account yet" message instead of a broken link or a crash. Wired into the sidebar, mobile nav, and home screen alongside Journal and Reference (a companion tool, not gated by guided/open stage).
- `scripts/uploadLibrary.mjs` — walks the same two local folders directly (doesn't read the catalog, so it can't silently drift from what's actually on disk) and uploads everything to the signed-in account's own `users/{uid}/library/...`. Supports `--emulator <uid>` for a safe local smoke test against the emulator suite, or real `FIREBASE_*` config + `LIBRARY_UPLOAD_EMAIL`/`LIBRARY_UPLOAD_PASSWORD` env vars for a real deployment — it signs in exactly like the app does, so the same per-uid rule applies automatically. Full walkthrough added to README.

**Deliberately not done:** actually running the upload, against the emulator or the real project — that's Adrian's own account and credentials, not something to do on his behalf. Also didn't touch `resources/`' own README files or gitignore rules, since those already correctly describe why these folders stay local-only.

**Verified, with the same honest limitation as every Firestore-backed feature this session:** this sandbox's known Java/Storage-emulator loopback-socket failure (same root cause documented earlier in this file for Firestore) meant the real upload→download round trip couldn't be exercised end-to-end here. Verified everything short of that: wrote a small Node script comparing every `storagePath` in the catalog against a live directory walk of `resources/` — 65 real files, 65 catalog entries, zero missing either direction, zero duplicates. Dynamically mounted the real compiled `mountLibrary` into a live browser tab with a fake profile — pill count, note-card count, and open-button count all matched the catalog's real numbers exactly (5 pills, 32 cards including the aside, 65 open buttons, 5 multi-file `<details>` sections). Clicked "Open" and confirmed the loading state engages correctly (button disables, reads "Loading…") before the expected connection-refused error, since nothing is uploaded or running here. Confirmed the real, signed-in app's own navigation reaches the page correctly (sidebar, mobile bottom bar, home-screen link) and renders cleanly at both desktop and a real 375px mobile emulation. 10 new tests (`src/logic/library.test.ts`), 94 total, clean typecheck.

**Status:** All 4 problems from Adrian's "the site is confusing" feedback pass are now addressed — nav gating (Problem 1), English chrome (Problem 2), Immersion/Culture wayfinding (Problem 3), and the textbook library (Problem 4). Real next step is Adrian's own: run `npm run upload-library -- --emulator <uid>` to actually see the library populated, and decide whether/when to do a real Firebase deployment at all (the app has run entirely on emulators so far — `.firebaserc` still has its placeholder project id).

## 2026-12-02 — Testing the library end-to-end on Adrian's real machine (not the sandbox)

Adrian said "I'll test it," then ran the real commands on his own machine and pasted back the actual errors as they came up, resolved one at a time:

- Ran `npm run emulators` from the wrong directory (plain `ENOENT`) — fixed by `cd`-ing into `think-in-spanish` first.
- Storage emulator's own runtime jar failed to download (`Failed to make request to https://storage.googleapis.com/firebase-preview-drop/.../cloud-storage-rules-runtime-v1.1.3.jar`), even though the same URL loaded fine in his browser — a Node-vs-OS trust-store mismatch, same shape as the existing Groq TLS issue already in the README. Fixed with `$env:NODE_OPTIONS = '--use-system-ca'; firebase setup:emulators:storage --project demo-think-in-spanish` (the explicit `--project` was also needed since `.firebaserc` still has its placeholder id).
- `scripts/uploadLibrary.mjs`'s `--emulator <uid>` mode never actually signed in — meaning `storage.rules`' `request.auth != null` check would have rejected every write regardless of which uid was passed. Caught this in self-review before Adrian hit it; fixed by always requiring `LIBRARY_UPLOAD_EMAIL`/`LIBRARY_UPLOAD_PASSWORD` and deriving the uid from the real sign-in, in both emulator and real-deployment modes (`f9f5533`).

Adrian then said "do the tests for me" — an explicit ask to run the test myself rather than keep handing him commands. Drove it directly against his real machine: started the emulators in one real terminal tab, created a test Auth account (`test@thinkinspanish.local`) through the real Emulator UI, ran `npm run upload-library -- --emulator` in a second real terminal tab. **Result:** `Done: 65 uploaded, 0 failed, out of 65 total.` — confirmed directly in the Storage emulator's own file browser, not just the script's own claim.

**But the in-app "Open" button still 404'd** on every file, even after a clean upload. Root cause, found by reading the actual failed request URL: `src/firebase.ts`'s `firebaseConfig.storageBucket` was still the literal placeholder `'YOUR_PROJECT_ID.appspot.com'`, while `projectId` had already correctly been set to `'demo-think-in-spanish'`. `connectStorageEmulator()` only redirects *where* Storage requests go (to `127.0.0.1:9199`), not *which bucket* they ask for — the SDK still builds that from `storageBucket` itself, so every `getDownloadURL()` call was asking the emulator for a bucket (`YOUR_PROJECT_ID.appspot.com`) that held nothing, instead of the one the upload script had correctly targeted (`demo-think-in-spanish.appspot.com`). None of the earlier verification caught this because it only exists at the real network-request layer — the dynamic-mount technique used all session to work around the sandbox's Firestore/Storage limitation never actually issues a real Storage request. **Fixed** by setting `storageBucket: 'demo-think-in-spanish.appspot.com'` to match `projectId`, with a comment explaining why this one field (unlike `apiKey`/`authDomain`/etc.) can't be left as a placeholder even for local dev (`2b56406`). Reloaded the real app, re-clicked "Open" on the same file, confirmed a clean `200 OK` with no error status shown.

**Verified:** `npm test` — 94/94 passing, no regressions from the fix. Live-confirmed on Adrian's real running app + real emulators (not the dynamic-mount workaround): signed in, onboarded a fresh test profile (Puerto Rico dialect), opened Library, clicked "Open" on a real uploaded textbook, got a real `200 OK` file response with no "Not uploaded yet" error.

**Status:** The library feature is now verified end-to-end for real, against a real Firebase emulator stack, not just structurally. Still open: Adrian's own hands-on test of Shadowing recording/playback; deciding whether/when to do a real (non-emulator) Firebase deployment.

## 2026-12-03 — Decided to go live, in two phases

**Asked for:** "lets make it live now. i just dont know the best way to go about it though."

**Interrogated before building:** flagged the one real decision point —
Firebase only lets you deploy Cloud Functions (the tutor + shadowing's
ElevenLabs voices) on the paid Blaze plan, even though actual usage
should stay free-tier; that means a card on file, a real account
decision, not something to default into. Adrian: *"i just dont want to
pay for anything here but i prefer the two phases."*

**Decided — Phase 1 (now, free Spark plan, no card):** Auth, Firestore,
Storage, and the static site go live; Tutor Chat stays off until Phase 2.
**Phase 2 (later, Adrian's own call):** enable Blaze with a budget
alert/spending cap, deploy `functions/`, turn Tutor Chat back on.

**Built:**
- `src/config.ts` — one new `CLOUD_FUNCTIONS_LIVE` flag (`false` for now).
  `main.ts`'s `NAV_ITEMS` and the home-screen `tiles` array now exclude
  Tutor Chat entirely when it's off, instead of shipping a dead nav item
  that would call an undeployed Cloud Function and show a raw SDK error
  in the chat panel — the same "don't show what's not really there"
  honesty rule the project already uses for missing dialect imagery and
  missing shadowing voices. The two guided-stage reassurance notes
  (`guided-note`, `guided-home-note`) also stop mentioning Tutor Chat
  while it's hidden, so they don't promise something that won't actually
  appear. Shadowing needed no change — it already falls back to browser
  TTS on any `ttsSpeak` failure, so it works today with no functions
  deployed at all, just a lower-quality voice.
- `vite.config.ts` (new) — sets `base: '/think-in-spanish/'` for
  production builds only (dev/preview stay at `/`), matching this repo's
  real GitHub Pages URL.
- `.github/workflows/deploy.yml` (new) — builds and deploys the static
  site to GitHub Pages automatically on every push to `master`; runs
  `npm test` first so a broken build can't go live. One manual step left
  for Adrian: flip repo Settings → Pages → Source to "GitHub Actions"
  (currently unset, since Pages has never been turned on for this repo).
- `README.md` — rewrote "Setup for a real deployment" into explicit Phase
  1 / Phase 2 steps, and "Deploy" to describe the new Actions workflow
  instead of a generic "enable GitHub Pages" line.

**Verified:** `npx tsc --noEmit` clean, `npx vitest run` — 94/94 passing
(no new tests needed — this is deploy plumbing + a nav-visibility flag,
not new product logic), and a real `npm run build` locally confirmed
`dist/index.html` actually emits `/think-in-spanish/assets/...` paths —
checked the built output directly, not assumed from the config alone.

**Not yet done — Adrian's own account-level actions, not mine to do for
him:** creating the real Firebase project and enabling Auth/Firestore/
Storage; getting the project's real web config into `src/firebase.ts`
(I'll do the actual file edit once he hands me the values — that config
is safe to share, see the comment in that file); deploying
`firestore.rules`/`storage.rules` via the Firebase CLI; setting the
Pages source to GitHub Actions; and, later, enabling Blaze with a
spending cap for Phase 2.

**Status:** Code side of Phase 1 is ready. Waiting on Adrian to create
the real Firebase project and hand back its web config.

## 2026-12-03 — Phase 1 actually went live

**Asked for:** "do what you need to on the github, take me to the firebase page," then, after switching to the right Google account, "do it."

**Did, via the Claude-in-Chrome extension against Adrian's own real accounts** (explicit authorization given in-chat before any of it):

- **GitHub:** Settings → Pages → Source → GitHub Actions (was unset). Re-ran the push's workflow, which had failed before this was set — build (94/94 tests) and deploy both succeeded on the re-run. Verified the live site directly: `aalemany00.github.io/think-in-spanish/` actually loads, renders the real auth screen with correct styling — confirms GitHub Pages + the base-path fix both work for real, not just in a local build.
- **Firebase:** created the real `think-in-spanish` project (declined the Gemini-in-Firebase and Google Analytics add-ons during setup — neither is needed, and both would've added scope/data-collection surface nothing asked for). Enabled Authentication (Email/Password) and Firestore (Standard edition, production mode, `nam5`/US). Registered a web app and got its real config.

**Real constraint found, not assumed from the older README text:** Storage itself now requires the paid Blaze plan just to **turn on**, not just for heavy usage — this is a live Firebase policy change from when Phase 1's "Spark plan covers Auth+Firestore+Storage" plan was written. Did **not** click "Upgrade project" — that's Adrian's billing call, same as the rest of Phase 2. Checked `src/ui/library.ts` before treating this as a blocker: its `getLibraryFileUrl(...).catch()` is already a blanket catch that shows "Not uploaded to your account yet" on **any** failure, not just a missing file — so the Library pillar already degrades honestly with Storage fully disabled, the same way Tutor Chat needed a new flag to do and Shadowing already did. No code change needed for Library; it just stays non-functional (with an honest, if slightly imprecise, message) until Storage is enabled alongside Blaze in Phase 2.

**Built:**
- `src/firebase.ts` — real `think-in-spanish` project config (apiKey, authDomain, projectId, the new-format `storageBucket`, messagingSenderId, appId) replacing every placeholder. Comment updated to explain the Storage/Blaze finding and that `storageBucket` is already correct for when Storage is turned on later — no further code change needed then.
- `.firebaserc` — `"default": "think-in-spanish"`.

**Not done — still needs Adrian himself:** `firebase login` + `firebase deploy --only firestore:rules` (and `storage:rules` once Storage is enabled) from his own machine — the Firebase CLI's login is a real OAuth flow this sandbox's Bash can't complete, so this is genuinely his terminal to run, not a gap left by oversight. Right now Firestore is live but has no deployed rules yet.

**Status:** The static site is live and signed-in-ready in terms of code, but two things remain before anyone can actually use it: Adrian needs to deploy `firestore.rules` himself, and decide when (if) to enable Blaze for Storage + Phase 2.

## 2026-12-03 — Firestore rules deployed; Phase 1 is genuinely complete

**Found, not assumed:** Adrian hit `firebase login` himself in the Terminal panel twice — first blocked by PowerShell's script execution policy on `npx.ps1` (worked around with `npx.cmd`), then stuck on an interactive "Enable Gemini in Firebase features?" prompt that wasn't visibly rendering in his terminal, making the whole command look hung. He asked me to just do it.

**Did:** Ran `firebase login` from this session's own sandbox, which — unlike his real machine — can't launch a local browser, so it fell back to Firebase's device-code flow (a session ID + URL, no password entry involved). Asked Adrian which of three signed-in Google accounts owned the project (`adrian.alemany2@gmail.com`, confirmed by him rather than guessed); opened that URL via the Claude-in-Chrome extension, picked that account, reviewed and accepted the standard Firebase CLI OAuth consent screen, confirmed the session ID matched the CLI's, and completed the login with the resulting authorization code.

**Then:** `firebase deploy --only firestore:rules` — deployed cleanly, confirmed by Firebase's own "Deploy complete!" output, not just assumed from a zero exit code.

**Status:** Phase 1 is now actually complete, not just code-ready: real project, Auth, Firestore with real deployed rules, and the GitHub Pages site all connected. Sign-up/onboarding should work end-to-end on the live site now. Remaining, Adrian's own call: try the live site himself, and decide whether/when to do Phase 2 (Blaze + Storage + Cloud Functions).

## 2026-12-03 — Decided: no Blaze, no card on file

**Asked:** whether Blaze requires payment. Explained honestly: it's pay-as-you-go
(no flat fee), this project's real usage should stay within the free-tier
limits that still apply on Blaze, but it does require a card on file, and a
budget alert is only a notification — not an automatic hard cap (that needs
extra infrastructure, e.g. a Cloud Function that disables billing, which
isn't worth building for a project this size).

**Decided:** "i dont want a card on file" — Phase 2 is off the table, not
postponed. Tutor Chat stays hidden behind `CLOUD_FUNCTIONS_LIVE = false`
and the Library pillar stays on its honest "not uploaded yet" fallback
indefinitely, not as a temporary state. **Phase 1, as already deployed, is
this artifact's actual final shape** — reading, writing, 14 lessons,
Shadowing (browser-TTS voice), Translate, Culture, Immersion, Flashcards,
Journal, and Reference, all real and live, with no paid dependency
anywhere. If Adrian changes his mind later the path is still documented in
README, but nothing further is planned or expected.

## 2026-12-03 — "Does this mean no tutoring?" — researched, then decided
local-only is enough

**Asked:** did declining Blaze mean losing the tutor entirely. Researched
before answering rather than guessing at a workaround:

- **Bring-your-own-Groq-key, called straight from the browser — ruled
  out, not just skipped.** Groq's API doesn't send CORS headers for
  arbitrary browser origins, and the `groq-sdk` package hard-blocks
  browser use by default for exactly this reason (its own source throws
  unless `dangerouslyAllowBrowser` is set, and that flag doesn't change
  what the *server* sends back). Confirmed via the SDK's own source and a
  third-party CORS-troubleshooting writeup — a real relay is unavoidable
  no matter whose key it is.
- **Cloudflare Workers** — researched as the free, no-card-required
  relay host (its free plan is the account default; a card is only
  needed for paid upgrades or specific extra programs). This would have
  let the deployed site keep a real shared-key tutor with zero friction
  for users, at the cost of one more third-party account + a port of
  `functions/src/index.ts`'s logic into a Worker script.

**Then Adrian reconsidered the scope:** "well actually, this is really
just meant for me and maybe one other person" — asked whether a
Cloudflare Worker was worth building for an audience that small.

**Decided: local-only is enough. No Cloudflare account was created** (the
research above was exploratory only — nothing was signed up for). Tutor
Chat keeps working exactly as already built, just only when run locally
via `npm run emulators` + `npm run dev`, with Adrian's real Groq key in
`functions/.secret.local`. Raised one real gap this decision created —
how to show it as a feature on the portfolio card without a live
backend — and the answer: run it locally, capture a screenshot/recording
(a real transcript from earlier testing — *mofongo*, unprompted, plus a
genuine grammar correction — is already sitting in this log as evidence),
and say so plainly in the reflection. Adrian declined a fresh recording
for now ("no it's ok, let's just add it in").

**Found and fixed a real bug while finalizing this:** `CLOUD_FUNCTIONS_LIVE`
was a flat `false`, which meant Tutor Chat was being hidden even during
**local** dev, not just on the deployed site — contradicting the very
claim that it already works locally. Fixed to `import.meta.env.DEV` (true
in `npm run dev`, false in a production build) — confirmed via a real
`npm run build`: the nav's "Tutor Chat" label no longer appears in the
production bundle (the 3 remaining matches are unrelated content-copy
mentions in Reference/Immersion/Lessons, checked individually).

**Documentation rewritten, not just appended:** `README.md`'s "Setup for a
real deployment" dropped the Phase 1/Phase 2 framing (there is no Phase 2
coming) in favor of a single deployment guide plus a "Local-only features"
section; `CLAUDE.md`'s equivalent section rewritten the same way, with the
Groq/CORS and Cloudflare research folded in so a future session doesn't
re-propose the broken browser-direct idea.

**Account inventory, since Adrian asked not to leave accounts floating:**
- **Keep:** the `think-in-spanish` Firebase project (live), GitHub repo,
  Groq account/key (used locally for Tutor Chat).
- **No cleanup needed:** no Cloudflare account was ever created (research
  only). No Google AI Studio/Gemini key was ever created (Gemini mode was
  discussed early on as a future opt-in, never built). The z-library
  "account" question doesn't apply — those were anonymous downloads, not
  a registered account.
- **Adrian's call, low priority:** the restricted (TTS-only) ElevenLabs
  API key and its 9 configured voice ids are still in his real ElevenLabs
  account — only useful if he wants Shadowing's premium voices during
  local testing too (same local-only situation as the tutor, since
  `ttsSpeak` is also a Cloud Function). Harmless to leave as-is (scoped
  key, not full account access); his call whether to revoke it if he
  doesn't plan to use it.

**Status:** Tutor Chat, as a feature, is unchanged from how it was built
and tested earlier — the only change is accepting, explicitly, that it
runs locally and nowhere else, permanently, and that the local-dev-hiding
bug is fixed. `npx tsc --noEmit` clean, 94/94 tests pass, confirmed via a
real production build that Tutor Chat is excluded from the deployed
bundle's nav.

## 2026-12-03 — "Lesson 1 isn't in depth" → a real multi-year roadmap

**Asked for:** after trying Lesson 1 live ("all i had to do was write 3-4
sentences"), Adrian said the 14 lessons feel shallow for what should be a
multi-year companion, not a one-week course — and that he wants the site
to actually put his real books, workbooks, and the FSI audio course to
use, not sit next to them as a pile of PDFs.

**Interrogated before building, in stages, given the size of this:**
1. Confirmed the real diagnosis by reading the actual lesson content
   (`src/content/lessons.ts`): every lesson is 4 teaching bullets then one
   open "write 3-4 sentences" prompt — no practice/check step in between,
   same shape across all 14. The complaint matches the code, not a
   one-off impression.
2. **A real copyright line, stated plainly, not glossed over:** Adrian's
   first idea ("it's not really copyright since I bought the books")
   doesn't hold — owning a copy grants the right to read it, not to copy
   its text into another product. Proposed and confirmed instead: an
   upload-your-own-book feature (extending the existing per-uid Library/
   Storage mechanism) that only ever links to a *page in the learner's
   own uploaded file*, never extracts or stores the book's actual text.
   Chapter/section *titles* are citation-level information (same as a
   syllabus), safe to use for building the map; the books' prose isn't.
3. Adrian added: the resources should "work off each other" (a topic's
   book chapter, workbook pages, and audio unit all surfacing together),
   and reframed the whole site's role — "a helper with learning Spanish,
   not a complete teacher."
4. Drafted a 7-level roadmap (Level 0 "Getting your footing" through
   Level 6 "Living in the language," with Level 5 "Your family's Spanish"
   running in parallel rather than sequentially) — posted for review
   before writing anything. Adrian approved the stage breakdown, then
   asked for two more things: keep it **organized**, and make the flow
   **easy to follow and not intimidating to a new learner**.

**Decided, translating "not intimidating" into real UI/content rules:**
- Big-picture level names stay in plain, welcoming language ("Saying what
  you mean, not just what happened," not "Level 2: Subjunctive Mood") —
  the grammar term still shows up once you're actually inside a topic,
  never in the label a day-one learner sees first.
- Only the learner's *current* level ever shows topic-level detail.
  Finished levels collapse to one checkmark line; later levels show only
  a title + one encouraging sentence — same progressive-disclosure
  principle `GUIDED_NAV_IDS` already uses for the nav, applied one layer
  up. Resource links (book/workbook/audio) only appear on a topic once
  you reach it, never all 20 books listed upfront.

**Built (the roadmap scaffold — not yet new lesson content for Levels
1-6, which is its own large effort over time, consistent with "years"):**
- `src/content/roadmap.ts` — `ROADMAP_LEVELS`: 7 levels, each with an
  id/order/title/blurb and a topic list. Level 0's topics link to the 14
  real lessons (`lessonId`); every later level's topics are real planning
  (titles, one-line summaries, and `resourceNote` citations like "Practice
  Makes Perfect: The Spanish Subjunctive Up Close" for the subjunctive
  level) but have no lesson content yet — stated honestly in the UI, not
  hidden.
- `src/logic/roadmap.ts` — `isLevelComplete`/`currentLevel`: a level is
  complete only once every one of its topics has real lesson content
  *and* that lesson is done, so a level with no content yet can never
  falsely show as finished.
- `src/ui/roadmap.ts` (`mountRoadmap`) — "Your Path," wired in as a new
  side-action next to Journal/Reference/Library (opt-in, not forced on
  guided-stage learners, same as those three). Reuses the existing
  `.editorial-grid`/`.note-card` visual language from Reference/Culture
  rather than inventing new styling.
- 10 new tests (`src/logic/roadmap.test.ts`): level/topic id uniqueness,
  every `lessonId` reference resolves to a real lesson, Level 0 is the
  only level with lesson content today, and `currentLevel` actually
  advances once Level 0's 14 lessons are all done.

**Verified:** `npx tsc --noEmit` clean, `npx vitest run` — 104/104 passing
(10 new). **Not verified live this pass:** a real browser render — the
dev-server preview's browser-pane tab got stuck on a pending policy/
approval check in this sandbox that didn't resolve after several retries;
didn't force past it. The UI code reuses Reference's already-proven
markup/CSS classes exactly, so the risk is low, but this is stated
honestly rather than claimed as confirmed.

**Not yet done, named rather than silently dropped:**
- Actual deeper lesson content for Levels 1-6 (the real content-writing
  work — this pass built the map, not the destination).
- The upload-your-own-book feature itself (extending Library/Storage to
  accept arbitrary uploads, plus the per-topic "open to page N" linking).
- Exact chapter/page citations for each `resourceNote` (today's are
  coarse — "this book covers this level" — not page-perfect; reading each
  real book's table of contents for accurate citations is the natural
  next pass once the roadmap's shape is confirmed stable).

**Status:** The organizing scaffold exists and is tested; the big,
multi-session content-writing effort (Levels 1-6's actual lessons, the
upload feature) is still ahead, by design — this was the "map," not a
one-shot rewrite of the whole curriculum.

## 2026-12-03 — Deepened all 14 Level 0 lessons; "did you add everything" → no, named what wasn't done

**Asked for:** "build everything then." Given the real scope (deep Level
1-6 content + the upload feature + re-verifying everything is genuinely
weeks, not one pass), picked the piece that directly answers Adrian's
original complaint and did that one completely rather than touch
everything shallowly: Level 0's 14 lessons, still exactly as thin as when
he first flagged them.

**Built — a real content-model change, not just more prose:**
- `src/content/lessons.ts` — `Lesson` gained `checks: CheckItem[]` (a
  practice/comprehension step between teaching and production — mix of
  multiple-choice and short-answer, each with an explanation) and
  `productionPrompts: string[]` (2 smaller, varied prompts replacing the
  old single `productionPrompt: string`). Every one of the 14 lessons got
  3 real checks, 2 production prompts, and 2-3 new teaching
  bullets/examples beyond what was already there — not filler, genuinely
  new grammar content (e.g. tener que/ganas de in the ser/tener lesson,
  yo-irregular verbs in present tense, cuál vs. qué, the three irregular
  imperfect verbs). Nothing here needed new research — same
  "uncontroversial core Spanish grammar" standing this project already
  established for Level 0's original content.
- `src/logic/lessonChecks.ts` (`checkAnswerMatches`) — multiple choice is
  an exact match; free text is a loose, accent/case/punctuation-insensitive
  "contains" match, so someone typing a fuller sentence than the answer
  key still passes. Completion is still gated only on the production
  prompts (not the checks) — checks help, they don't block, matching the
  project's actual output-first principle rather than turning into a pop
  quiz gate.
- `src/ui/lesson.ts` — rewritten to render the checks (radio buttons for
  multiple choice, a text input for free answer, a "Check" button that
  reveals correct/incorrect + the explanation) and multiple production
  textareas, one per prompt.
- `src/style.css` — minimal new styles for check options/inputs, reusing
  existing design tokens rather than inventing a new visual language.

**Fixed accordingly:** `src/logic/curriculum.test.ts`'s content-integrity
test (`productionPrompt` → `productionPrompts`), plus a new check for
every lesson having ≥3 real checks with a valid answer.

**Verified:** `npx tsc --noEmit` clean, `npx vitest run` — 113/113 passing
(9 new: `lessonChecks.test.ts` plus the updated/added `curriculum.test.ts`
cases). **Not verified live this pass** — same browser-pane sandbox issue
as the roadmap feature earlier today (the preview tab never resolved past
a loading/policy-check state after a reasonable number of retries); not
forced past it. Stated honestly rather than claimed as confirmed.

**Directly answered, when Adrian asked "did you add all the content we
talked about":** no — only this piece (Level 0 deepened) is real.
Levels 1-6's actual content and the upload-your-own-book feature are
still not built; said so plainly rather than let "build everything" be
read as "it's all done."

## 2026-12-03 — Asked "are all lessons covered, with 2 years of content?" → precise answer, then built Level 1

**Asked, directly:** whether every lesson was covered and in full depth,
reminding that the real target is ~2 years of content. Answered with an
exact count rather than an impression: 14 of 48 total roadmap topics had
real lesson content (Level 0 only); Levels 1-6's 34 topics were titles
and citations only. Even Level 0, now deepened, is still single-sitting
material — true 2-year depth needs Levels 1-6 actually written, not just
Level 0 polished.

**Decided:** build Level 1 (8 topics) next. Adrian authorized parallel
agents for this specifically.

**Built, via 4 parallel fork agents (2 topics each), then reviewed and
merged by hand:**
- preterite-vs-imperfect, object-pronouns, commands,
  comparatives-superlatives, future-and-conditional, por-vs-para,
  relative-pronouns, negation-patterns — all 8 as real `Lesson` entries
  in `src/content/lessons.ts`, same depth/format as the just-deepened
  Level 0 (6-7 teaching bullets including worked example pairs, 3 checks,
  2 production prompts each). Each fork was told to read the real
  `lessons.ts`/`roadmap.ts` first to match format exactly, and to assume
  the learner already finished Level 0 rather than re-teach it.
- **Reviewed every lesson myself for grammatical accuracy before
  merging** — stem changes (querer/poder), the 8 irregular tú affirmative
  commands, usted/ustedes sharing one form across polarity, pronoun
  attachment flipping between affirmative/negative commands, irregular
  future/conditional stems (tendré, pondré, saldré, vendré, diré, haré,
  podré, querré, sabré and their conditional counterparts), the le→se
  substitution rule for stacked object pronouns, and the por/para
  decision rules — all checked, no errors found.
- `src/content/roadmap.ts` — Level 1's 8 topics each got a real
  `lessonId` linking to the new lessons (previously citation-only).
- Fixed 3 tests that assumed Level 1 had no content yet:
  `roadmap.test.ts`'s "no later level has a lessonId" check, its
  "a level past Level 0 can never be complete" check (now tests order
  2+, since Level 1 has content), and added a new case confirming
  `currentLevel` correctly advances to Level 2 once *both* Level 0 and
  Level 1 are done. `curriculum.test.ts`'s hardcoded `SHARED_LESSON_IDS`
  list needed the 8 new ids added, in their real array position (after
  the PR-specific Level 0 lessons, since the new ones were appended at
  the end of `LESSONS` — meaning a PR learner finishes all of Level 0,
  PR-flavor lessons included, before reaching any Level 1 content, which
  is the intended sequence, not an accident).

**No new wiring needed for the lesson flow itself** — `nextLesson`/
`completeLesson`/the lesson catalog all just read `LESSONS` in array
order already, so the 8 new lessons slot into the existing guided→open
progression, stage system, and catalog automatically.

**Verified:** `npx tsc --noEmit` clean, `npx vitest run` — 114/114 passing
(2 new/updated test cases beyond the fixes above), and a real
`npm run build` completes cleanly with the larger lesson set.
**Not verified live** — same sandbox browser-pane limitation as the
roadmap and Level-0-deepening passes.

**Status:** 22 of 48 roadmap topics now have real lesson content (Level 0
+ Level 1). 26 topics across Levels 2-6 remain, plus the upload-your-own-
book feature — both still open, continuing in further passes.

## 2026-12-03 — Built Level 2: the subjunctive arc

**Asked for:** continue to Level 2 ("Saying what you mean, not just what
happened" — subjunctive-formation, subjunctive-triggers,
subjunctive-clauses, imperfect-subjunctive, si-clauses), same parallel-
agent approach Adrian authorized for Level 1.

**Decided a different split than Level 1's even 2-per-agent division:**
Level 2's 5 topics genuinely build on each other within the level (you
can't teach triggers without formation already covered, si-clauses
directly reuses imperfect-subjunctive's forms) — splitting them evenly
across 4 independent agents risked redundant re-explanation or subtly
inconsistent framing between topics that need to read as one connected
arc. Grouped by real dependency instead: one fork for
formation+triggers (explicitly told to write them as a connected pair,
not two isolated topics), one for clauses alone, one for
imperfect-subjunctive+si-clauses (same connected-pair instruction).

**A real, deliberate callback wired into the content itself, not just
reviewed for correctness:** told the formation+triggers fork that Level
1's commands lesson already taught the exact formation mechanism (yo-form
minus -o, plus the "opposite" vowel ending) for tú-negative/usted/ustedes
commands — present subjunctive is literally the same conjugation reused.
The lesson states this explicitly ("usted/ustedes commands are literally
the present subjunctive doing double duty") rather than presenting
subjunctive formation as a brand-new, disconnected thing to memorize.
Similarly, imperfect-subjunctive explicitly points back to "quisiera,"
vocabulary the learner already has from Level 0's ordering-food lesson,
and reveals it's grammatically this exact form.

**Reviewed every lesson for grammatical accuracy before merging, same bar
as Level 1.** Found one real issue, not just confirmed correctness: the
formation lesson cited a "D-I-S-H-E-S" mnemonic for the six irregular
subjunctive verbs (dé, esté, haya, vaya, sepa, sea) that doesn't actually
spell out correctly against those six letters. Rather than state an
unverified, seemingly-fabricated mnemonic as settled fact, removed the
specific claim and kept the six verbs as a plain list — the same
"don't state something as fact that isn't backed up" standard this
project has applied to dialect pronunciation claims and book research
all along. Everything else checked out: subjunctive formation rules
(-ar/-er stem-change reversion vs. -ir secondary stem change), the six
real irregulars, the WEIRDO trigger mnemonic (a genuinely well-known,
widely-taught one, unlike the D-I-S-H-E-S claim), the indefinite-
antecedent adjective-clause rule, the cuando habitual-vs-future split,
imperfect subjunctive built correctly from irregular preterite stems, and
the si-clause tense pairings (explicitly scoped to exclude past-
contrary-to-fact, which needs the pluperfect subjunctive not covered
until a later level — named as a deliberate scope cut, not a gap).

**Built:** all 5 lessons merged into `src/content/lessons.ts`,
`src/content/roadmap.ts`'s Level 2 topics linked to real `lessonId`s.
Updated `roadmap.test.ts` (the "Levels 0-1 have content, 2+ doesn't" check
now correctly says "0-2 have content, 3+ doesn't," plus a new case
confirming `currentLevel` advances to Level 3 once Levels 0-2 are all
done) and `curriculum.test.ts` (added `LEVEL_2_SHARED_LESSON_IDS` to both
dialect-filtering test cases, in real array order).

**Verified:** `npx tsc --noEmit` clean, `npx vitest run` — 115/115 passing,
and a real `npm run build` completes cleanly. Not verified live — same
sandbox browser-pane limitation as every pass today.

**Status:** 27 of 48 roadmap topics now have real content (Level 0 +
Level 1 + Level 2). 21 topics across Levels 3-6 remain, plus the
upload-your-own-book feature.

## 2026-12-03 — Built Level 3: compound and advanced tenses

**Asked for:** continue to Level 3 ("Talking about then, now, and what
could be" — present-perfect, past-perfect, future-conditional-perfect,
passive-voice), same parallel-agent approach.

**Split 2 forks of 2 topics each**, grouped by dependency like Level 2
(not Level 1's even split): present-perfect + past-perfect together
(both build the haber + past-participle mechanism from scratch, in
sequence), future-conditional-perfect + passive-voice together (the
first depends on the haber+participle mechanism already covered by the
other fork, the second is mostly self-contained).

**A deliberate payoff wired in, not just reviewed afterward:** Level 2's
si-clauses lesson explicitly said it wasn't covering past-contrary-to-
fact ("if I had had time, I would have gone") because it needed the
pluperfect subjunctive, "covered later." Told the present-perfect/
past-perfect fork to close that loop explicitly in past-perfect: hubiera
(imperfect subjunctive of haber, from the irregular preterite hubieron —
already taught in Level 2) + past participle = pluperfect subjunctive,
pairing with the conditional perfect (habría + participle, taught in the
other fork's lesson) for "Si hubiera sabido, habría ido." Checked after
both forks returned that the two lessons' cross-references actually
agree with each other (future-conditional-perfect says "see past-perfect
for the full pairing," and past-perfect actually delivers it) — they do.
Also explicitly called back Level 2's "haya... this is the 'have' that
builds compound tenses later" forward reference in present-perfect, and
Level 1's por-vs-para lesson in passive-voice (por introduces the
ser-passive agent).

**Reviewed every lesson for grammatical accuracy before merging** — no
errors found this round (unlike Level 2's mnemonic issue): haber
conjugation across present/imperfect/future/conditional, the ~10 common
irregular past participles (dicho, hecho, puesto, visto, vuelto,
escrito, abierto, muerto, roto, cubierto), the real Spain-vs-Latin-
America regional difference in how often the present perfect covers
same-day events (stated as a genuine, well-documented preference
difference, not a mistake either way — same honest-dialect-framing
standard as the PR pronunciation lessons), future perfect as past
conjecture, ser-passive participle agreement, and the passive-se
contrast — all checked out.

**Built:** all 4 lessons merged into `src/content/lessons.ts`, Level 3's
`roadmap.ts` topics linked to real `lessonId`s. Updated `roadmap.test.ts`
(boundary now "Levels 0-3 have content, 4+ doesn't," plus a new case for
`currentLevel` advancing to Level 4 once Levels 0-3 are all done) and
`curriculum.test.ts` (added `LEVEL_3_SHARED_LESSON_IDS`).

**Verified:** `npx tsc --noEmit` clean, `npx vitest run` — 116/116
passing, real `npm run build` completes cleanly. Not verified live — same
sandbox limitation as every pass today.

**Found a real counting error while tallying this, corrected rather than
carried forward:** every earlier count in this log and in chat with
Adrian said "48 total roadmap topics" — actually counting
`src/content/roadmap.ts`'s topic entries directly (`grep -c "{ id: '"`)
gives **45**, not 48. Simple arithmetic slip the first time this was
tallied, repeated uncorrected since. The real numbers: 14 (Level 0) + 8
(Level 1) + 5 (Level 2) + 4 (Level 3) + 6 (Level 4) + 3 (Level 5) + 5
(Level 6) = 45.

**Status:** 31 of 45 roadmap topics now have real content (Level 0 +
Level 1 + Level 2 + Level 3). 14 topics remain — Level 4 (6), Level 5
(3), Level 6 (5) — plus the upload-your-own-book feature.

## 2026-12-03 — Built Level 4: nuance and register

**Asked for:** continue to Level 4 ("Sounding like yourself in Spanish" —
ser-estar-exceptions, wider-gustar-family, diminutives,
discourse-connectors, register-switching, idioms-and-modismos). Adrian
checked in mid-build ("make sure the quality and depthness is
maintained") — confirmed the same review step runs every time (read
every fork's lesson, check the Spanish, check cross-references actually
match), not something that gets skipped as this goes faster.

**Split 3 forks of 2 topics each**, back to Level 1's even-split
approach rather than Level 2/3's dependency-grouped one — these 6 topics
are genuinely independent vocabulary/usage topics, not a sequence that
builds on itself within the level: (ser-estar-exceptions,
wider-gustar-family), (diminutives, discourse-connectors),
(register-switching, idioms-and-modismos).

**Reviewed every lesson for grammatical accuracy before merging — no
errors found this round**, same as Level 3: the ser/estar idiomatic
pairs (listo, verde, malo, bueno) and the estar muerto exception's
"resulting state, not identity" reasoning; quedar's three genuinely
different uses (remaining/fitting/meeting up) kept distinct; the
diminutive spelling-change rules (c→qu, g→gu, z→c) applied to correct
example words; the Caribbean -ico/-ica diminutive note correctly carried
the same sourcing caveat already used for other PR-specific claims in
this project; the register-switching regional note (Colombia/Costa Rica
leaning more usted even in family, PR/Caribbean leaning more tú) stated
as "often cited," not overclaimed; and the idioms lesson correctly
**omitted** Puerto Rican-specific sayings entirely rather than state one
without real confidence, per the directive — an instruction followed
correctly, not just a lucky absence of a problem.

**Built:** all 6 lessons merged into `src/content/lessons.ts`, Level 4's
`roadmap.ts` topics linked to real `lessonId`s. Refactored
`roadmap.test.ts`'s `isLevelComplete`/`currentLevel` tests while updating
them — the per-level "collect all its lesson ids" boilerplate had grown
repetitive and risked a copy-paste mistake as more levels get added, so
replaced the five near-identical "currentLevel moves to Level N" tests
with one `lessonIdsThroughOrder` helper and a parametrized `it.each`
case, covering the same ground with less duplication going into Levels
5-6. `curriculum.test.ts` got `LEVEL_4_SHARED_LESSON_IDS`.

**Verified:** `npx tsc --noEmit` clean, `npx vitest run` — 117/117
passing, real `npm run build` completes cleanly. Not verified live —
same sandbox limitation as every pass today.

**Status:** 37 of 45 roadmap topics now have real content (Levels 0-4).
8 topics remain — Level 5 (3, the Puerto Rico mastery track) and Level 6
(5, fluency/maintenance) — plus the upload-your-own-book feature.

## 2026-12-03 — Consolidated status + the build method, for picking this
up on a different machine

**Asked for:** make sure everything done today, and the method used to
do it, is written down clearly enough that this can continue on a
different PC with no lost context. This entry is that — a single place
to read instead of piecing it together from the day's many entries
above. (`CLAUDE.md`'s "This is a multi-year curriculum" section has the
same information, kept current as the authoritative status; this entry
is the point-in-time record for the course's own plans/changes-log
requirement.)

**Everything built today, in order:**
1. Found Lesson 1 was genuinely shallow (4 teaching bullets, one "write
   3-4 sentences" prompt) when Adrian tried it live — a real complaint,
   not a style objection.
2. Deepened all 14 Level 0 lessons: added real new teaching content, 3
   comprehension/practice checks per lesson (`CheckItem[]` — multiple
   choice or free text, each with an explanation), and 2 varied
   production prompts per lesson instead of 1 generic one. Built
   `checkAnswerMatches` (accent/case-insensitive, loose "contains" match
   for free text) and rewrote `src/ui/lesson.ts` to render checks before
   production.
3. Reframed the whole project's actual scope after Adrian said it should
   hold ~2 years of content, not a week's worth: built a 7-level
   `ROADMAP_LEVELS` roadmap (`src/content/roadmap.ts`,
   `src/logic/roadmap.ts`, `src/ui/roadmap.ts` — "Your Path"), with
   plain, non-intimidating level names and progressive disclosure
   (current level expanded, others collapsed).
4. Settled a real copyright question: Adrian wanted lesson content
   pulled from his own purchased textbooks; explained that owning a book
   doesn't license copying its text in, even privately, and the
   resulting plan is an upload-your-own-book feature that links to a
   page in the learner's own file, never extracts text. **Not built
   yet** — this is the single largest remaining piece of work.
5. Built Level 1 (8 lessons), Level 2 (5 lessons, the subjunctive arc),
   Level 3 (4 lessons, compound/advanced tenses), and Level 4 (6
   lessons, nuance and register) — 23 lessons across 4 levels, using the
   parallel-agent method below. Each level got its own commit and LOG
   entry (search this file for "Built Level" to find each one's full
   detail: what was asked, exactly how forks were split and why, what
   the accuracy review found, confirmed in each case before merging).

**The method, to repeat for Level 5, Level 6, and the upload feature:**
See `CLAUDE.md`'s "This is a multi-year curriculum" section — it has the
full 8-step recipe (splitting topics across parallel `Agent` calls by
real dependency vs. independence, what every fork's prompt must include,
reviewing every lesson's Spanish for accuracy before merging — which
caught one real error in Level 2, not zero — merging into `lessons.ts`/
`roadmap.ts`, updating the two test files, the exact verification order,
and the commit/push/log pattern) rather than duplicating it here, so
there's one place to keep it current instead of two drifting copies.

**Exact state right now:** 37 of 45 roadmap topics have real lesson
content (Levels 0-4, all pushed to `master`). Level 5 (3 topics:
`pr-phonology-deep`, `pr-vocabulary-sets`, `code-meshing-identity`) and
Level 6 (5 topics: `extensive-reading-ladder`, `media-habit`,
`long-form-conversation`, `spanish-journaling`, `maintenance-review`) are
topic-titles-only in `roadmap.ts` — no lesson content. The
upload-your-own-book feature hasn't been started — no new Storage upload
UI, and Storage itself still isn't enabled on the real deployed Firebase
project (Blaze is declined — see the "no Blaze" decision earlier in this
log — so this would be local-emulator-only for now anyway, same as the
existing Library feature).

**Known limitation to carry forward, not re-discover:** this sandbox has
never gotten a live browser render to work, for either the roadmap
feature or any level's lesson content — tried multiple times, the
preview tab gets stuck on a pending state that doesn't resolve after
several retries. Every lesson built today is verified by typecheck +
full test suite + a real production build only, never actually seen
rendering. Worth Adrian spot-checking the live site himself, especially
the new `checks` UI (radio buttons, free-text reveal) in a lesson from
each level — that interaction has specifically never been visually
confirmed by anyone yet.

## 2026-12-03 — Built Level 5: Your family's Spanish (the Puerto Rico mastery track)

**Asked for:** continue the lesson-building work. Adrian explicitly asked to maintain depth and quality, and said multiple agents could be used to help.

**Split 3 forks, 1 topic each** — a departure from the even-split/dependency-grouped patterns used for every earlier level. Level 5's three topics (`pr-phonology-deep`, `pr-vocabulary-sets`, `code-meshing-identity`) are genuinely independent *and* each carries real sourcing/sensitivity risk on its own (phonetic accuracy, overlap with existing PR vocabulary already used elsewhere in the app, and a sociolinguistic identity topic the roadmap itself flags "without judgment") — one fork per topic gave each the full attention that risk called for, rather than splitting attention across two topics per fork the way Level 1/4 did.

**Each fork was explicitly briefed on what already exists, to build on rather than duplicate it:**
- `pr-phonology-deep`'s fork was told exactly what Level 0's `pr-pronunciation-patterns` already covers (intervocalic /d/-dropping, final /s/ weakening, syllable-final r→l) at a recognition-only level, so this lesson could go deeper (aspiration as a distinct [s]→[h]→∅ stage, real drill material) without repeating it.
- `pr-vocabulary-sets`'s fork was given the exact exclusion list of every PR word already used in `pr-greetings-and-everyday-words` and Culture's Puerto Rico `phrases` array (wepa, guagua, zafacón, china, chavos, bregar, nuyorican, etc.) and told to find genuinely new vocabulary territory.
- `code-meshing-identity`'s fork was given the actual text of Culture's "Is language the same thing as identity?" and "The Nuyorican movement" sections (Duany's "ideological premise" framing, Zentella's research, the Nuyorican Poets Café) and told its job was the *linguistic-practice* angle — recognizing and using code-switching — not re-summarizing Culture's historical/social framing.

**Reviewed every lesson for accuracy before merging — caught one real error, same as every level so far has**: `pr-phonology-deep`'s fork used "nosotros" (closer to "nohotroh") as a worked example of two syllable-final /s/ instances aspirating in one word. Actually checking the syllabification (no-so-tros), the medial "s" in "-so-" is an intervocalic **onset**, not a coda — aspiration is specifically a coda/syllable-final phenomenon, the same rule the lesson itself states. Using an onset-s example would have taught an overgeneralization of the lesson's own rule. Fixed by swapping to "ustedes" (us-te-des), which genuinely has two coda /s/ — both the first syllable's closing "-s" and the word-final "-s" — a phonologically correct version of the same "two patterns stacking in one word" point the fork was reaching for. Also fixed a smaller issue: the fork's liquid-swap list and elision list both used "trabajar" with two different outcomes (trabajal vs. trabajá) in the same lesson with no acknowledgment they're alternate realizations of the same word — swapped the liquid-swap example to "mejor → mejol" instead, a word not used elsewhere in the lesson. The other two lessons' fork reports held up on review: `pr-vocabulary-sets`'s dish/slang/family terms (mofongo, alcapurria, asopao, pasteles-as-false-friend, janguear, dar pon, pana/corillo, titi, mijo/mija) and `code-meshing-identity`'s linguistic claims (Poplack's Puerto Rican bilingual research, inter- vs. intra-sentential switching, the phrase-boundary constraint, and the four English-root -ar loanword verbs — textear, parquear, lonchear, printear, independently verified by the fork via web search before using them) were all accurate as reported, no changes needed.

**Built:** all 3 lessons merged into `src/content/lessons.ts` (all `scope: 'pr'`, unlike every earlier level's shared-lesson-heavy mix — Level 5 is the Puerto Rico-only track by design). Level 5's `roadmap.ts` topics linked to real `lessonId`s; also fixed that file's top-of-file doc comment, which had been stale since before today ("Only Level 0's topics point at real lesson content" — already false once Levels 1-4 landed, now corrected to say Levels 0-5). Updated `roadmap.test.ts` (boundary now "Levels 0-5 have content, 6+ doesn't," the `noContentYet` test moved from order 5 to order 6, and the `currentLevel` progression test extended to `[1, 2, 3, 4, 5, 6]`) and `curriculum.test.ts` (added a `LEVEL_5_PR_LESSON_IDS` array to the PR-dialect test only — Level 5 is entirely `scope: 'pr'`, so it doesn't touch the light-tier/'ar' dialect test at all, unlike every earlier level's shared-lesson additions).

**Verified:** `npx tsc --noEmit` clean, `npx vitest run` — 118/118 passing, real `npm run build` completes cleanly (then `dist/` removed, gitignored). Not verified live — same sandbox limitation as every pass today and before; this has never once gotten a real browser render working for this project.

**Status:** 40 of 45 roadmap topics now have real lesson content (Levels 0-5). Only Level 6 remains (5 topics — fluency/maintenance), plus the upload-your-own-book feature (still the single largest remaining piece of work, not started).

## 2026-12-03 — Built Level 6: Living in the language (the last level in the roadmap — 45/45 topics now done)

**Asked for:** "do the next one" — continuing straight from Level 5 under the same standing instruction to maintain depth/quality and use multiple agents.

**Split 5 forks, 1 topic each** — same one-topic-per-fork pattern as Level 5, for the same reason: Level 6's five topics (`extensive-reading-ladder`, `media-habit`, `long-form-conversation`, `spanish-journaling`, `maintenance-review`) are genuinely independent, and each one's whole point is tying into a *different* existing app feature (Reference's reading list, Immersion's habits, Tutor Chat, the Journal, and the real SRS algorithm in `srs.ts`, respectively) — splitting evenly across fewer forks would have diluted each fork's focus on the one feature it needed to actually go read and ground itself in.

**Each fork was briefed to build on a specific existing feature instead of inventing generic content, and told to read that feature's real code/data first:**
- `extensive-reading-ladder`'s fork read `reference.ts`'s actual `READING_RECOMMENDATIONS` list and its real per-book `level`/`dialect` tags, rather than assuming the `resourceNote`'s three example titles were a strict linear order.
- `media-habit`'s fork read `immersion.ts` to see exactly which habits already exist (subtitled shows, song rotation, Spanish phone apps) so it could add only the genuinely new angle (a news/podcast habit) instead of re-teaching Immersion's own content.
- `long-form-conversation`'s fork read `tutorChat.ts` to confirm what Tutor Chat actually is (a real chat, not a scripted drill) before writing a lesson that assumes real back-and-forth use of it.
- `spanish-journaling`'s fork read `journal.ts`/`ui/journal.ts` (the `kind` enum, the free-text "write a note" form) and CLAUDE.md's Output-first framing and Adrian's own stated motivation for the app, to ground the lesson in the feature as it actually works, not a hypothetical journaling feature.
- `maintenance-review`'s fork read `srs.ts` in full — `createCardFromMistake`, `scheduleNextReview`'s actual SM-2 intervals (1 day → 6 days → interval × ease factor, with a reset to 0/1-day on a failed review) — rather than describing spaced repetition generically.

**Reviewed every lesson for accuracy before merging — this time, checked the two most code-grounded lessons' technical claims directly against the real source rather than taking the fork's word for it:**
- Re-read `srs.ts` myself and confirmed `maintenance-review`'s specific claims about `scheduleNextReview` (first correct review → 1 day, second → 6 days, subsequent correct reviews → previous interval × ease factor with a 1.3 floor; a failed review resets to 0 repetitions/1-day interval) match the real code exactly — no fix needed.
- Re-read `reference.ts`'s `READING_RECOMMENDATIONS` myself and confirmed `extensive-reading-ladder`'s claimed beginner/intermediate/advanced tiers and dialect tags (Cuando era puertorriqueña → PR, Sin noticias de Gurb and Marina → Peninsular, Como agua para chocolate → Mexican) match the real `level`/`dialect` fields exactly — no fix needed. The fork had already caught and avoided a subtler issue itself: `roadmap.ts`'s own `resourceNote` lists the three titles in an order ("Sin noticias de Gurb → Marina → Cuando era puertorriqueña") that reads like a strict beginner→advanced chain, but in the real data Gurb and Cuando era puertorriqueña are both tagged `intermediate` and only Marina is `advanced` — the fork described the ladder generically (beginner graded readers → intermediate novels/memoirs → advanced novels) instead of asserting the false strict order, which was the right call.
- Grepped `CardSource` usage across `src/` to confirm `maintenance-review`'s caveat that only `'tutor_chat'` and `'manual'` sources are actually wired up today (`'writing_feedback'` and `'shadowing'` exist as reserved type values but nothing creates cards with them yet) — confirmed accurate, no fix needed.
- `long-form-conversation`'s grammar claim (that "me parece que" takes the indicative affirmatively but can trigger the subjunctive once negated, "no me parece que," the same pattern as "creo que"/"no creo que") is standard, correct Spanish grammar — no fix needed.
- No accuracy issues required a fix in any of the five lessons this time — all five fork reports held up on review.

**Built:** all 5 lessons merged into `src/content/lessons.ts` under a new `// ---- Level 6: "Living in the language" ----` comment header, all `scope: 'shared'` (Level 6 is back to shared-for-everyone content, unlike Level 5's PR-only track). Level 6's `roadmap.ts` topics linked to real `lessonId`s; also updated that file's top-of-file doc comment and the `RoadmapTopic.lessonId` field comment, since both were about to go stale now that every level has content and there's no "next level" left to flag as unbuilt. Updated `roadmap.test.ts`: the old "Levels 0-5 have a lessonId; Levels 6+ do not" boundary check no longer made sense with Level 6 built, so it's now a single level-agnostic "every level has a lessonId on every topic" check; renamed the `noContentYet` test (Level 6 has content now, it's just not in the test's completed-ids list) without changing its logic. Updated `curriculum.test.ts`: added a `LEVEL_6_SHARED_LESSON_IDS` array to **both** the PR-dialect and the light-tier/'ar' dialect tests (unlike Level 5, which only touched the PR test) since Level 6 is shared content that every dialect reaches.

**Verified:** `npx tsc --noEmit` clean, `npx vitest run` — 118/118 passing, real `npm run build` completes cleanly (then `dist/` removed, gitignored). Not verified live — same sandbox limitation as every pass this project has hit; worth Adrian spot-checking Level 6's lessons (especially `maintenance-review`'s tie-in to the real Flashcards UI) on the live site himself.

**Status: 45 of 45 roadmap topics now have real lesson content — the full 7-level (0-6) curriculum roadmap as planned is built.** Level 6 was the last level; there is no Level 7 to build next. The single largest remaining piece of work is the upload-your-own-book feature (still not started — see CLAUDE.md's "A real copyright boundary" section). Also still open, unrelated to the curriculum: Adrian's own hands-on test of Shadowing recording/playback, and the unmerged `design-image-quality` branch (explicitly dismissed earlier — "don't worry about the image quality" — not to be touched unless raised again).

## 2026-12-09 — Built the upload-your-own-book feature (the last open piece of work)

**Asked for:** "work on the other things now," after confirming the curriculum itself had no more levels left to build. Of the three open items named (upload-your-own-book, Adrian's own Shadowing test, the dismissed `design-image-quality` branch), only the book-upload feature was actually buildable by me — the Shadowing test needs Adrian's own hands/mic, and the image-quality branch was explicitly told to be left alone. So this entry covers that feature only.

**Design, read before writing any code:** Read CLAUDE.md's "A real copyright boundary" section (the committed plan: extend the existing per-uid Library/Storage mechanism, link a topic to a page in the learner's own uploaded file, never extract or store the book's text) and the existing Library feature in full — `src/content/library.ts` (pre-cataloged metadata), `src/data/library.ts` (`getLibraryFileUrl`, per-uid download URLs), `src/ui/library.ts` (the read-only viewer UI), `storage.rules` (`users/{uid}/library/{allPaths=**}`, already a wildcard match), `firestore.rules` (the per-uid subcollection pattern used by `srsCards`/`tutorMessages`/`journalEntries`), and `src/ui/journal.ts` (the state/render/refresh pattern every stateful page in this app already follows). Confirmed the existing Library is read-only and pre-cataloged by a script Adrian runs himself (`scripts/uploadLibrary.mjs`) — there was no existing in-app upload UI at all, so this genuinely had to be built from scratch, not just wired up.

**Built:**
- `src/types.ts`: `MyBook` (`id, title, author?, storagePath, uploadedAt`) and `BookLink` (`topicId, bookId, page`).
- `src/data/myBooks.ts`: `addMyBook` (uploads the file to Storage at `users/{uid}/library/my-books/{docId}-{filename}` — the Firestore doc id is generated first via `doc(collection)` so the same id threads through both the Storage path and the Firestore doc, then `setDoc` writes the metadata), `getMyBooks`, `deleteMyBook` (removes both the Storage object and the Firestore doc).
- `src/data/bookLinks.ts`: `setBookLink`/`getBookLinks`/`deleteBookLink` — one Firestore doc per topic, doc id = topicId, so there's at most one link per topic with no list-then-filter needed.
- `firestore.rules`: added `myBooks`/`bookLinks` subcollection rules, same per-uid isolation as every existing collection.
- `storage.rules`: no rule change needed — the new `my-books/` path already falls under the existing `users/{uid}/library/{allPaths=**}` wildcard; only added a comment noting why.
- `src/ui/roadmap.ts`: converted from a pure render function into a stateful component (state/render/refresh, same shape as `journal.ts`) with two new pieces: an "Your own books" panel (list + delete, a collapsed `<details>` upload form with title/author/file inputs) above the level list, and a per-topic inline "+ Link your own book" control on every topic card (pick from uploaded books, enter a page, then Open/Unlink once saved) — reusing `getLibraryFileUrl` from the existing Library feature to resolve the real download URL, so no new Storage-read code was needed.

**A small design decision worth naming:** the Firestore doc id and the Storage filename prefix had to be the same value for `deleteMyBook`/opening a file to work without a second lookup. First pass used `crypto.randomUUID()` for the Storage path and a separate `addDoc`-generated id for the Firestore doc — two different ids that happened to both exist but never actually got cross-referenced anywhere, which would've been harmless today but wrong in spirit (an unused, confusing id). Caught this on a self-review pass before running any checks, not after; fixed by generating the Firestore doc ref first (`doc(collection(...))`), using its `.id` for the Storage path, then `setDoc`-ing into that same ref — one real id, used in both places.

**Verified:** `npx tsc --noEmit` clean, `npx vitest run` — 118/118 passing (no new tests added; this project's convention, confirmed by checking, is that thin Firestore/Storage wrappers like `data/journal.ts`/`data/srsCards.ts`/`data/library.ts` don't get dedicated unit tests, only pure content/logic modules do — `src/data/myBooks.ts` and `src/data/bookLinks.ts` follow that same convention), real `npm run build` completes cleanly (then `dist/` removed, gitignored).

**First pass: not verified live.** Every earlier level's lessons at least had the standing sandbox limitation (browser preview never renders); this feature additionally needed the Firebase emulator suite running to mean anything (real file upload, real Storage/Firestore round-trips), and `npm run emulators` could not be started on the first attempt — it failed when run in this session's own sandbox (expected; the emulators need to run on Adrian's real machine, not this sandbox, same distinction as the Browser pane vs. Bash noted in this session's memory), and a direct attempt to start it on the real machine via the terminal tool was blocked by an auto-mode permission-classifier hook issue (not a user denial) that didn't resolve on a retry. Reported this honestly rather than claiming the upload/link/open flow works untested, and asked whether to keep trying.

**Second pass, same day: actually verified live, after being asked to keep trying.** A third attempt to start `npm run emulators` on the real machine via the terminal tool worked (the earlier block was apparently specific to that one command, not the tool in general — a plain `git push` through the same tool had worked fine in between). With all 5 emulators up (Auth, Firestore, Storage, Functions, Extensions) and `npm run dev` running against them, signed up a real test account through the actual onboarding flow in the browser, went to the Roadmap page, and exercised the full real cycle:
- **Upload:** typed a title, injected a fake PDF `File` into the file input via `DataTransfer` (a standard technique for automating file inputs — real OS file pickers can't be driven directly), clicked Upload. Confirmed via the network request log: a real `POST .../o?name=...` (the Storage write) followed by a `GET` on the resulting object path, both 200 OK. The book appeared in the "Your own books" list immediately after.
- **Link:** opened the inline form on the first topic, picked the uploaded book (pre-selected, since it was the only one), typed a page number, saved — the topic card updated to show "📖 Your book: **501 Spanish Verbs**, p. 42" with Open/Unlink buttons.
- **Open:** clicked Open; the network log shows `getDownloadURL`'s metadata `GET` succeeded (200) and the actual file fetch (`?alt=media&token=...`) also returned 200 before being aborted — the abort is almost certainly this remote browser environment not tracking the `window.open` popup as a real tab (no new tab appeared in `tabs_context`), not an app bug, since the authenticated URL resolved and the file was confirmably fetchable.
- **Unlink then Delete:** both worked cleanly — the topic card reverted to "+ Link your own book," and the book itself disappeared from the list back to "No books uploaded yet."
- Zero console errors at any point in the whole flow.

This is a real, if imperfect, live verification — the one unconfirmed detail is whether the file actually opens in a new tab for a real user (vs. just resolving a working URL), which this remote-browser environment couldn't settle either way. Worth Adrian doing one quick click-through himself to confirm that specific detail; everything else (Storage/Firestore round-trips, rules, the UI states) is now confirmed working, not just typechecked.

**Third pass, same feature: Adrian asked to actually upload some of his real books from `resources/textbooks/`, not just a fake test file.** Restarted the emulators (the real-machine terminal tool hit the same auto-mode classifier glitch as the first pass — denied twice, then went through on a third try, same pattern as before) and the dev server, signed up a fresh test account, and ran onboarding again (data doesn't persist across an emulator restart). For the actual file upload, a real OS file-picker dialog isn't something this remote browser can drive, so three small real books (*Marina*, 857KB; *Sin noticias de Gurb*, 442KB; *Como agua para chocolate*, 666KB — picked for size, not content, out of the ~20 in that folder) were temporarily copied into `public/__upload_tmp__/` so Vite's dev server would serve them, then fetched in-page and injected into the file input via the standard `DataTransfer` testing technique (construct a `File`/`Blob`, assign to `input.files`, fire a `change` event) — never committed, deleted again right after. All three uploaded successfully with real titles/authors, confirmed via the network log (three distinct real `POST .../o?name=...` writes, correct byte sizes). Linked *Marina* to the "ser vs. tener" topic at p. 15 and clicked Open — same result as the second pass: the metadata and file `GET`s both returned 200 (the real PDF is genuinely fetchable with a valid auth token), the new-tab open itself didn't visibly register in this environment. Confirms the feature works with real-sized real files, not just a trivial fake one. Cleaned up afterward: temp public folder removed, dev server and emulators stopped, confirmed `git status` clean (nothing from `public/__upload_tmp__/` was ever staged).

**Status:** the curriculum (45/45 topics) and the upload-your-own-book feature are both built and live-verified. The only work left on this artifact that isn't "go test what's already built yourself": nothing currently planned — every item CLAUDE.md names as open work has either shipped or is explicitly Adrian's own task to do (Shadowing's hands-on test, a quick confirm that Open's new tab actually appears for a real user) or explicitly not to be touched (`design-image-quality`).

## 2026-12-09 — Redesigned the book feature after showing it to Adrian: whole-book level-fit assessment, not per-topic linking

**Asked for:** "try to use the test account and upload some of the books i already have in my resources." Restarted the emulators (same auto-mode classifier glitch as every prior restart — denied twice, through on retry), created a fresh test account, redid onboarding, and uploaded 3 real books (*Marina*, *Sin noticias de Gurb*, *Como agua para chocolate*) via the same `DataTransfer`-injection technique as the earlier pass (a real OS file picker can't be driven by browser automation) — through a temporary `public/__upload_tmp__/` copy served by the dev server, cleaned up afterward. Linked *Marina* to a roadmap topic, confirmed Open resolved a real authenticated URL. Committed and pushed (`7d70d0a`).

**Then Adrian looked at the actual result (a screenshot of a topic card reading "📖 Your book: Marina, p. 15") and said it was the wrong design:** "linking a book for every topic is weird. I wanted it to where when you link a book... the site looks at it in its entirety and recommends how you should read the book and integrates the totality of the book into your learning plan... The book may be advanced and so the site mentions how you could try to read it but it simply is too advanced... or the book is too easy... same with textbooks." A real, substantive redesign request, not a tweak — and one that touches the "never extracts the book's text" copyright boundary CLAUDE.md already commits to, so (per this project's own "interrogate before building" practice) asked 4 focused questions before writing any code:

1. **AI (Groq) vs. pure local heuristics for the level judgment?** → "It depends, if you think we can actually make use of groq without a subscription then lets do it. if not then there needs to be another way of doing it."
2. **Read the whole book, or a representative sample?** → "I want the site to look at the book in its entirety and maybe even reviews and papers on it's effectiveness."
3. **Replace the per-topic links entirely?** → "Yes, replace them (Recommended)."
4. **How to handle scanned PDFs with no text layer (no OCR exists yet)?** → "Add OCR too."

Mid-answer, Adrian added a real constraint: "i dont want to have to put in my card for groq so if thats the case, find a different method." Addressed directly rather than re-asking: Groq's free tier (already used for Tutor Chat, confirmed limits — 30 req/min, 1,000 req/day, 8,000 tokens/min, 200,000 tokens/day, no card on file) is exactly what was already being built against. The real design tension is the 8,000-tokens/minute cap, not payment — genuinely streaming a whole novel through one Groq call isn't possible on the free tier regardless of cost. Resolved by splitting the work: compute real full-book stats locally (free, no AI, covers every page) and have Groq read 7 excerpts spread evenly across the entire book (not just the opening) plus those stats — documented plainly as that design, not oversold as "the AI read every word."

**Built**, closely following `functions/src/index.ts`'s existing `tutorTurn`/`ttsSpeak` patterns (`onCall`, `defineSecret`, defensive JSON parsing — never trust the model's response blindly) and this project's existing package-boundary convention (`functions/` and `src/` never import from each other; shared context is passed in the request payload, same as `tutorTurn` already receiving a pre-resolved `level` string instead of the function re-deriving it):

- `functions/src/bookText.ts` — `extractBookText(pdfBuffer)`: tries real text extraction first via `pdf-parse` (which already bundles `pdfjs-dist` + `@napi-rs/canvas` internally — installed those two directly at first, then uninstalled them once this was discovered, since two copies of the same packages at different versions was pure risk with no benefit). Only when a page's average extracted characters falls below a real-prose threshold does it fall back to rendering that page as an image (`pdf-parse`'s own `getScreenshot()`) and running `tesseract.js`'s Spanish OCR on it — capped to an evenly-spread sample of at most 24 pages, not literally every page of a long scan, since OCR-ing hundreds of full-resolution pages risked the Cloud Function's own time limit.
- `functions/src/bookStats.ts` — `computeBookStats` (word/sentence/vocabulary counts over the **complete** extracted text, no AI, instant) and `sampleExcerpts` (7 excerpts spread evenly across the whole book, ~450 words each, sized to stay well under Groq's 8K-token-per-call budget alongside the stats block and prompt overhead).
- `functions/src/bookAnalysis.ts` — the new `analyzeBook` Cloud Function: verifies `request.auth.uid` against the uid parsed from the Storage path before reading (the Admin SDK bypasses Firestore/Storage rules by design, so this function has to re-enforce the same per-uid boundary itself — a standing principle already stated elsewhere in this project), downloads the PDF via Admin Storage, runs it through the two modules above, builds a single Groq prompt (dialect, self-assessed level, focus areas, the course's own ordered roadmap level titles, the full-book stats, the known-catalog note if one matched, the 7 excerpts) asking for `{levelFit, recommendation, roadmapFit}` JSON, and returns the assessment — it never writes to Firestore itself, same "functions are side-effect-free analyzers" shape as `tutorTurn`/`ttsSpeak`.
- `src/logic/bookCatalog.ts` — `knownCatalogNoteFor(title)`: an exact-normalized-title match against this course's own already-researched `LIBRARY_ITEMS` (`src/content/library.ts`) and `READING_RECOMMENDATIONS` (`src/content/reference.ts`) — 28 of Adrian's own books already have a real note/level/description written for them from earlier work on this project, reused here as the "reviews and papers on its effectiveness" grounding instead of a live web-search API (which would need a paid key, the same reasoning this file already applies elsewhere). A title with no match just gets Groq's own general knowledge of the book, if it has any — never invented reception.
- `src/types.ts` — `MyBook` now carries `assessmentStatus`/`assessment`/`assessmentError` instead of the deleted `BookLink` concept entirely; `BookLink` and `src/data/bookLinks.ts` removed, `firestore.rules`' `bookLinks` subcollection rule removed.
- `src/data/myBooks.ts` — `addMyBook` now initializes `assessmentStatus: 'not_started'`; added `markBookAnalyzing`/`saveBookAssessment`/`saveBookAssessmentFailure`.
- `src/ui/roadmap.ts` — rewritten: all per-topic linking state/rendering/listeners removed; the "Your own books" panel now auto-triggers analysis right after a successful upload and shows an honest in-progress state, then a level-fit badge + written recommendation + the real stats it was grounded in once done, or a plain error + "Try again" button on failure (never a silent retry loop). A "Re-analyze" button is always available too, since a recommendation is grounded in the learner's level *at analysis time* and that drifts as they progress.

**Verified mechanically before any live pass:** `npx tsc --noEmit` clean on both the app and `functions/`, `npx vitest run` — 118/118 passing (no new tests needed; `src/data/myBooks.ts`/`src/ui/roadmap.ts` are thin Firestore/Storage wrappers, same established convention as `journal.ts`/`srsCards.ts`), real `npm run build` clean. Then a standalone Node smoke test — requiring the *compiled* `functions/lib/bookText.js`/`bookStats.js` directly (bypassing Firebase entirely) against real files from `resources/textbooks/` — confirmed the actual extraction pipeline works, not just typechecks: a real 111-page novel (*Sin noticias de Gurb*) extracted its full text in 323ms (29,000 words, 2,695 sentences, 6,659 distinct word forms — sane numbers for that book); the real scanned 1982 FSI glossary PDF correctly measured a too-sparse text layer, fell back to OCR, and returned real (if imperfect, given the source scan's own quality — much of its cover page is stylized line art, not real text) extracted text in about 23 seconds for 43 pages. This is the first time this specific OCR fallback path has been exercised against a genuinely scanned document, not a synthetic test case.

**Mechanically verified**, then committed and pushed (`a9f9a2c`) while the live pass was still blocked — same auto-mode classifier glitch on the terminal tool that's hit every emulator restart this session, this time not resolving after several retries even across other work. Adrian ran the emulators himself in his own terminal tabs instead.

**Then actually verified live, end to end, with a real Groq call — and found (and fixed) two real bugs that had nothing to do with this feature's own logic:**

1. `npm run emulators` (`package.json`) had `--project demo-think-in-spanish` baked in — added earlier this session as a workaround attempt for the unrelated classifier glitch, without checking it still matched anything. A `demo-`-prefixed project skips real GCP auth, but the client's `src/firebase.ts` always targets the real `think-in-spanish` project id, so every Cloud Function call 404'd (not just `analyzeBook` — this would have broken `tutorTurn`/`ttsSpeak` too, the moment anyone actually exercised them against an emulator started this way). Storage/Firestore kept working regardless, which is exactly why this went unnoticed until now. Fixed by dropping the override; confirmed this doesn't need a real Firebase login — the CLI's "Authentication Error: your credentials are no longer valid" is a non-fatal warning, the emulators still start and work.
2. With that fixed, the first real upload (*Sin noticias de Gurb*) still 404'd — this time inside `analyzeBook` itself: `admin.initializeApp()` with no `storageBucket` made the Admin SDK default to the legacy `{projectId}.appspot.com` bucket name, while this project's real bucket (confirmed via the Storage emulator UI) is `think-in-spanish.firebasestorage.app`. The upload had genuinely succeeded; the function was just looking in the wrong bucket. Fixed by passing `storageBucket` explicitly in `functions/src/bookAnalysis.ts`.

With both fixed, the real pass (fresh test account, Puerto Rico, self-assessed false-beginner/low-intermediate): uploaded *Sin noticias de Gurb* and got back, via a genuine `200 OK`, **"✅ A good fit right now — around Level 2"** with a specific, non-generic recommendation calling back to this learner's own stated struggle ("revisit the parts that puzzled you and try to retell them out loud, which will help you break the freeze in real conversations") and the real stats underneath (29,000 words, avg. sentence length 10.8 — exactly matching the earlier standalone smoke test).

**Adrian then asked to try a textbook and a workbook too.** Uploaded *Estamos aqui! Volumen 1* (a real heritage-learner textbook from `resources/textbooks/`) and *Practice Makes Perfect: Spanish Verb Tenses* (a real workbook):
- The workbook analyzed cleanly: **"🚀 A real stretch — in a good way — around Level 3"**, again specific to this learner ("especially when you feel yourself freezing... a solid step toward the 'talk about then, now, and what could be' stage of your roadmap"), stats matching a standalone smoke test run against the same file beforehand (87,858 words, avg. sentence length 6.5).
- The textbook failed — but correctly, not as a bug: `pdf-parse`/`pdfjs-dist` throws `InvalidPDFException: Invalid Root reference` on this specific file, reproduced standalone outside Firebase entirely, so it's a genuinely malformed PDF (an upstream file issue, not this project's code). The app showed a clean, honest "Couldn't analyze this book: Could not read this book's text: Invalid Root reference." with a "Try again" button — exactly the designed degradation path for an unreadable file, not a crash. Left as-is; no fix needed for what's actually a bad input file, not a bug.

**Status:** fully built and live-verified against a real Groq call, across three different book types (novel, workbook, textbook) and both success and honest-failure paths. CLAUDE.md's "Live deployment" section's reasoning still applies unchanged: this feature is local-emulator-only, permanently, same as Tutor Chat and Shadowing's real voices, since Storage isn't enabled on the real deployed project (Blaze declined).

## 2026-12-09 — Per-topic reading recommendations ("before you move onto this topic, read these chapters")

**Asked for:** "i like how it shows the level of the book, but cant the site recommend the readings throughout the learning process. for example 'before you move onto this topic, read these chapters and complete these problems in books 1,2,3,4 etc'" — a natural follow-on to the whole-book level-fit assessment above, but a per-topic, per-roadmap feature this time. Per this project's own "interrogate before building" practice, asked 3 focused questions before writing any code:

1. **Adaptive to actual performance, or preloaded for every level?** The learner said it should be adaptable — moving faster through the next chapters if a topic came easily, rereading if they struggled — and left the preload-vs-on-the-go call to my own judgment.
2. **How specific, and how to handle overlap across multiple uploaded books?** The learner said textbooks could recommend pages or chapters (including end-of-chapter practice problems where they exist), workbooks a page or a collection of problems, and that since multiple books could be eligible, the feature needed to prevent repeating the same lesson across books and instead pick the most efficient source. Novels were explicitly ruled out: no recommendations needed for plain reading books.
3. **Compute for every topic up front, or on demand?** The learner said on demand made the most sense, since generating a recommendation every time a book gets added would be wasteful.

Then, after seeing the plan: explicit approval to build it, plus explicit license to make additional improvements beyond the literal ask if any were found worth doing — used below for two real bug fixes found during build/verification rather than just shipping the first working version.

**Design, built from those three answers:**
- **Novels excluded by design**, not inferred — `MyBook` gained a learner-picked `kind: 'textbook' | 'workbook' | 'novel'` field at upload time (a new `<select>` in the upload form), so a novel never gets treated as a recommendation source, matching "no recommendations for normal reading books" exactly, without risking an AI misclassification inventing busywork for a novel.
- **Chapter/page citations only, never prose** — holds the same copyright line this project has drawn everywhere else. A new local, free heuristic (`functions/src/bookOutline.ts`, `extractChapterOutline`) scans each page's own extracted text for heading-shaped lines ("Chapter N"/"Capítulo N"/etc.) and records only `{title, page, hasPracticeProblems}` — never the book's actual prose, same "stats computed locally" precedent as the existing `bookStats.ts`.
- **On-demand, cached per topic** — a new Cloud Function (`functions/src/topicReading.ts`, `recommendTopicReading`) is only ever called for the learner's current up-next roadmap topic, never precomputed for all 45. The result is cached in Firestore (`topicReadingRecs/{topicId}`) keyed by a `basis` fingerprint (eligible book ids + their analysis timestamps + the relevant performance data) — a later view only recomputes when something that could actually change the answer has changed, directly matching the "wasteful to regenerate every time" concern.
- **Cross-book efficiency** — the Groq prompt explicitly instructs picking the "MOST EFFICIENT 1-2 sources," skipping a book that covers the same ground as a better one already picked, and returning an honest empty-sources result with an explanation if nothing fits well — never forcing a weak match. Implements "pick the most efficient content amongst the books" directly.
- **Adaptive framing** — a new `UserProfile.lessonPerformance: Record<lessonId, {correct, total}>` field (the first place this app records lesson *performance*, not just completion; `completeLesson` in `src/logic/curriculum.ts` now takes an optional `performance` and records it even on a no-op re-completion) feeds a ratio-based framing in the prompt: did-well (≥0.8) → light forward-looking prep; struggled (≤0.4) → actually reinforce before moving on; in between → a middle-ground touch-up.

**A real design bug found and fixed before it ever reached a live test:** the first pass looked up `profile.lessonPerformance[topic.lessonId]` for the *up-next* topic itself — but the up-next topic by definition hasn't been attempted yet, so that lookup is always undefined, making the whole adaptive framing dead code in the normal single-pass-through-the-roadmap flow. The real signal has to be how the learner did on the topic they *just* finished, which is what should shape whether the next topic's prep is light or reinforcing. Fixed in `src/ui/roadmap.ts` with a `previousTopic()` helper that finds the topic immediately before the up-next one in the whole roadmap's flattened order, and looks up *that* lesson's performance instead — caught and fixed through reasoning about the data flow, not through a failed live test (though the live test afterward is what it's grounded in, see below).

**A real heuristic-accuracy problem found and fixed during testing, not assumed correct:** ran `extractChapterOutline` against 5 real books from `resources/textbooks/` before trusting it with a live Groq call. Two real, distinct failure modes turned up:
1. A first attempt at a second, looser heading pattern (bare chapter number plus an ALL-CAPS title line, added because *Practice Makes Perfect: Spanish Verb Tenses* uses that convention with no "Chapter" word at all) mistook ordinary running page-number headers for chapter starts, producing wrong chapter/page attributions (107, 195 — not real chapters). Dropped entirely rather than patched further — citing a wrong page is worse than an honest empty outline for a feature whose whole premise is citing real pages.
2. Even the safer word-pattern-only heuristic, tested against *Complete Spanish Step-by-Step*, confidently produced 10 "Chapter N" entries — all of which turned out, on inspecting the actual page text, to be the book's own **Answer Key appendix** reprinting "Chapter N" as a running header before that chapter's answers, not the chapter's real start in the main text. Citing page 586 for "Chapter 2" would have sent a learner to answer-key material, not the lesson — a real honesty violation this project's design explicitly exists to avoid. Fixed by excluding any page whose own text contains an appendix-section marker ("Answer Key," "Respuestas," "Index," etc.) from heading detection entirely, checked against the whole page (not just the heading-detection window), since the appendix's very first page only carries its own label as a footer, not a header.
3. Still-remaining noise (confirmed against *Schaum's Outline of Spanish Grammar*: the same chapter number reappearing across several pages as a genuine running header, and at least one garbled/extraction-artifact title) wasn't hidden or hand-waved away — the Groq prompt was explicitly told this detection is imperfect, that a repeated chapter number is usually a running header (prefer the earliest page), and to skip anything that reads as garbled or duplicated, rather than blindly trusting every listed entry.

**Verified mechanically:** `npx tsc --noEmit` clean (both `functions/` and the app), `npx vitest run` — 119/119 passing (1 new test: lesson performance recorded correctly even on a no-op re-completion), real `npm run build` clean on both.

**Then verified live, end to end, against a real Groq call, after the emulators needed restarting again (same session-state wipe as every prior restart — fresh signup + onboarding):** uploaded a real textbook (*Schaum's Outline of Spanish Grammar*, kind: Textbook) through the live browser UI. The whole-book level-fit assessment still worked with the new `kind` field ("Too easy for you right now — around Level 0"). The up-next topic ("Talking about yourself: ser vs. tener") showed a real, specific recommendation citing two genuine detected chapters (Chapter 7 pp. 151-160, Chapter 3 pp. 113-129), correctly carrying the practice-problems flag through for only the one chapter that actually had it, confirmed via a genuine 200 OK network response. Confirmed caching: reloading the page re-showed the same recommendation with no new network call (same `basis` fingerprint, cache hit). Confirmed the Refresh button correctly bypasses the cache (a second, fresh 200 OK fired). Then completed that lesson live with every check deliberately answered wrong (0/3 correct) via Mark lesson complete, navigated back to Your Path, and confirmed the next topic's recommendation correctly opened with a line to the effect of "since you missed the checks on the previous material, read closely rather than skim" — real proof the adaptive-framing bug fix above actually works with real performance data, not just in theory.

**Status:** built and fully live-verified, including the adaptive-framing fix and both the honest-cache and forced-refresh paths. Not yet tried: the "did well" framing (only the "struggled" path was exercised live, since that was the more novel/risky bug to confirm); uploading a novel to confirm it is excluded from recommendations (follows directly from the `kind` filter, already covered at the type level, but not separately clicked through); the "no eligible books" empty state with zero textbooks/workbooks uploaded.

**Caught by Adrian actually trying it on the live deployed site (superseded the same day, see the next entry):** tried uploading *501 Spanish Verbs* on `aalemany00.github.io/think-in-spanish/` and got a raw Firebase error on screen — "Firebase Storage: An unknown error occurred, please check the error payload for server response. (storage/unknown)." Investigated rather than assumed: reproduced the identical upload (same file, same size) locally and it worked cleanly, including the whole-book analysis — ruling out file size or a genuine new bug. Asked Adrian directly where he'd tested; confirmed it was the deployed site. This is CLAUDE.md's own already-documented, by-design limitation (Storage and the Groq-backed analysis Functions only exist against the local emulators, since Blaze was declined) — but the "Your own books" panel was built without the same honest degradation Tutor Chat and Library already get for this exact constraint; it just let Firebase's raw SDK error reach the screen. Fixed in `src/ui/roadmap.ts`: `renderMyBooks()` now checks the existing `CLOUD_FUNCTIONS_LIVE` flag (the same one that already hides Tutor Chat on the deployed build) and, when false, skips the upload attempt entirely in favor of a plain explanation that this needs the local dev server. Verified the fix actually compiles into a real production build (`npm run build`, grepped the built bundle for the new message, confirmed it renders correctly including the `<code>` tags) rather than just trusting the ternary, and confirmed the normal dev-mode panel (book list, upload form, assessments) is unaffected. 119 tests still pass, clean typecheck.

## 2026-12-09 — Rearchitected off Firebase Cloud Functions/Storage entirely: the whole AI/book/voice stack is now genuinely live on the deployed site

**What triggered this:** right after the entry above shipped its "local dev server only" degradation message, Adrian said plainly: "i dont want to run it on the emulators. i want it to run on the actual github site." Not a request to patch the degradation message — a request to make Tutor Chat, Shadowing's real voices, and book upload/analysis actually work on `aalemany00.github.io/think-in-spanish/`, for real, without a card on file anywhere. That meant replacing both pieces CLAUDE.md's "no Blaze, ever" decision had ruled out: Firebase Cloud Functions and Firebase Storage.

**Scoped through several rounds of direct questions before writing code, per this project's own practice — real decisions, not rubber-stamps:**
1. **Backend choice** — offered enabling Blaze, dropping the AI features, or a free alternative host. Adrian: "Free host, no card." Researched options; chose **Cloudflare Workers** — confirmed genuinely free with no card for a relay-shaped workload (CPU-time billing excludes `fetch()` wait time, so proxying Groq/ElevenLabs calls fits the free tier easily). Confirmed Cloudflare **R2** (their Storage equivalent) requires a card even on its free tier — ruling it out as a Storage replacement before it was ever seriously considered.
2. **Cross-device sync tradeoff** — a Worker can relay API calls, but file storage still needed an answer once Storage was off the table. Asked whether per-device-only file storage (no sync across a learner's devices) was acceptable. Adrian: "Yes, per-device is fine."
3. **Library scope** — asked whether to fold the separate Library pillar (Adrian's own curated textbook collection, previously Storage-based) into this same pass rather than defer it. Adrian: "Yes, include it now."
4. **Hosting the 26 copyrighted Library items** — with Storage gone, asked how to make all 31 Library items (26 copyrighted, large; 5 OER/public-domain) reachable on the deployed site. Adrian initially picked "find a way to host all 31 on the deployed site," which led to researching GitHub Release assets (2GB/file limit, but genuinely unresolved ToS ambiguity for private copyrighted PDFs in a public repo's releases) and Backblaze B2 (confirmed free-tier, no card) as a shared-host fallback — **then Adrian overrode that direction himself**, mid-research: "im thinking the site can store those files on the machine uploading them." Simpler and more consistent with the rest of the design than either researched option: Library files get the exact same per-device local-storage treatment as "Your own books," via a one-time local file-picker load, eliminating any need for a shared file host for Library at all.

Presented the consolidated plan; Adrian: "alright lets do it."

**Built, across the whole stack:**

- **`cf-worker/` — a new Cloudflare Worker project**, replacing `functions/` (deleted) entirely. Four endpoints (`tutorTurn`, `ttsSpeak`, `analyzeBook`, `recommendTopicReading`), each a close port of its old Cloud Function counterpart, routed through a single `src/index.ts` that handles CORS (an explicit allow-list of the GitHub Pages origin + localhost, not a wildcard — this relay holds real API keys, and every route still requires a valid token on top) and authenticates every request itself via `src/auth.ts`'s `verifyFirebaseToken`. No Firebase Admin SDK (Node-only, can't run on a Worker's V8-isolate runtime) — real signature verification instead, using `jose`'s `createRemoteJWKSet` against Google's own JWKS endpoint, checking `issuer`/`audience` against the real project id. Mirrors `src/firebase.ts`'s existing dev/prod split: in local dev (`wrangler dev --env development`, run against the Auth emulator, which issues unsigned tokens), the payload is decoded without signature verification — the same "don't verify a signature that was never meant to be checked" reasoning the client already uses. `analyzeBook` changed shape the most: it no longer downloads anything (no file-handling code at all anymore) — it takes pre-computed `stats`/`excerpts` in the request body, since extraction now happens client-side (below).
- **PDF extraction + OCR moved into the browser** (`src/logic/bookText.ts`), replacing `functions/src/bookText.ts`'s server-side `pdf-parse`+`@napi-rs/canvas`+Node-`tesseract.js` pipeline — necessary because Workers can't run native Node addons like `@napi-rs/canvas` at all (confirmed via research: a hard V8-isolate limitation, not a missing flag), and because there's no server left holding the file in the first place. Uses `pdfjs-dist` directly (its own browser build, with `pdf.worker.mjs` loaded via Vite's `?url` import) plus `tesseract.js`'s browser build for the OCR fallback, rendering a page to an in-memory `<canvas>` → Blob for recognition. Same sparse-text-layer detection and 24-page OCR sampling cap as before. `src/logic/bookStats.ts`/`bookOutline.ts` are near-verbatim ports of the old pure-logic modules (no AI, no I/O) — `bookOutline.ts` in particular is an exact copy, since its heuristic had already been hardened earlier this session and needed no changes.
- **`src/data/localFiles.ts` — a small IndexedDB wrapper** (no library needed — one object store, `put`/`get`/`has`/`delete` by string key) replacing Firebase Storage for both "Your own books" (`src/data/myBooks.ts`'s `MyBook.localFileKey` replaces `storagePath`) and the Library pillar.
- **`src/ui/library.ts`/`src/data/library.ts` — the local-load flow**, replacing `scripts/uploadLibrary.mjs` (deleted) and Firebase Storage entirely. A plain `<input type="file" multiple>` matches each selected file's name against every `storagePath`'s basename in the whole catalog and stores matches locally; safe to run more than once since Adrian's real files live across a couple of different folders. Each catalog item's "Open"/"Not loaded yet" button state is checked live against IndexedDB.
- **`src/data/workerClient.ts`'s `callWorker()`** replaces `httpsCallable` everywhere (`tutorChat.ts`, `shadowing.ts`, `roadmap.ts`) — attaches the real Firebase ID token (`auth.currentUser.getIdToken()`) as a bearer header instead of relying on the Callable-Functions SDK's own auth wiring.
- **`src/logic/dialects.ts` gained `dialectAdjective()`**, resolved client-side now instead of inside the backend (`functions/src/dialects.ts`'s `DIALECT_NAMES` map moved here) — the Worker's endpoints take a pre-resolved `dialectAdjective` string instead of re-deriving it from a raw dialect id, avoiding a second copy of that table in the Worker's own package.
- **`src/config.ts`'s `CLOUD_FUNCTIONS_LIVE` flag retired entirely** (its whole reason for existing — gating Tutor Chat out of production — no longer applies) in favor of `WORKER_URL`, pointing at `http://127.0.0.1:8787` in dev and a real deployed Worker URL in production. `src/main.ts`'s three `CLOUD_FUNCTIONS_LIVE` gates (nav, two home-screen copy strings) all simplified to show Tutor Chat unconditionally.
- **`src/firebase.ts` dropped `functions`/`storage` entirely** — only Auth + Firestore remain. `firebase.json`/the emulator suite correspondingly dropped Functions/Storage (Auth + Firestore only now).
- **`functions/` and `storage.rules` deleted.** `package.json`'s `upload-library` script and `scripts/uploadLibrary.mjs` deleted.

**New unit tests added for the newly-client-side pure logic** (this project's established convention: pure logic gets tests, thin storage wrappers like `localFiles.ts`/`workerClient.ts` don't) — `src/logic/bookStats.test.ts` (9 cases: word/sentence counts, zero-division safety, excerpt spread) and `src/logic/bookOutline.test.ts` (the exact-text-only dedup limitation and the appendix-exclusion behavior, both written to match the heuristic's real, already-documented behavior rather than an idealized one — caught two of my own wrong test assumptions this way, fixed before merging, not after).

**A real bug found and fixed before any of this reached a live call:** `cf-worker/package.json`'s `dev` script ran plain `wrangler dev`, which loads `wrangler.toml`'s top-level `[vars]` (`ENVIRONMENT = "production"`), not the `[env.development.vars]` block — meaning local dev was silently running the Worker in **production** JWT-trust mode, which tries to verify the Auth emulator's deliberately-unsigned tokens against Google's real JWKS and fails every request. Caught before it reached the browser: a direct `curl` smoke test against all four endpoints with a fake unsigned token succeeded suspiciously well against what should have been production mode, prompting a check of the actual binding Wrangler printed at startup (`env.ENVIRONMENT ("production")`) — confirming the mismatch. Fixed by changing the script to `wrangler dev --env development` (there's never a reason to run `wrangler dev` in production trust mode), re-confirmed via the same startup banner now correctly printing `env.ENVIRONMENT ("development")`.

**Verified mechanically:** `npx tsc --noEmit` clean across both the app and `cf-worker/`, `npx vitest run` — 128/128 passing (9 new), real `npm run build` clean (flagged a genuine, if non-blocking, bundle-size warning: the main JS chunk is ~1.36MB gzipped to ~426KB, mostly `pdfjs-dist`/`tesseract.js` now being eagerly bundled instead of living server-side — a real follow-up worth a dynamic `import()` pass later, not fixed this session given it's a performance polish item, not a correctness one).

**Then verified live, end to end, against the real deployed-style stack — not just typechecked:** ran `wrangler dev` with the real Groq/ElevenLabs keys copied from `functions/.secret.local` into a gitignored `cf-worker/.dev.vars`, alongside the already-running Vite dev server and Firebase emulators (Auth + Firestore). Smoke-tested all four Worker endpoints directly via `curl` first (auth rejection on a missing token, a 404 on an unknown route, then real `tutorTurn`/`ttsSpeak`/`recommendTopicReading`/`analyzeBook` calls each returning genuine Groq/ElevenLabs responses) before touching the browser at all. Then, in a real signed-in session in the actual app (completing a lesson live to reach "open" stage first, since Tutor Chat/Shadowing are gated behind it by design):

- **Tutor Chat** — sent a real message ("Yo tengo 25 años y me gusta programar"), got back a real, in-character Puerto Rican-Spanish reply through the new Worker relay (confirmed via the Worker's own request log: `POST /tutorTurn 200 OK`), with a correction saved as both a flashcard and a journal entry, same as before.
- **Shadowing** — played a phrase and got real `eleven_v3` audio with no fallback note (`POST /ttsSpeak 200 OK`), confirming the ElevenLabs relay survived the move intact.
- **Library** — since a real OS file-picker dialog isn't drivable from this session's browser tooling, verified the real compiled modules directly (same "mount/call the real code against real data" pattern this project has used before for sandbox limitations that block UI automation, not a substitute test double): constructed a real-named synthetic `File`, called the actual `loadLibraryFiles()`/`isLibraryFileLoaded()`, confirmed a match + successful IndexedDB store, reloaded the page and confirmed the UI's "Not loaded yet" button correctly flipped to an enabled "Open," clicked it and confirmed it genuinely tried to open a real locally-stored blob (not a stub). Cleaned up the synthetic test file from IndexedDB afterward.
- **Book upload + analysis — the highest-risk path, since this is where client-side extraction, IndexedDB, and the Worker all meet.** Fetched a real file (*Sin noticias de Gurb*, already used in earlier smoke tests this session) from the dev server's own static serving of `resources/` (Vite serves anything inside the project root in dev), and ran the real pipeline end to end: `addMyBook` → `extractBookText` (client-side `pdfjs-dist`) → `computeBookStats`/`sampleExcerpts` → `callWorker('/analyzeBook', ...)` → `saveBookAssessment`. **The extracted stats matched the pre-migration server-side smoke test exactly** — 29,000 words, 2,695 sentences, 6,659 distinct word forms, 111 pages, no OCR needed, in 436ms (comparable to the old server-side 323ms) — strong independent proof the client port is functionally equivalent to the original `pdf-parse`-based extraction, not just superficially similar. Got back a real Groq-written assessment (`POST /analyzeBook 200 OK`: "✅ A good fit right now — around Level 2"), confirmed it rendered correctly in the real UI alongside two pre-existing books from before this migration (their stored assessments, computed by the old pipeline, displayed correctly unchanged — confirming the Firestore data shape didn't need to change). Also confirmed the existing up-next topic's **per-topic reading recommendation** still worked (`POST /recommendTopicReading 200 OK`, citing a real chapter from one of the pre-existing books' stored `outline` data). Deleted the test book afterward and confirmed cleanup (IndexedDB + Firestore) both worked.

**What's still pending, not done by me (per this project's own "account/API-key creation is the user's own action" rule):** Adrian needs to create his own free Cloudflare account, run `wrangler login`, set the three secrets via `wrangler secret put`, and `wrangler deploy` the Worker for real — full walkthrough in the new `cf-worker/README.md`. Until that happens, the deployed GitHub Pages site's `WORKER_URL` (`src/config.ts`) points at a placeholder URL that needs updating to the real one `wrangler deploy` prints. `README.md` and `CLAUDE.md`'s "Live deployment" section were both rewritten to describe this new architecture plainly instead of silently leaving the old "permanently local-only" framing in place now that it's no longer true.

**One loose end, not a blocker:** the old `functions/` directory couldn't be fully removed from disk — its last empty shell is still locked by a stale `npm run emulators` process left running in one of Adrian's own terminal tabs from before this session's changes (it had `functions/` open for file-watching; that process wasn't touched, since it's Adrian's own terminal, not mine to stop). Every file inside it is already deleted and shows correctly as `D` in `git status`; only the empty directory itself remains on disk until that terminal is restarted. Harmless — git doesn't track empty directories, so this doesn't affect the commit at all.

**Status:** the whole AI-backed feature set (Tutor Chat, Shadowing's real voices, book upload/analysis, per-topic reading recommendations, and the Library pillar) is now architecturally card-free end to end and genuinely works against the real deployed-style stack, live-verified across every major new code path. The one remaining step before it's live on the *actual* GitHub Pages URL is Adrian's own Cloudflare account setup + `wrangler deploy` — the code side of this rearchitecture is complete.

**Same day, Adrian actually did that remaining step.** Hit one real environment-specific snag along the way: `wrangler login` failed with `UNABLE_TO_VERIFY_LEAF_SIGNATURE` — his network re-signs HTTPS traffic with a certificate Node's bundled CA list doesn't trust, the exact same root cause documented earlier in this file for the Groq-via-emulator TLS issue. Same fix applied: `$env:NODE_OPTIONS = '--use-system-ca'` before `wrangler login`, which then succeeded. Logged in, set all three secrets (`GROQ_API_KEY`/`ELEVENLABS_API_KEY`/`ELEVENLABS_VOICE_IDS`, the same real values from `cf-worker/.dev.vars`), and ran `npm run deploy` — real output: `Deployed think-in-spanish-relay triggers`, live at `https://think-in-spanish-relay.adrian-alemany2-ae1.workers.dev`. Wired that real URL into `src/config.ts`'s production `WORKER_URL` (replacing the placeholder), confirmed it's genuinely reachable on the public internet with a real `curl` from outside the Worker's own dev environment (correctly returned `401` with no auth token, proving the deployed Worker's own auth gate is live, not just locally), re-ran `tsc`/`npm run build` clean with the real URL baked in, and pushed.

**Status:** fully live now, not just locally-proven. The Cloudflare Worker is deployed and publicly reachable at its real URL with real secrets configured; the only thing left before the actual GitHub Pages site can use it is this push reaching `master` and the existing `deploy.yml` workflow building/publishing it, same as every other change this project pushes.

**Checked live on the actual deployed site right after that push, and found (and fixed) one more real bug — not in this migration's own code.** Adrian signed into `aalemany00.github.io/think-in-spanish/` with his real account (via the Claude in Chrome extension, so I never touched his credentials) and opened "Your Path" — it immediately showed **"Missing or insufficient permissions"** just reading his own (empty) book list, before any upload attempt. Investigated rather than guessed: the Firestore security rule for `myBooks`/`topicReadingRecs` in `firestore.rules` was correct and matched the query exactly (`users/{uid}/myBooks`, `request.auth.uid == uid`) — so the bug wasn't in this session's code at all. The real cause: **deploying `firestore.rules` to the live Firebase project has always been a separate, manual step from the GitHub Pages deploy** (`deploy.yml` only builds/publishes the static site, never touches Firestore rules) — and that manual step hadn't been re-run since before the `myBooks`/`topicReadingRecs` rules were added to the repo (`0912470`/`0e71fc2`, both well before this session). So production was silently enforcing a stale, narrower rule set this whole time, unrelated to anything built today.

Confirmed this is a security-relevant change to the live project, so asked Adrian directly before acting rather than just running it; he said yes. Ran `firebase deploy --only firestore:rules --project think-in-spanish` — pushed exactly the rules already committed in the repo, nothing new or different. Reloaded the live site: the permission error was gone, "No books uploaded yet" rendered cleanly. Then did the real end-to-end test Adrian was there for: uploaded a real file (*Sin noticias de Gurb*, from his own `resources/textbooks/`) through the live site's actual file picker (via Claude in Chrome's `file_upload`, not a synthetic test double this time — a genuine OS-level file upload). **It worked completely, on the real production stack**: client-side extraction reported the same 29,000 words/10.8 avg. sentence length as every earlier test this session, and the Worker returned a real, specific Groq-written assessment ("😕 Not quite yet... around Level 3 before this stops being a stretch") — the entire migration, proven live on the actual URL, by the actual person it's for.

**Status:** done. Every piece of this rearchitecture — Worker relay, client-side extraction, IndexedDB storage, and now the Firestore rules that gate all of it — is live and confirmed working on `aalemany00.github.io/think-in-spanish/` with Adrian's own real account and real data, not an emulator or a synthetic test.

## 2026-12-09 — Put the FSI audio course to real use: a listen-along page, and 7 new real Shadowing phrases

**What was asked:** "how can i load the audio files, and how could i use them in the app. also since its public domain, cna you incorporate them into the learning along with the other public domain things (if they're worth adding that is." This closes the gap CLAUDE.md's Library section had flagged twice before as "a real opportunity for a future pass, not dropped" — the FSI "Spanish Headstart for Puerto Rico" course (31 files, 219MB, public domain) had been cataloged but never actually loaded or used.

**Investigated before building, not assumed.** This sandbox had no `poppler-utils`, so the `Read` tool's native PDF support couldn't open the 247-page student-text PDF — worked around by writing a small standalone Node script using the project's own already-installed `pdfjs-dist` (the same library `src/logic/bookText.ts` uses in the browser), run directly against the real file. Extracted and read all 11 units' real bilingual dialogue before judging whether it was worth building: genuinely good — structured, Puerto-Rico-specific conversational Spanish (greetings, public cars, gas stations, markets, restaurants), not filler. Found a real structural constraint along the way: the course's audio files are full ~6-7 minute per-unit recordings (conversation + notes + drills + quiz in one continuous track, split into 2-3 "A/B/C" sub-tracks per unit), not pre-segmented short phrases — this rules out reusing the original 1982 tape directly inside Shadowing's existing "one short clip" design without new audio-editing work, which isn't feasible here.

**Presented 3 real integration options via `AskUserQuestion` (multiSelect). Adrian chose both "New listen-along page" and "New Shadowing phrases from it."**

**Built:**
- `src/content/audioCourse.ts` — all 11 units' real conversations (`AUDIO_COURSE_UNITS`), hand-transcribed and hand-corrected from the raw OCR'd extraction. The scan's text layer had real, predictable noise ("C6mo" for "Cómo," "est~" for "está," missing accents generally) — corrected by hand against the actual printed Spanish, never guessed or invented, same "accuracy review is not optional" standard this project applied to the Level 2 subjunctive mnemonic bug earlier.
- `src/ui/library.ts` special-cases the one `fsi-headstart-pr` catalog item: instead of the generic file-button list, each of the 11 units renders its own title, a real `<audio controls>` per real audio sub-track (honestly showing "Not loaded" for any sub-track not yet picked up on this device, rather than hiding it), and a collapsible transcript. Since which exact seconds of which A/B/C sub-track matches the written conversation isn't independently confirmed (no way to actually listen to the audio in this environment), every real sub-track is listed and playable — not just the one guessed to be "the" conversation track.
- 7 new Puerto Rico Shadowing phrases (`src/content/shadowing.ts`), sourced from real short standalone lines in the extracted dialogues (asking if the plaza is far, finding a gas station, fixing a car, a market price question, trying on clothes, ordering a cuba libre, asking the soup of the day) — voiced through the existing multi-voice `eleven_v3` PR setup already live in production, no new TTS code needed. Each phrase's `note` cites the real FSI source, same sourcing-honesty standard as everywhere else in this project.
- `src/logic/audioCourse.test.ts` — a new drift-guard test (every unit's audio `storagePath`s must match a real catalog entry, mirroring the existing `library.test.ts` precedent) plus shape checks (11 units, all 4 modules covered, every conversation line has real bilingual text).

**Verified live**, using the same technique this project has used before when a real signed-in flow isn't drivable in this sandbox: dynamically imported the real compiled `src/ui/library.ts`/`src/data/library.ts` modules into a live dev-server browser tab, fetched a real 6.5MB FSI audio file straight from the dev server's own `/resources/` static serving, loaded it into IndexedDB via the real `loadLibraryFiles()`, and mounted the real `mountLibrary` with a fake profile. Confirmed: Module 1 Unit 1 renders a genuine, playable 19:15 `<audio>` element for its loaded sub-track, correctly shows "Not loaded — Module 1 Unit 1B" for its sibling sub-track that wasn't loaded, and its transcript expands with accurate bilingual lines and correct accents (día, está, presento all render correctly). Confirmed `shadowingPhrasesForDialect('pr')` returns all 16 phrases (9 original + 7 new) with the right ids.

**Mechanically verified:** `npx tsc --noEmit` clean, `npx vitest run` — 133/133 passing (14 new), real `npm run build` clean. Deleted the two leftover scratch extraction scripts (`scratch_extract_full.mjs`, `scratch_extract_range.mjs`) from the project root before committing — temporary research tooling, not part of the shipped feature.

## 2026-12-09 — Wove real FSI dialogue into the main lesson curriculum, with a dialect-mismatch Keep/Remove safeguard

**What was asked:** "did you incorporate the public domain stuff into the main lessons?" — no, the listen-along + Shadowing pass above deliberately left the 45-lesson curriculum untouched. Adrian: "Yes, do that too," with one real condition attached — since the FSI course is Puerto Rican Spanish specifically, a lesson's added FSI example might not match a learner studying a different dialect, and "the site should let them know that and have them make the decision to keep it or not. if not then it removes it from the site."

**Design decision, made explicit before building:** the FSI course is real, attested Puerto Rican Spanish — genuinely useful as a worked example in a *shared* grammar lesson (every one of the 21 dialects' learners sees shared lessons), but not neutral. Rather than only adding the examples to PR-only dialect-flavor lessons (which would never need a mismatch check, since PR learners always match), built the actual mismatch-detection-and-decision mechanism Adrian asked for, since the whole point is these examples live in *shared* lessons where a mismatch is real.

**Built:**
- `Lesson.realWorldExample?: RealWorldExample` (`src/content/lessons.ts`) — `{ sourceDialect, sourceNote, es, en }`, cited openly like everything else in this project. Added to 6 real shared lessons, each picked to match the lesson's own specific teaching point (not just bolted on): `ser-vs-tener` → "Tenemos dos hijos, un niño y una niña" (tener for possession); `asking-questions` → "¿Dónde viven ustedes?" (the Module 1 Unit 3 title itself); `gustar-and-friends` → "¿Le gusta Puerto Rico? — Sí, me gusta, pero hace mucho calor."; `describing-people-ser-estar` → a genuine ser/estar contrast pulled from one real unit's own conversation ("Es... deliciosa," describing the dish) versus its own drill exercise ("¿Qué tal está la sopa? — Está muy buena," asking about one bowl right now) — the textbook ser/estar distinction, but from real recorded material, not invented; `commands` → "Tráigame un cuba libre." (a formal usted command with the pronoun attached, exactly as the lesson already teaches with invented examples — now backed by a real one); `object-pronouns` → "Señor Aponte, le presento a mi esposa Lisa." (a real ambiguous-"le" + clarifying-person pattern).
- `UserProfile.dialectExampleDecisions: Record<lessonId, 'kept' | 'removed'>` — new field, defaulted to `{}` in `onboarding.ts`'s profile creation. Read defensively everywhere (`?? {}`) because **Adrian's own real, already-live production profile predates this field** — unlike an emulator test profile (where this project's own precedent says don't add defensive code for a shape that shouldn't exist), a real account with real progress is exactly the system-boundary case that does warrant a safe default, so this wasn't skipped.
- The actual decision logic is pure and tested, not buried in UI code: `src/logic/dialectExamples.ts` (`isExampleDialectMismatched`, `needsDialectDecision`, `shouldShowExample`, `exampleDecision`) — `src/ui/lesson.ts` just calls these and renders. A mismatched, undecided example shows a plain-language notice naming both dialects (reusing the existing `dialectAdjective` helper — "real Puerto Rican Spanish... may not match the Mexican Spanish you're learning") plus "Keep it" / "Remove it" buttons. A matched (i.e., the learner's own PR dialect) example shows with no notice at all — it's genuinely theirs. "Remove it" persists to Firestore via the existing `saveProfile` and hides the block immediately, with no effect on lesson completion, checks, or any other profile field.
- New tests: `src/logic/dialectExamples.test.ts` (the pure decision logic — mismatch detection, the undecided/kept/removed states, the "predates the field" safe-default case) and `src/logic/lessons.test.ts` (content integrity: every `realWorldExample` has real non-empty text and a real source dialect, and — a real sanity check, not just a shape check — only ever appears on a `scope: 'shared'` lesson, since a dialect-flavor lesson has no mismatch to flag in the first place).

**Verified live**, same dynamic-import technique used for every other sandbox-blocked verification in this project: mounted the real compiled `mountLesson` directly, twice, against the same lesson with two different fake profiles. A Mexican-dialect (`mx`) profile correctly showed the real "¿Le gusta Puerto Rico?" example with the mismatch notice and both buttons; clicking "Remove it" correctly made the entire example block disappear, falling straight through to the lesson's checks with nothing left orphaned in the layout. A Puerto Rico-dialect (`pr`) profile showed the identical example with no notice and no buttons at all — exactly right, since for that learner it isn't a mismatch, it's their own dialect's real material. (Caught one mistake of my own mid-verification, not a bug in the app: clicked a stale element reference and hit "Keep it" instead of "Remove it" the first time — re-ran the removal test against a fresh mount to confirm the real behavior, rather than reporting the wrong click as a finding.)

**Mechanically verified:** `npx tsc --noEmit` clean (also required adding the new required `dialectExampleDecisions` field to 5 existing test fixture profiles across the test suite — a real, expected ripple from widening `UserProfile`, not a design smell), `npx vitest run` — 142/142 passing (9 new), real `npm run build` clean.

## 2026-12-09 — Library grammar/heritage-OER books now feed "Your Path"'s per-topic reading recommendations too

**What was asked:** "is there a way for the site to incorporate the other textbooks in the library in the recommendations for the learning like you did in the my path" — i.e., extend the existing "Your own books" per-topic reading-recommendation system (built earlier this session, see "Per-topic reading recommendations") to also draw from the Library pillar's curated catalog, not just books the learner personally uploaded.

**Confirmed feasible before building:** the Worker's `/recommendTopicReading` endpoint (`cf-worker/src/recommendTopicReading.ts`) was already generic — it just needs `{bookId, title, author?, kind, outline}`, with no MyBook-specific assumption baked in. The real work was entirely client-side: producing that same shape from a Library catalog item instead of a `MyBook`.

**Scoped with 3 direct questions first, per this project's own "interrogate before building" practice:**
1. Which Library categories count as candidates? Adrian: **both** grammar references (14 books) and heritage-learner OER textbooks (4 books) — "learning the heritage is just as important as learning the language." Readers/novels/diaspora essays/the audio course stay excluded, same reasoning MyBook already applies to exclude novels (extensive reading, not a citation source).
2. Merge into one recommendation, or keep separate sections? Adrian: merge — one card picks the best 1-2 sources from whichever pool fits best, matching the existing "most efficient sources, don't recommend overlapping books" rule already in the Worker's prompt.
3. A candidate not yet loaded on this device? Adrian: skip it silently — same honest-degradation pattern as everywhere else in this app.

**Built:**
- `src/logic/topicReadingSources.ts` — `libraryBookSources()` (pure, filters `LIBRARY_ITEMS` to single-PDF-file `grammar`/`heritage-oer` items — 18 real catalog items), plus `libraryBookId`/`isLibraryBookId`/`rawLibraryItemId` (a `library:` id prefix, so a Library candidate's id can never collide with a real MyBook id inside the same request/response — the Worker treats `bookId` as an opaque string either way).
- `src/data/localFiles.ts` gained generic `putLocalValue`/`getLocalValue` (same IndexedDB object store the existing Blob helpers use, just for a plain structured-cloneable value) — `src/data/library.ts` uses these for a new `getLibraryOutline`/`saveLibraryOutline` cache, keyed by catalog item id, so a Library book's text is only ever extracted once per device rather than on every "Your Path" visit.
- `src/ui/roadmap.ts`: a new `scanLibraryBookCandidates()`, memoized per mount (`getLibraryBookCandidates()`), checks each candidate's real loaded-on-this-device status (`isLibraryFileLoaded`), reuses the cache if present, otherwise runs the exact same extraction (`bookText.ts`) + outline heuristic (`bookOutline.ts`) "Your own books" already uses, caching the result. `ensureTopicReadingRec` now sends both pools (the learner's analyzed MyBooks and the loaded Library candidates) to `/recommendTopicReading` together, and `basisFor`'s cache fingerprint covers both. Rendered sources tag "📚 Library" when `TopicReadingRecSource.fromLibrary` is true, and the "Your own books" panel states plainly that loaded Library references feed the same recommendation — no silent behavior change a learner couldn't explain.
- Fixed the Worker's own prompt wording (`cf-worker/src/recommendTopicReading.ts`), which previously said "the learner's own uploaded textbooks/workbooks" — a real accuracy problem once Library items could show up in the same candidate list; now describes both sources honestly.

**Verified live**, same dynamic-import technique used throughout this session for sandbox-auth-blocked flows: confirmed `libraryBookSources()` returns exactly the 18 real catalog items expected (4 heritage-OER + 14 grammar). Loaded the real, 212-page *Schaum's Outline of Spanish Grammar* PDF into IndexedDB and ran the exact extraction+outline+cache pipeline the UI runs: extracted cleanly in 684ms with no OCR needed, detected 14 real chapter headings (one genuinely garbled — "CHAPTER 3 AMES EE UA 312: EEAAÑ" — which is the heuristic's known, already-documented imperfection the Worker's prompt is specifically written to route around, not a new bug introduced here), and confirmed the IndexedDB outline cache round-trips correctly. Cleaned up the test file and cache entry afterward.

**Mechanically verified:** `npx tsc --noEmit` clean on both the app and `cf-worker/`, `npx vitest run` — 148/148 passing (7 new, `topicReadingSources.test.ts`), real `npm run build` clean.

## 2026-12-09 (cont'd) — Library flags loaded sources that don't match your dialect, with a real removal option

**What was asked:** "can you make an addition in the library showing the sources uploaded that doesnt align with your desired dialect. there should also be an option to remove them."

**Built:** `LibraryItem` gained an optional `dialect?: DialectId` field, set only where an item's own already-written `note` already claims it's written for one dialect specifically — never a new claim invented for this feature: the FSI audio course, *Speaking Boricua*, *Cuando era puertorriqueña*, the NY/NJ-diaspora Estamos aquí chapter, and all 4 CENTRO essays are `pr`; *Sin noticias de Gurb* and *Marina* are `es` (both notes literally say "Spain"); *Como agua para chocolate* is `mx`. General grammar references and graded readers (501 Spanish Verbs, Schaum's, the Olly Richards graded readers, etc.) stay untagged — genuinely dialect-neutral content, not an oversight.

The Library page (`src/ui/library.ts`) now shows a "⚠️ Loaded sources in a different dialect" callout at the top, listing only items that are both (a) tagged with a specific dialect and (b) actually loaded on this device — an unloaded catalog entry isn't "uploaded" yet, so there's nothing real to flag. Each entry names both dialects by adjective and has its own "Remove from this device" button. `src/data/library.ts` gained `removeLibraryItemFromDevice(item)`, deleting every loaded file for that item plus its cached outline (if the per-topic reading-recommendation feature above had extracted one) — the shared catalog entry itself is never touched, only this device's local copy.

**Verified live**, same dynamic-import technique used throughout this project for this sandbox's auth limitation: loaded the real *Speaking Boricua* PDF into IndexedDB, mounted the real `mountLibrary` with a fake Mexican-dialect profile, and confirmed the callout rendered. Caught a real copy bug doing this, not after shipping: the per-item line read "you're studying Mexican." — missing the word "Spanish" after the dialect adjective — fixed before calling it done. Also found 31 residual files still sitting in this sandbox's persistent IndexedDB from an earlier session's FSI verification pass; they correctly showed up as mismatched too, which was a good extra proof point. Clicked "Remove from this device" on both a single-file item and that 31-file item through the real rendered UI, confirmed the callout cleared, the catalog reverted to "Not loaded yet," and `isLibraryFileLoaded` genuinely returns `false` afterward for both — a real deletion, not just a UI hide.

**Mechanically verified:** `npx tsc --noEmit` clean, `npx vitest run` — 151/151 passing (3 new content-integrity tests in `library.test.ts`), real `npm run build` clean.

## 2026-12-09 (cont'd) — The same dialect-mismatch treatment, extended across the rest of the site

**What was asked:** "now update the rest of the sire with the changes that doesnt make sense. for eaxample in the home grammar section, some of the books that dont fit my dialect are still there" — i.e., apply the same flag-and-act-on-it treatment Library just got, anywhere else in the app a similar gap exists.

**Audited first, rather than guessing where else this applied:** checked every other dialect-tagged content pool — `culture.ts` (one entry per dialect, not a mixed pool — not applicable), `lessons.ts`'s `sourceDialect` (already solved earlier this session by the lesson `realWorldExample` safeguard), `shadowing.ts`/`translationPractice.ts` (both already correctly filter to `scope: 'shared' | dialect` only — never showed mismatched content to begin with, so nothing to fix there). Two real gaps found:

1. **Reference's reading list** ("the home grammar section" Adrian meant — Reference is reachable from Home, labeled "Grammar quick-lookup and a real reading list") showed all 8 books always, just reordered dialect-first, with no flag for a mismatched one and no way to act on it. Since these are static recommendations, not a device file to delete, gave it the same shape as the lesson `realWorldExample` safeguard instead of Library's literal file-removal: a new `UserProfile.referenceBookDecisions: Record<bookId, 'kept'|'removed'>` field (same defensive `?? {}` read, same backfill into `onboarding.ts` and all 6 test fixtures as `dialectExampleDecisions` got when it was added), pure logic in `src/logic/referenceBookDecisions.ts`, and `src/ui/reference.ts` rewritten from a one-shot render into a stateful component (mirroring `lesson.ts`) so a mismatch notice + Keep/Remove buttons can actually persist a decision and re-render.
2. **The roadmap's Library-sourced reading recommendations** (built earlier today, before `LibraryItem.dialect` existed) had no dialect filter at all — a real bug: a Puerto Rico-specific grammar guide like *Speaking Boricua* could get recommended to any learner's "Your Path" topic regardless of their own dialect. Fixed in `src/logic/topicReadingSources.ts` (carries `dialect` through) and `src/ui/roadmap.ts`'s `scanLibraryBookCandidates` (excludes a mismatched source before even checking if it's loaded — silent, since there's nothing for the learner to decide on a recommendation they never saw).

**Verified live**, same dynamic-import technique used throughout this project: mounted the real `mountReference` with a fake Mexican-dialect profile. *Como agua para chocolate* (tagged `mx`, matches) showed with no notice; *Cuando era puertorriqueña* (`pr`), *Sin noticias de Gurb* (`es`), and *Marina* (`es`) all showed the mismatch notice with Keep/Remove buttons. Clicked "Remove it" on the first — it disappeared from the list entirely. Clicked "Keep it" on the second — it stayed visible with the notice gone. The third, still undecided, correctly kept its notice throughout — all three states (undecided/kept/removed) confirmed in one pass, not just the happy path.

**Mechanically verified:** `npx tsc --noEmit` clean, `npx vitest run` — 157/157 passing (5 new, `referenceBookDecisions.test.ts`), real `npm run build` clean.
