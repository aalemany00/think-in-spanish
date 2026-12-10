# Think in Spanish

TCSS 490 extra artifact ("Build another artifact," same bar as an assigned
one — portfolio card + reflection, submitted to a Canvas "Extra Artifact"
slot by Sun Dec 13). A Spanish-learning site for Adrian, built to be usable
by other people too (same multi-user shape as `upkeep`): reading, writing,
and speaking practice, a dialect picker covering every Spanish-speaking
country, and a toggleable AI tutor. Adrian's own goal: he took HS-through-
college Spanish and can read/write some and knows vocab, but "can never
seem to get a conversation going" and wants to **think in Spanish instead of
translating**, plus learn the Puerto Rican Spanish his family speaks well
enough to talk with them. A second, personal-only career/job-search
artifact is planned for later — not this one.

## Design principles (from research done before writing any code)

- **Output-first, not input-only.** Heritage/returning learners' comprehension
  usually outruns production, and the gap doesn't close on its own —
  practitioner sources agree comprehension doesn't automatically transfer to
  speaking; it needs explicit, speaking-focused tasks. A 2025 Frontiers in
  Psychology critique also argues pure comprehensible-input ("i+1") is
  "conceptually flawed, empirically outdated, and practically insufficient."
  So every lesson here ends in a forced production step (say it out loud,
  write it, answer in Spanish) — comprehension exercises are a warm-up, never
  the whole lesson.
- **Spaced repetition built from Adrian's own mistakes, not generic decks.**
  The spacing effect (Ebbinghaus, 1885) is the most replicated finding of the
  three techniques researched. The practical refinement that matters: cards
  built from a learner's own recent errors/attempts beat random word lists —
  "the 20 phrases you got wrong this week" beats "200 unrelated words." So
  the SRS deck is populated automatically from tutor-chat corrections and
  writing-feedback flags, not a static pre-made vocab list.
- **Shadowing for pronunciation/accent**, especially for the Puerto Rican
  features Adrian actually wants (see Dialects below): listen to a short
  clip, repeat it, compare. The `echo-loop` open-source project's sequence
  (blind listen → intensive listen → shadow → retell → spaced review) is the
  reference shape for a lesson flow, adapted rather than copied.
- **Dialect-aware content, not one neutral Spanish.** Mexican Spanish gets
  the deepest default content library (most freely available learner
  resources/media), but Puerto Rican is a first-class, fully-built option
  from the start since it's Adrian's actual motivation — not a reskin bolted
  on later. Known PR features to design around (sourced from general/learner
  references, flagged for a closer academic check — e.g. John Lipski's work
  — before being stated to users as fact): intervocalic /d/ dropping
  (hablado → hablao), weakened/aspirated or dropped final /s/, syllable-final
  r pronounced as l, softer j/g, and vocabulary mixing Taíno + English loans
  (zafacón, guagua, jugo de china, jevo/jeva).

## Dialect coverage

Adrian wants every Spanish-speaking country represented, not just the
original three — `src/logic/dialects.ts` is the single source of truth: all
21 (the 20 countries where Spanish is official, plus Puerto Rico as its own
well-documented dialect region). Content is **not** built equally deep for
all 21 (`CONTENT_TIER` in that file) — building 21 full bespoke curricula
solo in a class project isn't realistic, and pretending otherwise would be
the opposite of "research-backed":

- **Deep** (full lesson/culture content): Puerto Rico (Adrian's actual
  goal), Mexico (broadest free learner-resource availability), Spain (the
  classic reference dialect most courses teach).
- **Light** (shared core curriculum + a real, researched pronunciation/
  vocabulary note set + its own accent color — not a placeholder, but not a
  from-scratch curriculum either): the other 18. Promoting one to "deep"
  later is a content addition, not a re-architecture — the dialect picker,
  theming, and data model already treat all 21 identically.
- The Cloud Function's tutor prompt (`functions/src/dialects.ts`) names the
  learner's actual dialect by adjective (e.g. "Chilean Spanish") for all 21,
  even "light" ones, so the tutor still responds in roughly the right
  register — it just isn't backed by a dedicated lesson library yet.

## Culture, not just language

Adrian wants this to double as a Spanish-appreciation site, not only a drill
tool: common phrases with their meaning, and real history behind why each
dialect sounds the way it does (e.g. Puerto Rican Spanish's Andalusian/
Canary Islander roots, African influence, and the 1902–1948 English-medium
school policy that left English loanwords sitting next to Taíno-derived
vocabulary). A "Culture" section sits alongside the lesson/tutor/SRS
content, and its content gets the same research-before-publishing treatment
as the dialect pronunciation notes above — no invented history, missing
facts become placeholders, not guesses.

## AI tutor: provider choice

Needed something free (course-provided Claude access covers Claude Code
only, not the API — see root `COURSE_GUIDE.md`) but good enough not to
undercut the tutoring. Two real options, tested as far as a login wall
allowed (both Groq's and Google's hosted chat demos require signing in to
actually send a message, and creating third-party accounts is Adrian's own
action, not something done for him — see "Setup" below) — so the comparison
leans on a dedicated third-party benchmark instead:
[Artificial Analysis' Spanish-language model benchmark](https://artificialanalysis.ai/models/multilingual/spanish).

- **Groq (`openai/gpt-oss-120b`) — chosen default.** Scores 87/100 on that
  Spanish-language index (top models: Gemini 3.1 Pro / Claude Opus 4.6 at
  94), beating several paid frontier models (Llama 4 Maverick 85), and is
  the fastest model on the whole board (205 output tok/s — matters for a
  chat that should feel like a real conversation, not a wait). Groq's free
  tier has published, concrete limits (~30 req/min, 1,000 req/day) and Groq
  says it keeps no inference data by default — the better privacy fit for
  "accounts + maximum security so people feel safe being honest."
- **Gemini (Flash) — optional, opt-in only.** Tested best-in-class on
  Spanish in the same benchmark (Gemini 3 Flash scored 94), but Google's
  free tier terms allow using free-tier prompts to improve their products —
  a real conflict with the honesty/privacy goal. Build the tutor
  provider-agnostic so this can be added later as an explicit, clearly
  labeled opt-in ("higher-quality cloud model — Google may use these
  messages"), off by default.

## Shadowing voice: provider choice

Browser `SpeechSynthesis` (the zero-setup option) is genuinely robotic and
has no Puerto Rican accent option — Adrian's own assessment after hearing
it, not a guess. Checked whether a real accented option exists at all
before picking a fix: ElevenLabs' Voice Library has an actual Caribbean/
Puerto Rican Spanish category (not just generic "Latin American"), with a
real, if small, free tier (10,000 credits/month, no commercial-use
license). Chosen over browser TTS as the primary voice; browser TTS stays
as an automatic fallback (with a visible on-screen note, never silent)
if no key is configured yet or a request fails — shadowing still works
either way, it just sounds worse without the real key.

**One voice per dialect, not one voice for everything** — "every dialect
should have their own person" (Adrian's own words), so a Mexican-dialect
phrase is voiced by an actual Mexican-accented voice, not whatever single
voice happened to get configured first. `ELEVENLABS_VOICE_IDS`
(`functions/src/tts.ts`) is one secret holding a JSON map
`{dialectId: voiceId}` rather than 21 separate secrets. Dialects without a
voice yet simply aren't in the map — that degrades to the same honest
browser-TTS fallback, not an error, so coverage can be built up one dialect
at a time rather than needing all 21 before anything works. Some dialects
(Equatorial Guinea especially) may have no real accent-specific voice
available in ElevenLabs' library at all — if so, that one stays on the
fallback indefinitely rather than being quietly mislabeled with a
different country's accent.

## Stack

- Vite + TypeScript, no UI framework (same "plain code, static-buildable"
  spirit as `upkeep`/`artifact-2`, with types added this time specifically
  to cut bugs given how much more state this app carries — onboarding,
  dialect switching, SRS scheduling, chat). Builds to static files,
  deployable on GitHub Pages like the other artifacts.
- Firebase Auth + Firestore for accounts and sync (same proven pattern as
  `upkeep`/`artifact-2`/`artifact-3`), with Firestore security rules locking
  every user to only their own documents — the actual mechanism behind
  "maximum security," not just a claim.
- A small Firebase Cloud Function as a thin proxy to the Groq API, so the
  API key never ships to the browser. This is the "small backend" Adrian
  said he doesn't mind having.
- No paid AI API. Account/API-key creation for any third-party service
  (Firebase project, Groq API key, Google AI Studio key if Gemini mode gets
  added) is Adrian's own action, not something done for him.

## Where the AI is (what it owns vs. what plain code checks)

- **What the model owns:** the tutor's actual conversation turns (replies,
  corrections, explaining *why* something was wrong) and generating the
  SRS card text/examples from a flagged mistake.
- **What plain code checks:** the spaced-repetition scheduling algorithm
  itself (when a card comes due) is deterministic, not left to the model —
  same boundary `upkeep` draws between its progression engine and its coach
  note. Account security (Firestore rules), dialect content selection, and
  onboarding logic are plain code too. The model never decides who can see
  whose data. The tutor's response is also validated before anything is
  trusted from it (`functions/src/index.ts` `parseModelResponse`): it must
  return a `{reply, corrections}` JSON object, and any `corrections` entry
  missing a real `front`/`back` string is silently dropped rather than
  written to Firestore — a malformed model response degrades to "no
  flashcards this turn," never a broken card or a crashed turn.

## Working with Adrian

- Interrogate before building (per the course's own AI-use guidance) —
  ask one focused round of questions before writing code for a new feature
  area, rather than guessing.
- Batch changes rather than many tiny round trips.
- Keep `LOG.md` current — what was asked, decided, and abandoned — as we go
  (course requirement for every artifact). Never ghost-write Adrian's
  reflections or "where the AI misread me" notes for the portfolio card —
  those are his words; help with wording he's stuck on, don't invent them.
- No paid services, no API keys committed to the repo.

## Status

See `LOG.md`. Sign-up/sign-in UI and the auth→onboarding→home routing are
built (`src/ui/auth.ts`, `src/main.ts`) and **fully verified live** against
the real Firebase emulators (run on Adrian's own machine, via the Terminal
panel, after the earlier in-sandbox Java/Firestore limitation turned out to
be specific to this session's Bash sandbox, not his machine): sign up →
onboarding → profile saved to Firestore → home screen → sign out → sign
back in → the same saved profile loads, no onboarding repeat. That run also
caught a real bug — `setDoc` rejected the profile whenever an optional
field (`motivationOther`/`goalOther`/`struggleOther`) was `undefined`,
which is the normal case whenever "other" isn't picked. Fixed by
initializing Firestore with `ignoreUndefinedProperties: true`
(`src/firebase.ts`). Flashcards (`src/ui/flashcards.ts`) are built and
**verified live**: add a card, it shows due immediately, grading it
("Again"/"Hard"/"Good"/"Easy") reschedules it via the SM-2 logic and it
correctly drops out of the due queue — tested both the pass and fail
grading paths against the real Firestore emulator. Cards are also now
created automatically from the tutor chat (next entry) — manual add
(`CardSource: 'manual'`) still exists for anything the tutor doesn't catch.

**The AI tutor chat is built and verified live with a real Groq key**
(`src/ui/tutorChat.ts`, `functions/src/index.ts`): sent a message, got back
a real `gpt-oss-120b` reply — in Puerto Rican-appropriate Spanish (it
suggested *mofongo*, unprompted), with a gentle grammar correction, exactly
matching the system prompt design — and confirmed the conversation survives
a reload (persisted to Firestore both ways). The prompt is personalized
with the learner's self-assessed level and top struggles, not generic.
Hit and fixed a real local-dev-only issue along the way: this network
re-signs HTTPS traffic in a way Node's bundled CA list doesn't trust, so
the Functions emulator needs `NODE_OPTIONS=--use-system-ca` to reach Groq
at all locally (documented in README; shouldn't affect a real deployment,
since Firebase's own servers aren't behind this kind of network).

**Tutor mistakes now become flashcards automatically**, the thing the SRS
design was always meant to do (see "Spaced repetition built from mistakes"
above). `tutorTurn` returns structured `{reply, corrections}` JSON instead
of free-form prose, each correction becomes one SRS card via the same
`createCardFromMistake` path manual cards use. Verified live: a message
with a real `ser`/`tener` age mistake ("yo soy 20 años") produced two
accurate cards (the `tener`-for-age rule, and a separate `años`-needs-ñ
spelling note) that showed up due immediately and graded/rescheduled
correctly in Flashcards.

**Lesson content is real and wired into the adaptive home screen**
(`src/content/lessons.ts`, `src/logic/curriculum.ts`, `src/ui/lesson.ts`):
**14 lessons** — 12 shared grammar lessons taking a false-beginner/returning
heritage learner from "ser vs. tener" through question words, the common
irregulars (ir/querer/poder), gustar, family vocab + possessives, ser/estar
for description, both past tenses (preterite vs. imperfect — the classic
heritage-learner gap), the ir-a future, reflexive daily-routine verbs, and
a capstone ordering-food/small-talk scenario, plus 2 Puerto Rico
dialect-flavor lessons (greetings/vocab, and recognizing PR pronunciation
patterns like dropped intervocalic /d/, weakened final /s/, and r→l — same
"needs a closer academic check" sourcing caveat as the Culture content).
The present-tense lesson deliberately skips vosotros since Adrian's own
dialect doesn't use it — a dialect-aware choice, not an oversight. Every
lesson ends in a forced-production textarea — the "Complete lesson" button
is disabled until you've actually written something, not just read.
Completing a lesson calls the same `applyProgressEvent`/`computeStage`
logic every other progress event uses, so it can flip guided → open —
**verified live, walking through the entire 14-lesson sequence end to
end**: starting as "intermediate" (seed score 35), completing the first
lesson left the learner at 39 and still guided; completing the second
pushed it to 43 and the home screen re-rendered itself into the open
dashboard layout on the spot, with no reload needed, and the change
survived a reload afterward. Continued through all 14 lessons (rendering,
Spanish content, and the completion flow checked on every one, not
sampled) to a clean "no lessons due" end state. The home screen itself now
actually implements the "strict early, free later" principle from the
original design-direction artifact — guided mode shows one lesson card as
the only real call to action, open mode shows Lessons/Tutor
chat/Flashcards as equal choices — instead of being a mockup.

**Shadowing is built** (`src/ui/shadowing.ts`, `src/content/shadowing.ts`,
`functions/src/tts.ts`): listen (real ElevenLabs voice if a key/voice id
are configured, browser TTS with a visible fallback note otherwise) →
reveal the text/translation → record yourself → compare by playing both
back → mark complete, same forced-production gate as lessons (can't
complete without an actual recording). 9 phrases (5 shared, 4 Puerto
Rico-flavored, reusing vocabulary from earlier lessons: guagua, zafacón,
jugo de china). Completing one feeds the same `applyProgressEvent`/
`computeStage` stage system as lessons, via a new `shadowing_completed`
event (worth slightly less than a lesson — a shorter activity).
**Verified as far as this environment allows**: TTS-play trigger, the
reveal step, and the recording flow's error handling all checked live —
clicking record genuinely attempts `getUserMedia` and the Browser pane's
own mic-access block surfaced the exact graceful error message the code
is supposed to show, not a crash. Actually recording audio, playing it
back, and the full completion write couldn't be verified here (no real
microphone in this sandbox) — the completion/stage-update code is the
same pattern as `completeLesson`, already proven live elsewhere, plus unit
tests, but that's inference, not a live proof of this specific path.

**Real ElevenLabs voices are now configured for all 3 deep-tier dialects**
(`es`, `mx`, `pr`) — Adrian already had several Spanish-accented voices
added to his ElevenLabs account from earlier browsing; rather than adding a
brand-new one per dialect, picked one already-added voice per dialect best
matching the accent (Emilio for `es`, Silverio for `mx`, Danny for `pr`),
created a new restricted API key (Text-to-Speech access only, named
`think-in-spanish`) via the Claude-in-Chrome extension against Adrian's real
ElevenLabs account, and wrote both the key and the
`{dialectId: voiceId}` map into `functions/.secret.local`. The other 18
("light" tier) dialects have no dedicated voice in Adrian's account yet —
ElevenLabs' library didn't surface a convincing accent-specific voice for
them in a first pass, so they still fall back to browser TTS, same as
before. **Verified live, and found a real blocker**: once the emulators were
restarted with the new secrets, clicking "Play phrase" for the `pr` voice
correctly fell back to browser TTS with the visible note — exactly the
designed behavior — but the *reason* it fell back is new information:
ElevenLabs returned `402 payment_required` /
`paid_plan_required`: **"Free users cannot use library voices via the API.
Please upgrade your subscription to use this voice."** This isn't a bug in
`ELEVENLABS_VOICE_IDS`/`tts.ts` — it's a real ElevenLabs platform
restriction, confirmed independently: their own
[Voices docs](https://elevenlabs.io/docs/overview/capabilities/voices) and
[API pricing page](https://elevenlabs.io/pricing/api) both state that
Voice Library (shared/community) voices are API-callable only on a paid
plan, even once added to "My Voices" — free-tier API access is limited to
ElevenLabs' own ~22 premade voices and voices Adrian creates himself
(Instant Voice Clone, Professional Clone, or Voice Design). Emilio/
Silverio/Danny are all Voice Library voices, so **none of the 3 configured
voices can actually be used on the free tier as currently set up** — the
fallback path (browser TTS) is the only one that works right now, and it
is working correctly. This changes the real options, not just a detail:
(1) pay for an ElevenLabs plan to unlock Voice Library API access, (2) use
ElevenLabs' **Voice Design** feature instead — designed voices are
API-callable on free tier, so a text-prompted "warm, friendly, Puerto
Rican-accented man" voice would work without paying, (3) accept the
honest browser-TTS fallback as the real shadowing voice for now.

**Adrian chose Voice Design.** Designed one free-tier-API-callable voice
per deep-tier dialect with ElevenLabs' Voice Design tool (a text prompt +
a Spanish preview line, not an existing Library pick): **Rodrigo**
(`es`, Peninsular Spanish, confident/professional male), **Valentina**
(`mx`, warm/upbeat female), **Pedro** (`pr`, warm/friendly male, Caribbean
cadence). `ELEVENLABS_VOICE_IDS` now points at these 3 designed voice ids
instead of the earlier Voice Library picks (Emilio/Silverio/Danny, which
stay unusable on free tier). `functions/` rebuilt; emulator restart +
live re-verification of "Play phrase" with the new ids is still pending.

**Real constraint discovered, not yet resolved: Adrian then asked for
multiple distinct voices per dialect** (so it isn't always the same
person) instead of one. Voice Design's free tier caps creation at **3
voices total, ever** — confirmed live: right after saving the 3rd
(Rodrigo), the Voice Design card in "Voice Creation" switched from
"Create new" to "Upgrade to create." So the 3 slots used are already
spent on 1-per-dialect for the 3 deep-tier dialects; there is no free way
to design additional ones right now. Real options, not decided yet: (1)
pay to unlock more Voice Design generations, (2) mix in ElevenLabs'
~22 free premade voices (English-labeled, no real Spanish accent, but
API-usable and at least a different "person") as a second/third voice
per dialect, accepting the accent tradeoff, (3) leave it at one real
voice per dialect for now and revisit if Adrian upgrades later.

**Adrian chose option 2.** `ELEVENLABS_VOICE_IDS` now maps each deep-tier
dialect to an *array* of voice ids, not just one:
`es` → [Rodrigo (designed), Bella, Roger], `mx` → [Valentina (designed),
Sarah, Laura], `pr` → [Pedro (designed), Charlie, George] — one real
accented voice plus two free premade voices per dialect, all 9 distinct
so no voice repeats across dialects. `functions/src/tts.ts`'s
`parseVoiceMap` accepts either a single id or an array per dialect
(backward compatible), and a new `pickVoiceId` picks which one plays by
hashing the phrase's own text — deterministic per phrase (so the
client's existing `phraseId:dialect` audio cache stays correct, a given
phrase doesn't change voice on replay) while different phrases spread
across the dialect's voices, so a learner genuinely hears more than one
person. **Verified live**, and found and fixed a real quality problem before
calling it done: with the emulators restarted and the array-shaped
secret loaded, shadowing's "Play phrase" for `pr` returned real audio
(200, no fallback note) — the multi-voice setup works. But the first
selection approach (hashing the phrase's Spanish text) was checked
against the actual 9-phrase `pr` content in a standalone script and
turned out lumpy by chance — 6 of 9 phrases landed on the same voice,
one voice never got picked at all. That would have technically satisfied
"not always the same person" while still mostly failing Adrian's actual
ask. Fixed by having the client (`src/ui/shadowing.ts`) send the
phrase's round-robin position within its own dialect's phrase list
(`phraseIndex`), and `pickVoiceId` (`functions/src/tts.ts`) uses
`index % voiceCount` when given an index — a guaranteed even spread
(verified: a perfect 3/3/3 split across the 9 `pr` phrases) instead of
hash luck. Falls back to the old text-hash approach when no index is
given, for any future caller (e.g. a tutor-chat read-aloud) that doesn't
track one. Re-verified live after this fix: "Play phrase" still returns
real audio (200, no fallback) with `phraseIndex` wired through.

**Then Adrian listened to all 9 and said they sound robotic — a real
quality problem, not a false alarm.** Investigated rather than guessed:
`functions/src/tts.ts` was calling ElevenLabs with no `voice_settings` at
all, so every voice used flat defaults, which tends toward monotone
delivery. Generated the *same* phrase through the *same* voice (Pedro)
four different ways — (A) current setup, (B) `eleven_multilingual_v2`
with tuned `voice_settings` (lower stability, added style), (C)
`eleven_v3` (ElevenLabs' newer, more expressive model), (D)
`eleven_turbo_v2_5` with the same tuning as B — played all four for
Adrian through the Browser pane (temporarily copied into
`public/voice-samples/`, served by the real dev server so playback
actually reaches his speakers; removed again afterward, never
committed). **Adrian picked (C), eleven_v3.** Switched
`ELEVENLABS_MODEL` in `tts.ts` from `eleven_multilingual_v2` to
`eleven_v3` — confirmed via ElevenLabs' pricing page that v3 costs the
same 1 credit/character as multilingual_v2, so this isn't a free-tier
budget tradeoff. Rebuilt and **re-verified live**: shadowing's "Play
phrase" still returns real audio (200, no fallback) with the new model.

**The Culture pillar is built** (`src/content/culture.ts`,
`src/logic/culture.ts`, `src/ui/culture.ts`): real, researched history +
common phrases for the 3 deep-tier dialects (Spain, Mexico, Puerto
Rico) — the scope Adrian chose when asked (deep tier only, matching the
existing lessons/shadowing precedent, over spreading thin "light" notes
across all 21). "Light engagement" per Adrian's own choice: read the
history and phrases, write one short reflection, "Mark complete" gated
on having written something (same forced-production-lite gate as
lessons/shadowing, just a smaller ask) — counts toward
`proficiencyScore` via a new `culture_completed` event (2 points,
between shadowing's 3 and a review's 1, since it's reading + a single
line rather than a full production task). Each entry lists its sources
openly (collapsed by default) so the research can actually be checked,
not just claimed. A light-tier dialect with no entry gets an honest
"no researched content yet" message, never a guess dressed up as one —
same pattern as a dialect missing a shadowing voice.

**Verified live**: completed Mexico's Culture page end to end (history →
phrases → reflection → Mark complete), confirmed it correctly showed
"already done" on a second visit, confirmed the completion survived a
page reload, and confirmed a light-tier dialect (Argentina) gets the
honest placeholder instead of a crash or fabricated content. Also hit
and fixed the same known issue as before — a pre-existing test profile
in the emulator predated the new `completedCultureIds` field and crashed
`nextCultureEntry` on `undefined.includes(...)`; fixed by signing up
fresh test accounts again, not by adding defensive code for a profile
shape that shouldn't exist once real users are on the current schema
(same reasoning as every earlier instance of this). 54 tests pass (10
new), clean typecheck.

## Visual design

Real design, not placeholder styling anymore. Adrian brought back a
ChatGPT-generated interactive HTML/CSS/JS mockup (from the design-brief
prompt handed off earlier) showing a persistent sidebar shell, warm
paper/parchment background, Newsreader serif headings + Manrope sans
body, and dialect-adaptive accent colors with real commissioned imagery
for Puerto Rico (and texture-based imagery for Mexico/Spain). Interrogated
scope before building (per this project's own practice): Adrian chose (1)
the full persistent-sidebar layout over keeping the old page-by-page
navigation, and (2) left the dialect-theming scope ("all 21 vs. deep-tier
only") to my judgment.

**Decided:** every one of the 21 dialects gets its own distinct accent
color pair — not just the 3 deep-tier ones — because CLAUDE.md's own
original "Dialect coverage" section already promised light-tier dialects
"its own accent color, not a placeholder" back when the tier system was
first designed; this is that promise kept at the visual layer
(`src/logic/dialectTheme.ts`). Only the 3 deep-tier dialects additionally
get real imagery (hero photo/art, from the ChatGPT mockup's actual
generated assets, extracted and saved under `src/assets/`) — there's no
commissioned visual for the other 18, so they get color only, honestly,
not a stand-in photo pretending to be one.

**Built:**
- `src/style.css` — full rewrite: design tokens as CSS custom properties
  (`--paper`/`--ink`/`--accent`/`--secondary`/`--soft`/`--line`, swapped
  live per dialect), the persistent `.shell`/`.side`/`.workspace` layout,
  `.hero`/`.tiles`/`.panel`/`.rail` home-screen components, and a mobile
  breakpoint that collapses the sidebar into a bottom tab bar (matching
  the mockup exactly, including reduced-motion handling). Existing
  screens' classes (`.onboarding`, `.skill-row`, `.chat-bubble`, etc.)
  were reskinned in place with the new tokens rather than rewritten —
  lower risk than rewriting 7 already-tested UI files' markup for a
  visual-only change.
- `src/main.ts` — restructured from "each screen replaces the whole
  page" to a persistent shell: `renderShell()` renders the sidebar/top
  bar once per navigation and returns the empty `#view` container each
  screen mounts into; `navigateTo()` routes sidebar clicks. Applies the
  active dialect's theme as CSS custom properties on every render. The
  home screen itself was rebuilt to the mockup's hero/tiles/rail layout,
  driven by real profile data (next lesson, skill bars from
  `skillsAtStart`, a goal sentence derived from `profile.goals`, and the
  Puerto Rico-only postcard illustration) — nothing fabricated (no fake
  notifications/profile-editing modals from the mockup; those aren't
  real features here, so they aren't shown).
- `src/logic/dialectTheme.ts` — the accent/secondary/soft color (all 21)
  and hero/sidebar imagery (deep tier only) per dialect, with a test
  verifying every dialect has a distinct color and only deep-tier
  dialects claim imagery.

**Verified live**, and found and fixed two real bugs before calling it
done, not just eyeballing a success case: (1) the light-tier hero
fallback was a single hardcoded gradient regardless of dialect — fixed
to build the gradient from that dialect's own accent/secondary, checked
against Argentina (light tier, no imagery) and confirmed its hero now
reflects its own slate-blue/tan pair; (2) icon+text sidebar/nav/tile
buttons had **no accessible name at all** (confirmed via the
accessibility tree, not assumed) — browsers don't reliably fold
`aria-hidden` icon markup into a button's computed name the way the
first draft assumed. Fixed with explicit `aria-label`s on every such
button, re-verified via the accessibility tree that every nav/tile/
sign-out button now reports its real name. Also caught, before shipping,
that the mobile bottom bar hid the "Sign out" action entirely (the
mockup's own layout assumed a profile-icon path to it that this app
doesn't have) — added a mobile-only duplicate so signing out is always
reachable. Manually walked a fresh Puerto Rico account through Home →
Lesson → Culture → Shadowing → Tutor Chat → Flashcards and a fresh
Argentina (light-tier) account through Home, at both desktop and mobile
widths. 57 tests pass (3 new), clean typecheck.

## Visual design, V2 — the "editorial" pass + a real Journal feature

Adrian brought back a *second*, more ambitious ChatGPT mockup (pushed to
its own `design-v2` branch on GitHub as a standalone prototype file,
`public/design-v2/index.html` — not merged, since merging it as-is would
just add an inert static demo page, not change the live app). It added: a
picture-card + circular-button onboarding wizard, a real personal
**Journal** feature, "editorial" magazine-style reading layouts (drop
caps, margin notes, chapter numbering) for Lessons/Culture, a 3-step
Shadowing "studio" with a decorative waveform, a richer Tutor Chat
layout, and a split-screen sign-in page. Adrian chose to build the full
thing, not just the onboarding piece he originally flagged.

**Journal** (`src/types.ts` `JournalEntry`, `src/data/journal.ts`,
`src/ui/journal.ts`) is a genuinely new feature, not a re-skin: a
personal, **unscored** record (`kind`: expression/correction/
reflection/milestone) that doesn't feed `proficiencyScore` or SRS
scheduling — it's a thing to look back on, not another progress metric.
Auto-logged from real events (a completed lesson → milestone, a saved
Culture reflection → reflection, a tutor-chat correction → correction,
same turn the SRS card is created), plus a real manual "write a note"
form. New Firestore subcollection `users/{uid}/journalEntries` with its
own security rule in `firestore.rules`, same per-user isolation as
everything else.

**Onboarding** (`src/ui/onboarding.ts`) was rewritten, not just
reskinned: a visual stepper, picture-cards for the 3 deep-tier dialects
(real imagery, same assets as the home screen) with a dropdown for the
other 18, and circular 0–4 buttons for the skill self-assessment,
replacing the old `<select>`/checkbox/radio markup with real toggle
buttons. All the underlying `WizardState`/validation/`toAnswers` logic
is untouched — only how each step renders changed.

**Lessons** gained a real catalog view (`openLessonsCatalog` in
`src/main.ts`) showing every lesson with its *actual* state — done
(✓), the current next one ("UP NEXT"), or locked — not a demo list that
lets you jump anywhere. Locked lessons are genuinely non-interactive
(`disabled`), preserving the sequential "Output-first" design on purpose
rather than opening up free browsing the mockup's own demo didn't really
have either (it faked a catalog by swapping one lesson's displayed text).
Lessons, Culture, and Shadowing all now use the editorial-grid/studio-grid
layouts with a dialect's real hero imagery where one exists (deep tier
only — same honest "no imagery for a dialect without one" rule as
everywhere else), and Tutor Chat gained real (non-decorative)
conversation-starter buttons that fill the composer.

**A real bug found and fixed along the way, unrelated to styling**:
verifying the restyled Tutor Chat live surfaced a genuine, pre-existing
backend failure — Groq requests failing with "Failed to validate JSON" /
"max completion tokens reached." `gpt-oss-120b` is a reasoning model that
spends hidden "thinking" tokens before emitting the final JSON, and
`max_tokens: 500` (set when the tutor was first built) was too tight once
reasoning alone used it up — `functions/src/index.ts` now uses `2000`.
Confirmed via ElevenLabs-style research-before-changing: checked
Groq/ElevenLabs pricing wasn't affected (same 1-credit-equivalent
behavior either way) before just bumping the number. Re-verified live: a
real multi-turn conversation worked end to end after the fix.

**Verified live, end to end, after all of the above**: a fresh account
through the full picture-card/circular-button onboarding wizard into a
Puerto Rico profile; completed a real lesson (production text →
"Mark complete" → advanced to lesson 2, correctly reflected in the
catalog's lock states); read the Culture page (drop cap, palabra del
día, common-phrases aside); played a real `eleven_v3` Shadowing phrase in
the new studio layout (confirmed via a fresh `200` network response, not
assumed); sent and received a real Groq-backed Tutor Chat turn after the
`max_tokens` fix; and confirmed the Journal auto-logged the onboarding
milestone, then accepted a manual written note. 57 tests pass, clean
typecheck on both the app and `functions/`.

**Scope cut, stated honestly rather than silently skipped**: Flashcards
was left with its existing (already-reskinned) styling — V2's mockup
only added a cosmetic lined-paper background and a flip animation to it,
no structural change, and it was a reasonable place to stop given
everything else above.

## Reference pillar + the PR Culture entry grew real diaspora content

Adrian asked me to look over everything gathered under `resources/` (the
researched/downloaded textbooks, grammar references, graded readers, and
the CENTRO Puerto Rico diaspora essays) and "make additions where you
seem fit... for efficiency but also [to] provide multiple ways of
learning." Read as: add things that serve a *different learning mode*
from what already exists, not more of the same.

**Reference** (`src/content/reference.ts`, `src/ui/reference.ts`) is a
new pillar, but deliberately not a scored one like Lessons/Shadowing/
Culture/Translate/Immersion — it's a lookup tool, not a "complete once"
activity, so it doesn't touch `UserProfile` or the stage system at all.
Two parts: a grammar quick-reference (present tense, ser vs. estar,
preterite vs. imperfect, the 8 irregular verbs worth knowing first,
object pronouns, ir+a/gustar, a subjunctive primer) for fast lookup
instead of Lessons' guided sequence, and a curated reading list of 8
real books already in Adrian's own `resources/textbooks/` collection
(graded readers through full novels, tagged by level, sorted with the
current dialect's own pick first) for extensive reading — a third mode
again, no forced-production gate. Placed as a side-action next to
Journal, not a nav tab or home tile, since neither is a scored activity.

**The PR Culture entry** gained two real history paragraphs and a new
phrase ("nuyorican"), sourced from two of CENTRO (Hunter College)'s own
Diasporican Educational Program essays — Duany's "ideological premise"
framing of Puerto Rican language/identity, Zentella's research on
diaspora-generation dual identity, and the Nuyorican literary movement/
Nuyorican Poets Café — closing a gap flagged open twice earlier in this
log.

**Deliberately not built:** the FSI Spanish Headstart audio course is
public domain (unlike everything else under `resources/`), so it's the
one resource that could legally ship inside the app/repo rather than
stay a local-only research source — but 31 files (~219MB) is a real
hosting decision (Firebase Storage or similar), not a content-file
addition. Flagged as a real opportunity for a future pass, not dropped.

**Verified, with an honest limitation**: this session's sandbox hit the
same Java/Firestore loopback-socket failure documented earlier in this
file, so the full signed-in app flow couldn't be exercised end-to-end.
Verified instead by importing the real compiled modules into a live
browser tab and mounting them directly with a realistic profile object
— `mountReference` renders correctly (all 4 grammar tables, all 8
reading cards, dialect-first sorting, working back button) and
`mountCulture` renders the updated PR entry's all 6 history paragraphs.
10 new tests, 84 total, clean typecheck.

## Library pillar: the textbook/research collection, made reachable without ever being public

Closes the gap this file flagged two sections up ("31 files... a real
hosting decision, not a content-file addition") and answers Adrian's own
question — a way to have the textbooks "accessible in this" without "having
it completely public on GitHub." The answer isn't an unlisted URL (an
unadvertised public link is still a public link, and this repo is public
either way for GitHub Pages) — it's that the files never enter the repo at
all.

**Storage + per-uid rules** (`storage.rules`, `src/firebase.ts`): same
"maximum security in practice" pattern `firestore.rules` already uses —
every file lives under `users/{uid}/library/...`, and `request.auth.uid ==
uid` is the only way in or out, for anyone, signed in or not. `firebase.json`
and the emulator suite now include Storage (port 9199) alongside Auth and
Firestore.

**The catalog** (`src/content/library.ts`) is a lookup tool, same
not-scored shape as Reference — 31 items across 5 categories (free
heritage-learner OER, the public-domain FSI Puerto Rico audio course, 14
grammar/verb references, 8 readers/novels, and the 4 CENTRO diaspora
essays), honestly labeled `oer` / `public-domain` / `copyrighted` rather
than presented as uniformly fine to share. `src/ui/library.ts` resolves
each file to a real download URL only on click, never upfront.

**`scripts/uploadLibrary.mjs`** walks `resources/textbooks/` and
`resources/puerto-rico-diaspora/` directly and uploads whatever it finds —
it doesn't read the catalog, so a test (`src/logic/library.test.ts` +
a one-off verification pass this session) checks the two can't silently
drift apart. Supports an `--emulator <uid>` smoke-test mode (no real
sign-in needed) and a real-deployment mode that signs in with your own
account exactly like the app does, so the same per-uid rule applies.
README has the full walkthrough for both.

**Deliberately not done by me:** actually uploading Adrian's files anywhere,
in this pass or any other — that's his own account, his own credentials,
and (for the 26 copyrighted items) his own call to make about where they
live. Verified instead the way everything else in this log's sandbox
limitation requires: dynamically mounted the real compiled `mountLibrary`
with a fake profile (31 pills/cards/buttons, matching the catalog's real
counts exactly), confirmed the real app's nav/home-screen wiring through
actual signed-in navigation, and confirmed every one of the 65 real files
on disk has exactly one matching catalog entry and vice versa (a small
Node script, not a guess). 10 new tests, 94 total, clean typecheck.

## Live deployment, and card-free deployment

**Live since 2026-12-03:** the real `think-in-spanish` Firebase project
(Auth + Firestore, with real deployed rules), and the static site at
`aalemany00.github.io/think-in-spanish/` (`.github/workflows/deploy.yml`
builds and deploys on every push to `master`, `vite.config.ts` sets the
GitHub Pages base path). See `README.md`'s "Setup for a real deployment."

**Decided, still true: no Blaze, ever — "I don't want a card on file."**
Firebase requires the paid Blaze plan to deploy Cloud Functions or enable
Storage at all, even for free-tier-sized usage (confirmed live, not
assumed from docs). Adrian declined it outright. **This no longer means
Tutor Chat/Shadowing's real voices/book-reading are local-only, though —
2026-12-09's rearchitecture (below) made all of them genuinely live on
the deployed site, while still using zero paid services anywhere:**

- **A Cloudflare Worker (`cf-worker/`), not Firebase Cloud Functions**,
  relays Groq/ElevenLabs calls — genuinely free, no card, confirmed live
  (Cloudflare Workers' free tier excludes `fetch()` wait time from its
  CPU-time billing, so a thin relay fits comfortably). Replaces
  `functions/` entirely (deleted). `src/data/workerClient.ts`'s
  `callWorker()` replaces `httpsCallable`, authenticating every request
  with a real Firebase ID token the Worker verifies itself (via `jose`
  against Google's JWKS endpoint — no Admin SDK, which is Node-only and
  can't run on the Worker's V8-isolate runtime).
- **Per-device file storage (IndexedDB), not Firebase Storage**, for both
  "Your own books" and the Library pillar (`src/data/localFiles.ts`).
  Firebase Storage needs Blaze the same as Functions; IndexedDB needs
  nothing. The real, deliberate tradeoff Adrian explicitly accepted: a
  file lives only on the device that stored/loaded it, not synced across
  a learner's other devices — everything else (progress, profile, book
  *metadata*/assessments) still syncs normally via Firestore.
- **PDF extraction + OCR now run entirely in the browser**
  (`src/logic/bookText.ts`, using `pdfjs-dist` directly + `tesseract.js`'s
  browser build), not server-side — necessary once there was no server
  left holding the file at all. `src/logic/bookStats.ts`/`bookOutline.ts`
  are the same pure-logic ports of the old `functions/` modules.
- The Library page's local-load flow (`src/ui/library.ts`,
  `src/data/library.ts`) replaced `scripts/uploadLibrary.mjs` (deleted) —
  a plain file picker matches selected files against the catalog by
  filename and stores them locally; Adrian's own idea, simpler than the
  GitHub-Releases/Backblaze-B2 shared-hosting options researched and
  rejected first (see `LOG.md`'s 2026-12-09 entry).

**A "bring your own Groq key, call it straight from the browser" idea was
considered and ruled out early on, before landing on the Worker relay
above:** Groq's API doesn't send CORS headers for arbitrary browser
origins, and their own SDK hard-blocks browser use by default for exactly
this reason — confirmed via the `groq-sdk` source and a third-party
CORS-troubleshooting writeup, not assumed. Any design that calls Groq
straight from a user's browser will fail regardless of whose key it is or
who's paying for what — a relay of some kind was always unavoidable; the
only real decision was *which* free, card-free host to relay through.

**One-time setup Adrian still has to do himself** (account/API-key
creation is always his own action, never done for him — see "Setup"
below): create a free Cloudflare account, `wrangler login`, and
`wrangler deploy` the Worker — see `cf-worker/README.md` for the complete
walkthrough. Until that's done, the deployed site's `WORKER_URL`
(`src/config.ts`) points at a placeholder that needs updating to the real
`https://....workers.dev` URL `wrangler deploy` prints.

## This is a multi-year curriculum, not a one-week course

The original 14 lessons (now "Level 0 — Getting your footing" in
`src/content/roadmap.ts`) read as too shallow to Adrian once he actually
tried one live — a real, valid diagnosis, not a style complaint. The real
scope is years: `ROADMAP_LEVELS` lays out 7 levels from false-beginner
through "Living in the language" (ongoing maintenance), with a Puerto
Rico-specific level running in parallel, not sequentially.
`src/ui/roadmap.ts` ("Your Path," a side-action next to Journal/
Reference/Library) only ever shows topic detail for the learner's
*current* level — earlier levels collapse to one line, later ones show
just a title + one sentence (Adrian explicitly asked for "easy to follow,
not intimidating" — this progressive disclosure is the direct answer, the
same principle `GUIDED_NAV_IDS` already applies to the nav).

**Exact status as of 2026-12-03, end of day: all 45 of 45 roadmap topics
have real lesson content** (all 7 levels, 0-6 — the full roadmap as
planned). `src/content/lessons.ts` has 45 real `Lesson` entries; every
`roadmap.ts` topic across every level has a real `lessonId` pointing at
one. Level 5 (the Puerto Rico mastery track — `pr-phonology-deep`,
`pr-vocabulary-sets`, `code-meshing-identity`) is PR-only (`scope: 'pr'`),
unlike every other level's mix of shared + dialect-flavor (or all-shared)
lessons. Level 6 ("Living in the language" — `extensive-reading-ladder`,
`media-habit`, `long-form-conversation`, `spanish-journaling`,
`maintenance-review`) is all `scope: 'shared'` and is the **last level in
this roadmap** — there is no Level 7 to build next. The upload-your-own-
book feature (below) is now also built and verified live against the
real emulators, as of 2026-12-09 — the full upload/link/open/unlink/
delete cycle was exercised in an actual browser, not just typechecked and
built (see that section for the detail). **If picking this up on a different
machine: this paragraph is the one to trust over anything else in this
file for "what's actually built" — update it, don't just append below it,
if a later re-pass over an existing level, or a new level, ever gets
added.**

**The method used to build Levels 1-6 (every level past Level 0), kept
here for any later re-pass over an existing level or a new level added to
the roadmap:**
1. Read the level's topics straight from `roadmap.ts` (id/title/summary/
   resourceNote) — don't invent topics, the roadmap is already the real
   plan.
2. Decide how to split the topics across parallel agents (the `Agent`
   tool, non-fork — each one starts with zero context and needs the
   brief below): if the level's topics genuinely build on each other
   within the level (Level 2's subjunctive arc, Level 3's compound
   tenses — formation before triggers, present-perfect before
   past-perfect), group forks by real dependency, not an even split,
   and tell each fork explicitly what the sibling fork(s) will have
   already covered so lessons read as one connected arc, not isolated
   topics bolted together. If the topics are genuinely independent
   (Level 1, Level 4 — vocabulary/usage topics with no shared
   mechanism), split evenly, 2 topics per fork.
3. Each fork's prompt must tell it to: read `src/content/lessons.ts`
   first to match the established format/depth exactly (checked every
   time: `input: string[]` with 6-7 *substantive* bullets with worked
   examples, not padding; `checks: CheckItem[]`, exactly 3, mixing
   multiple-choice and free-text, each with a real explanation;
   `productionPrompts: string[]`, exactly 2, varied, never just "write N
   sentences" every time); read `roadmap.ts` for the exact topic ids/
   titles; assume every earlier level's content as already known by the
   learner (don't re-teach it); call back to specific earlier lessons by
   name where it creates a real payoff (e.g. Level 2's subjunctive
   formation explicitly reusing Level 1's command-formation rule, Level
   3's past-perfect explicitly closing the pluperfect-subjunctive loop
   Level 2's si-clauses deliberately left open) rather than teaching
   each grammar point as if it showed up in isolation; never copy text
   from a copyrighted textbook — this is standard, uncontroversial
   Spanish grammar, written fresh every time, same as Level 0 always
   was; return the lesson(s) as plain TypeScript object-literal code in
   the final report, and explicitly **do not edit any files** (parallel
   agents editing the same file causes conflicts — only the
   orchestrating session merges, by hand, afterward).
4. Once every fork is back: **actually review each lesson's Spanish for
   grammatical accuracy before merging — this step is not optional and
   has caught a real issue before** (Level 2's formation lesson cited a
   "D-I-S-H-E-S" mnemonic for the six irregular subjunctive verbs that
   didn't actually spell out correctly against those letters; removed
   rather than merged as stated fact). When two forks' lessons reference
   each other (e.g. a "see the earlier lesson for the full pairing"
   line), confirm the referenced lesson actually delivers what's
   promised, not just that each lesson independently reads fine.
5. Merge the reviewed lessons into `LESSONS` in `src/content/lessons.ts`
   (append in roadmap order, with a one-line comment header naming the
   level and how it was drafted — see any existing Level 1-4 section for
   the pattern), then set each matching topic's `lessonId` in
   `roadmap.ts`.
6. Update the two test files that assert on level boundaries:
   `roadmap.test.ts`'s "every level has a lessonId on every topic" check
   (now level-agnostic — a new level just needs adding to `ROADMAP_LEVELS`
   with real `lessonId`s, no test edit needed there) and its `it.each`
   progression test's array (currently `[1, 2, 3, 4, 5, 6]` — extend it as
   new levels complete; the `lessonIdsThroughOrder` helper means this is
   the only line that needs touching for that test). `curriculum.test.ts`
   needs a new
   `LEVEL_N_SHARED_LESSON_IDS` array added to both the PR-dialect test
   and the light-tier-dialect test, in real `LESSONS` array order (new
   lessons get appended at the end of the array, so they come after
   every earlier level's ids, including the PR-only Level 0 lessons).
7. Run, in this order, and don't skip any even though it's always passed
   so far: `npx tsc --noEmit`, `npx vitest run`, `npm run build` (then
   `rm -rf dist` — it's gitignored, this is just a real-build sanity
   check, not a thing to commit).
8. Write a `LOG.md` entry naming what was built, the fork split and why,
   what the accuracy review actually checked (not just "looks fine"),
   and the new real topic count. Commit (one commit per level, not
   batched) and push.

**This sandbox cannot get a live browser render working** (tried after
both the roadmap feature and every level's lessons — the preview tab gets
stuck on a pending loading/policy-check state that doesn't resolve after
several retries). Every level's lessons so far have been verified by
typecheck + tests + a real build only, never actually seen rendering in
a browser. Worth Adrian spot-checking a lesson from each level himself
next time he's on the real site, especially the `checks` UI (multiple-
choice radio buttons, the free-text "Check" reveal) — that interaction
has never been visually confirmed.

**A real copyright boundary, settled explicitly:** Adrian wanted lesson
content pulled from his own purchased textbooks. Owning a book doesn't
license copying its text into this app, even for his own private use —
so the plan instead is an upload-your-own-book feature (extending the
existing per-uid Library/Storage mechanism) that links a topic straight
to a page in *the learner's own uploaded file*, never extracts or stores
the book's text. Chapter titles are fine to reference (citation-level
information); the books' actual prose is not. `resourceNote` fields in
`roadmap.ts` are coarse citations today, not page-accurate yet.

**Built 2026-12-09, then redesigned the same day after Adrian actually saw
it.** First pass: a per-topic "+ Link your own book" inline form (pick a
book, type a page number, per roadmap topic) — built, live-verified
(upload/link/open/unlink/delete all worked against the real emulators,
including with three of Adrian's actual books, not just a fake test
file), then shown to Adrian live. His reaction: "linking a book for every
topic is weird" — he wanted uploading a book to make the app read it as a
whole and tell him, honestly, where it fits in his journey (too easy, a
good stretch, or better saved for later), the way a person who'd actually
read the book would — not a manual per-topic citation tool.

**The redesign, scoped with Adrian before writing any code (per this
project's own "interrogate before building" practice) across four real
decisions, each with a real tradeoff:**
1. **Groq (the same free-tier model already powering Tutor Chat) writes
   the actual recommendation, not a pure local heuristic** — Adrian was
   explicit this only had to stay card-free, which Groq's free tier
   already is (confirmed, not assumed: 30 req/min, 1,000 req/day, 8,000
   tokens/min, 200,000 tokens/day for `openai/gpt-oss-120b`). That last
   number is the real constraint: literally streaming a 300-page novel's
   full text through the model in one request isn't possible on the free
   tier. The honest design that keeps "reads it in its entirety" true
   without needing a paid plan: extract and measure the **entire** book's
   text locally (word/sentence/vocabulary stats — free, instant, no AI,
   genuinely covers every page), then have Groq read **7 excerpts spread
   evenly across the whole book** (opening, middle, end — not a skim of
   page one) plus those full-book stats, in a single call sized to stay
   safely under the token cap. This is stated plainly in the UI/LOG, not
   oversold as "the AI read every word."
2. **Per-topic links are gone, replaced by one assessment per book** —
   shown once in the "Your own books" panel (a level-fit badge, a written
   recommendation, which roadmap level it roughly matches, and the
   real stats it was grounded in), not attached to any specific topic.
3. **"Reviews and papers on its effectiveness"** — a live web-search API
   would need a paid key (ruled out same as the Groq-API-vs-Claude-API
   distinction elsewhere in this file). Instead, `src/logic/bookCatalog.ts`
   matches an uploaded title against this course's own already-researched
   Library catalog and Reference reading list (28 of Adrian's own books
   already have a real note/level/description written for them) and hands
   that as grounding to the prompt when it matches. An upload that isn't
   already in either list just gets Groq's own general knowledge of the
   book, if it has any — never invented reception.
4. **OCR, for scanned PDFs with no real text layer** — `functions/src/
   bookText.ts` tries real text extraction first (`pdf-parse`, which
   bundles `pdfjs-dist` + `@napi-rs/canvas`); only when a page's text is
   too sparse to be real prose does it fall back to rendering that page to
   an image and running `tesseract.js` (pure WASM, no external OCR API,
   genuinely free) on it. OCR is capped to an evenly-spread sample of at
   most 24 pages, not literally every page of a long scan — OCR-ing
   hundreds of full-resolution pages in one Cloud Function call risked the
   function's own time limit. Verified live against a real scanned 1982
   government document (the FSI glossary) — correctly detected the sparse
   text layer, fell back to OCR, and returned real (if imperfect, given
   the source scan's quality) text in about 23 seconds for 43 pages.

**Built:** `src/types.ts`'s `MyBook` (now carries `assessmentStatus` +
`assessment`) replaces `BookLink` entirely (deleted, along with
`src/data/bookLinks.ts` and its Firestore rule — one less collection, one
less concept to explain). `functions/src/bookText.ts` (extraction + OCR
fallback), `functions/src/bookStats.ts` (full-text stats + excerpt
sampling), `functions/src/bookAnalysis.ts` (the new `analyzeBook` Cloud
Function — downloads the file via the Admin SDK, enforcing the same
per-uid boundary `firestore.rules`/`storage.rules` enforce everywhere
else, then makes one Groq call and returns the assessment; never writes
to Firestore itself, same "functions are side-effect-free analyzers"
shape as `tutorTurn`/`ttsSpeak`). `src/data/myBooks.ts` gained
`markBookAnalyzing`/`saveBookAssessment`/`saveBookAssessmentFailure`.
`src/ui/roadmap.ts` rewritten: upload still works the same, but now kicks
off analysis automatically right after, shows an honest "reading the
whole book…" state while it runs, and a level-fit badge + recommendation
+ stats once done (or a plain error + "Try again" button on failure,
never a silent retry loop).

**Verified**: `npx tsc --noEmit` clean (both the app and `functions/`),
`npx vitest run` — 118/118 passing, real `npm run build` clean. A
standalone smoke test (outside the emulator, calling the compiled
`bookText`/`bookStats` modules directly against real files from
`resources/textbooks/`) confirmed the real pipeline: a real 111-page
novel (*Sin noticias de Gurb*) extracted its full text in 323ms with
sane stats (29,000 words, 6,659 distinct word forms); the scanned FSI
glossary correctly triggered the OCR fallback and returned real
(if messy, given the source scan) text.

**Then verified live against a real Groq call, and found (and fixed) two
real bugs along the way — not just a clean pass:**
1. `package.json`'s own `"emulators"` script had `--project
   demo-think-in-spanish` baked in (added earlier this session as a
   workaround attempt for an unrelated terminal-classifier glitch, without
   checking it still matched the client). A `demo-`-prefixed project skips
   real GCP auth, but the client's `src/firebase.ts` always targets the
   real `think-in-spanish` project id — so every Cloud Function call
   (not just `analyzeBook`; this would have broken `tutorTurn`/`ttsSpeak`
   too) 404'd, silently, because Storage/Firestore calls don't care about
   that mismatch the same way and kept working, masking it. Fixed by
   dropping the override (`firebase emulators:start` now just uses
   `.firebaserc`'s real project id, matching the client) — confirmed this
   doesn't need real Firebase login: the CLI prints "Authentication Error:
   your credentials are no longer valid" as a non-fatal warning and the
   emulators start and work anyway.
2. `functions/src/bookAnalysis.ts`'s `admin.initializeApp()` (no
   `storageBucket` passed) made the Admin SDK default to the legacy
   `{projectId}.appspot.com` bucket name, while this project's real bucket
   (confirmed live via the Storage emulator UI) is
   `think-in-spanish.firebasestorage.app` — so the function's own file
   lookup 404'd even though the upload had genuinely succeeded. Fixed by
   passing `storageBucket` explicitly.

With both fixed, uploaded a real book (*Sin noticias de Gurb*) through a
fresh onboarded test account (Puerto Rico, self-assessed false-beginner/
low-intermediate skills) and got back a real Groq-written assessment,
end to end, confirmed via a genuine `200 OK` network response: **"✅ A good
fit right now — around Level 2"**, with a specific, non-generic
recommendation ("short chapters let you dip in without feeling
overwhelmed... After finishing a chapter, revisit the parts that puzzled
you and try to retell them out loud, which will help you break the freeze
in real conversations" — a real callback to this learner's own stated
struggle, not boilerplate), and the real full-book stats underneath
(29,000 words, avg. sentence length 10.8 — matching the earlier
standalone smoke test's numbers exactly).

See `LOG.md`'s dated entries across 2026-12-03 for the full blow-by-blow
of every level's build (what was asked, what each fork was told, what the
accuracy review found) — this section is the compressed, kept-current
summary; LOG.md is the detailed history.

## Per-topic reading recommendations, on top of the whole-book assessment

A follow-on to the whole-book level-fit feature above, asked for directly:
Adrian wanted the site to recommend, per roadmap topic, which chapters/
pages (and practice problems) from his own uploaded books to read before
or while working on that topic — not just a one-time whole-book verdict.
Scoped with 3 questions before building (see `LOG.md`'s 2026-12-09 entry
for the full answers): adaptive to real lesson performance, chapter/page
citations only (never book prose — same copyright boundary as everywhere
else in this project), computed on demand and cached rather than
precomputed for all 45 topics.

**Built:** `MyBook` gained a learner-picked `kind: 'textbook' | 'workbook'
| 'novel'` field at upload — novels are never a recommendation source, by
design, not AI inference. `functions/src/bookOutline.ts`
(`extractChapterOutline`) is a new local, free heuristic (no AI call) that
scans each page's own extracted text for heading-shaped lines and records
only `{title, page, hasPracticeProblems}` — title/page only, never prose.
`functions/src/topicReading.ts` (`recommendTopicReading`) is a new Cloud
Function, called only for the learner's current up-next topic, never
precomputed; its result is cached in Firestore
(`topicReadingRecs/{topicId}`) behind a `basis` fingerprint so a later
view only recomputes when something that could change the answer
actually changed. `UserProfile.lessonPerformance` is a new field (the
first place this app records lesson *performance*, not just completion)
feeding a did-well/struggled/middle ratio-based framing into the prompt.
`src/ui/roadmap.ts` renders this under the up-next topic only, with a
"Refresh" button that force-bypasses the cache.

**Two real bugs found and fixed, not just shipped on the first pass:**
(1) the adaptive-performance lookup originally read the *up-next* topic's
own performance, which is always undefined (it hasn't been attempted
yet) — fixed to read the performance of the topic immediately before it
in the roadmap's order, the actual "how did they just do" signal; (2) the
local chapter-heading heuristic, tested against 5 real books before being
trusted, initially produced genuinely wrong citations — a looser
bare-number pattern mistook running page-number headers for chapter
starts, and even the safer word-pattern-only version confidently cited a
real book's own **Answer Key appendix** as if it were the chapter's real
start (its "Chapter N" running header, reprinted before that chapter's
answers). Fixed by dropping the looser pattern entirely and excluding any
page whose own text carries an appendix-section marker ("Answer Key,"
"Respuestas," "Index," etc.) from heading detection — an honest empty
outline beats a wrong page citation, same principle this project applies
everywhere else.

**Verified live, end to end, with a real Groq call**: uploaded a real
textbook, got back real chapter/page citations with the correct
practice-problems flag, confirmed via network response (`200 OK`);
confirmed the cache (a reload re-used the cached recommendation, no new
call) and the force-refresh path (a new `200 OK` fired); then completed
that lesson live with every check deliberately wrong (0/3) and confirmed
the *next* topic's recommendation correctly opened with a "you missed
the checks on the previous material" framing — real proof the
performance-lookup fix above works with real data, not just in theory.
119 tests pass, clean typecheck on both the app and `functions/`.

**The "Your own books" panel briefly degraded honestly on the deployed
site, then stopped needing to at all.** Adrian first hit a raw Firebase
Storage error trying it there (`storage/unknown`) — reproduced locally to
rule out a real bug (same file uploaded cleanly), confirmed he'd tested
the deployed build, not localhost, and the panel was given the same
"skip the attempt, explain plainly" honest-degradation treatment Tutor
Chat's nav entry already used for the same Storage/Functions-need-Blaze
constraint. That was superseded the same day by the Cloudflare Worker +
IndexedDB rearchitecture (see "Live deployment and card-free deployment"
above) — book upload/analysis is now genuinely live on the deployed site,
so this degradation path no longer exists in the code (the Firebase
Storage error that started this is also structurally impossible now,
since Storage isn't used for this at all anymore).

## The FSI audio course, finally put to use

Closes the gap the Library section above flagged as "a real opportunity
for a future pass, not dropped." Adrian asked how to load the FSI audio
files and whether the course was worth building into real learning
content. Investigated rather than assumed: extracted the full 247-page
student-text PDF (`pdfjs-dist`, run standalone via Node — the sandbox had
no `poppler-utils` for the `Read` tool's own PDF support) and read all 11
units' real bilingual dialogue before deciding. Verdict: genuinely good,
structured, Puerto-Rico-specific content, worth building — but the course's
own audio files are full ~6-7 minute per-unit recordings (conversation +
drills + quiz in one track), not pre-segmented short phrases, which rules
out reusing the original tape directly in Shadowing's "one short clip"
design. Presented 3 integration options; **Adrian chose both**: a new
listen-along page, and new Shadowing phrases re-voiced via the existing
ElevenLabs pipeline (not the original 1982 tape).

**Built:** `src/content/audioCourse.ts` — all 11 units' real conversations
(`AUDIO_COURSE_UNITS`), hand-transcribed and hand-corrected from the raw
OCR'd extraction (common noise like "C6mo" → "Cómo", "est~" → "está" fixed
by hand against the real printed dialogue, never guessed or invented).
`src/ui/library.ts` special-cases the one `fsi-headstart-pr` item: instead
of the generic file-button list, each unit gets its own real `<audio>`
player per sub-track (showing "Not loaded" honestly for any sub-track not
yet picked up on this device — a unit's exact sub-track audio/conversation
alignment isn't independently confirmed, so every sub-track is listed, not
just the one presumed to match) plus a collapsible transcript. Added 7 new
PR Shadowing phrases (`src/content/shadowing.ts`) sourced from real short
lines in the dialogues (asking directions, a gas station, a market, trying
on clothes, ordering a drink) — voiced by the existing multi-voice
`eleven_v3` PR setup, no new TTS code, each `note` citing the real source.

**Verified live** (dynamically importing the real compiled modules into a
live browser tab, same technique as the Reference/Library pillars'
earlier verification): loaded a real 6.5MB FSI audio file into IndexedDB,
mounted `mountLibrary`, confirmed Module 1 Unit 1 renders a real, playable
19:15 `<audio>` element for its loaded sub-track, correctly shows "Not
loaded" for its un-loaded sibling sub-track, and its transcript expands
with accurate bilingual lines and correct accents. Confirmed
`shadowingPhrasesForDialect('pr')` returns all 16 phrases (9 original + 7
new) with the right ids. 14 new tests (a new `audioCourse.test.ts`
guarding every unit's audio `storagePath`s against catalog drift, plus
unit/conversation shape checks), 133 total, clean typecheck, clean build.

## Real FSI dialogue woven into the main lesson curriculum, with an honest dialect-mismatch safeguard

A follow-on to the section above: Adrian asked whether the FSI content had
been incorporated into the main 45-lesson curriculum too (it hadn't — the
first pass only touched Library and Shadowing), then asked for it, with one
explicit condition: since the FSI course is specifically Puerto Rican
Spanish, any learner studying a *different* dialect should be told when a
lesson's added example doesn't match what they're learning, and get to
decide — keep it anyway, or have it removed.

**Built:** `Lesson` gained an optional `realWorldExample?: RealWorldExample`
field (`src/content/lessons.ts`) — a single real, cited line (never
invented) illustrating the lesson's own grammar point. 6 shared lessons
(scoped `'shared'`, so every dialect's learners see them — this is exactly
why the mismatch question is real, not hypothetical) got one each, picked
to match the lesson's actual teaching point and sourced from the real FSI
units already transcribed in `audioCourse.ts`: `ser-vs-tener` (tener for
possession — "Tenemos dos hijos"), `asking-questions` (dónde — "¿Dónde
viven ustedes?"), `gustar-and-friends` ("¿Le gusta Puerto Rico? — Sí, me
gusta..."), `describing-people-ser-estar` (a real ser/estar contrast from
the same unit's conversation vs. its own drill exercise — "Es... deliciosa"
vs. "¿Qué tal está la sopa? — Está muy buena"), `commands` (a formal usted
command with an attached pronoun — "Tráigame un cuba libre"), and
`object-pronouns` (a real "le" + clarifying "a mi esposa" — "le presento a
mi esposa Lisa").

**The mismatch safeguard**: `UserProfile.dialectExampleDecisions:
Record<lessonId, 'kept' | 'removed'>`, read defensively (`?? {}`) since
Adrian's own real, already-live profile predates this field — same reason
the project avoided unnecessary defensive code for a *test* profile
earlier in this log, but a real production account with real progress is
exactly the system-boundary case that warrants it. The actual decision
logic is pure and tested (`src/logic/dialectExamples.ts`,
`dialectExamples.test.ts`), not buried in UI code:
`isExampleDialectMismatched`, `needsDialectDecision`, `shouldShowExample`.
`src/ui/lesson.ts` shows the example plainly when it matches the learner's
own dialect (no notice — it's genuinely theirs); when it doesn't, it shows
a plain-language warning naming both dialects (via the existing
`dialectAdjective` helper) plus "Keep it" / "Remove it" buttons. Removing
one hides it permanently for that learner (persisted to Firestore via the
existing `saveProfile`), without touching lesson completion or any other
profile field.

**Verified live** (same dynamic-import technique as the Library
verification above, mounting the real compiled `mountLesson` directly):
confirmed a Mexican-dialect learner sees the "¿Le gusta Puerto Rico?"
example with the mismatch notice and both buttons, confirmed "Remove it"
hides the whole block (falling straight through to the lesson's checks,
nothing orphaned), and confirmed a Puerto Rico-dialect learner sees the
exact same example with no notice at all, since it's genuinely their own
dialect's material. 9 new tests (`dialectExamples.test.ts` +
`lessons.test.ts`'s content-integrity checks), 142 total, clean typecheck,
clean build.

## Library grammar/heritage-OER books feed "Your Path" reading recommendations too

A follow-on to "Per-topic reading recommendations" above: Adrian asked
whether the Library's other curated textbooks (not just a learner's own
uploaded books) could feed the same per-topic "read these chapters" system.
They can, cleanly — the Worker's `/recommendTopicReading` endpoint was
already book-agnostic (just `{bookId, title, author?, kind, outline}`, no
MyBook-specific assumption), so this only needed a second way to *produce*
that shape from a Library catalog item instead of a `MyBook`.

**Scoped first, 3 real decisions:** (1) which Library categories count —
Adrian: **both** grammar references AND the heritage-learner OER textbooks
("learning the heritage is just as important as learning the language") —
readers/novels/diaspora essays/the audio course stay excluded, same
reasoning MyBook already applies to exclude novels; (2) merge into one
combined recommendation (picking the best 1-2 sources across both pools)
rather than two separate sections; (3) a candidate book not yet loaded on
this device is skipped silently, same honest-degradation pattern as
everywhere else — nothing nags the learner to go load one.

**Built:** `src/logic/topicReadingSources.ts` — `libraryBookSources()`
(the 18 real single-PDF grammar + heritage-OER catalog items, pure and
tested) plus `libraryBookId`/`isLibraryBookId`/`rawLibraryItemId` (a
`library:` prefix keeping a Library candidate's id from ever colliding
with a real MyBook id in the same request/response). `src/data/library.ts`
gained a small outline cache (`getLibraryOutline`/`saveLibraryOutline`,
built on a new generic `putLocalValue`/`getLocalValue` pair in
`localFiles.ts` — the same IndexedDB store the Blob helpers already use,
just for a plain JSON value) so a Library book's text is only ever
extracted once per device, not on every "Your Path" visit.
`src/ui/roadmap.ts`'s `ensureTopicReadingRec` now scans for eligible,
*already-loaded* Library books (memoized per mount — `getLibraryBookCandidates()`),
reusing the exact same client-side extraction/outline pipeline
(`bookText.ts`/`bookOutline.ts`) "Your own books" already uses, and sends
both pools together to `/recommendTopicReading`. Each rendered source
tags "📚 Library" when it came from the catalog rather than an upload
(`TopicReadingRecSource.fromLibrary`), and the "Your own books" panel
states openly that loaded Library references feed the same
recommendation. The Worker's own prompt wording was corrected too — it
previously said "the learner's own uploaded textbooks," which would have
been a false framing once Library items could show up in the same list.

**Verified live** (same dynamic-import technique as every other
sandbox-auth-blocked verification in this project): loaded the real,
212-page *Schaum's Outline of Spanish Grammar* PDF into IndexedDB, ran the
exact extraction+outline+cache pipeline `ensureTopicReadingRec` runs —
684ms, no OCR needed, 14 real chapter headings detected (one genuinely
garbled, confirming the heuristic's known, already-documented imperfection
that the Worker's prompt is specifically written to route around, not a
new bug), and confirmed the IndexedDB cache round-trips correctly. 7 new
tests (`topicReadingSources.test.ts`), 148 total, clean typecheck (app and
`cf-worker/`), clean build.

## Library now flags loaded sources written for a different dialect, with a real removal option

Adrian asked for the Library page to show which of the sources you've
loaded onto this device don't actually align with your own dialect, and
to let you remove them. `LibraryItem` gained an optional `dialect?:
DialectId` field (`src/content/library.ts`) — set only where an item's
own already-written `note` already states it's written for one dialect
specifically (never a new claim): the FSI course, *Speaking Boricua*,
*Cuando era puertorriqueña*, the NY/NJ-diaspora Estamos aquí chapter, and
all 4 CENTRO essays → `pr`; *Sin noticias de Gurb* and *Marina* (both
explicitly "Spain" in their own notes) → `es`; *Como agua para chocolate*
("the strongest... pick for Mexican Spanish") → `mx`. General grammar
references and graded readers stay untagged — they're genuinely
dialect-neutral, not a gap.

**Built:** a new "⚠️ Loaded sources in a different dialect" note-card at
the top of the Library page (`src/ui/library.ts`), shown only when at
least one *loaded* item's `dialect` doesn't match the learner's own
`profile.dialect` (an unloaded catalog item isn't "uploaded" yet, so
there's nothing to flag) — each entry names both dialects by adjective
(reusing the existing `dialectAdjective` helper) and has its own "Remove
from this device" button. `src/data/library.ts` gained
`removeLibraryItemFromDevice(item)`, which deletes every loaded file for
that item plus its cached reading-recommendation outline if it has
one (see "Library grammar/heritage-OER books feed..." above) — the
catalog entry itself is untouched, same "this only clears this device's
local copy" boundary as everywhere else in the Library pillar.

**Verified live**, same dynamic-import technique as the rest of this
pillar: loaded the real *Speaking Boricua* PDF into IndexedDB, mounted
`mountLibrary` with a fake Mexican-dialect profile, confirmed the
callout rendered — and caught a real copy bug in the process (the
per-item sentence was missing the word "Spanish" after the learner's own
dialect adjective, read as "you're studying Mexican." — fixed before
calling this done, not shipped as found). Also found 31 residual files
still loaded in this sandbox's persistent IndexedDB from an earlier
session's FSI verification (`fsi-headstart-pr`), which correctly showed
up as mismatched too — clicked "Remove from this device" on both the
single-file item and that 31-file item through the real rendered UI,
confirmed the callout cleared, the catalog cards reverted to "Not loaded
yet," and `isLibraryFileLoaded` genuinely returns `false` for both
afterward — not just a UI-level hide. 3 new content-integrity tests
(`library.test.ts`), 151 total, clean typecheck, clean build.

## The dialect-mismatch treatment, extended to Reference's reading list and the roadmap's Library recommendations

Adrian asked for the rest of the site to get the same treatment Library
just got — specifically flagging that Reference's reading list ("the home
grammar section") still showed books that don't fit his dialect with no
flag or way to act on it. Audited every other dialect-tagged content pool
in the app (`culture.ts`, `lessons.ts`'s `sourceDialect`, `shadowing.ts`,
`translationPractice.ts`) first rather than guessing — Shadowing and
Translation Practice were already correctly dialect-filtered from the
start (`scope: 'shared' | dialect`, only ever showing matching content);
Culture is one entry per dialect, not a mixed pool; Lessons'
`realWorldExample` mismatch was already solved by the dialect-mismatch
safeguard built earlier this session. Two real gaps remained:

1. **Reference's reading list** (`src/content/reference.ts`,
   `src/ui/reference.ts`) showed all 8 books always, just reordered
   dialect-first — a mismatched book (e.g. *Marina*, tagged `es`, shown to
   a Mexican-dialect learner) never got flagged or a way to act on it.
   Since these are static recommendations, not a loaded device file, "remove"
   here means a persisted per-learner decision, the same shape as the
   lesson `realWorldExample` safeguard: `UserProfile.referenceBookDecisions:
   Record<bookId, 'kept'|'removed'>` (new field, same defensive `?? {}`
   read, same test-fixture/`onboarding.ts` backfill as
   `dialectExampleDecisions` got). `src/logic/referenceBookDecisions.ts` is
   the pure decision logic (`isBookDialectMismatched`/
   `needsBookDialectDecision`/`shouldShowBook`), and `mountReference` was
   rewritten from a one-shot render into a stateful component (mirroring
   `lesson.ts`'s pattern) so Keep/Remove can re-render and persist via
   `saveProfile`.
2. **The roadmap's Library-sourced reading recommendations** (built
   earlier this session, before `LibraryItem.dialect` existed) had no
   dialect filter at all — a Puerto Rico-specific grammar guide like
   *Speaking Boricua* could get cited as a reading recommendation to any
   learner, regardless of their own dialect. `libraryBookSources()`
   (`src/logic/topicReadingSources.ts`) now carries each item's `dialect`
   through, and `src/ui/roadmap.ts`'s `scanLibraryBookCandidates` excludes
   a dialect-mismatched source before even checking whether it's loaded —
   silent exclusion here, not a notice, since there's nothing for the
   learner to decide on a recommendation they never saw (same "skip
   silently" principle already used for a book that isn't loaded at all).

**Verified live**, same dynamic-import technique: mounted the real
`mountReference` with a fake Mexican-dialect profile — confirmed
*Como agua para chocolate* (tagged `mx`, matches) showed with no notice
while *Cuando era puertorriqueña* (`pr`), *Sin noticias de Gurb* (`es`),
and *Marina* (`es`) all showed the mismatch notice with Keep/Remove
buttons; clicked "Remove it" on one and confirmed it disappeared from the
list entirely; clicked "Keep it" on another and confirmed it stayed
visible with the notice gone, while the third (still undecided) kept its
notice — all three decision states correct in one pass. 5 new tests
(`referenceBookDecisions.test.ts`), 157 total, clean typecheck, clean
build.

Public repo:
[github.com/aalemany00/think-in-spanish](https://github.com/aalemany00/think-in-spanish).
