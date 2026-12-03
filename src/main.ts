import './style.css'
import { CLOUD_FUNCTIONS_LIVE } from './config.ts'
import { signOut, watchAuthState } from './auth.ts'
import { computeInitialProfile } from './logic/onboarding.ts'
import { computeRoute } from './logic/route.ts'
import { nextLesson } from './logic/curriculum.ts'
import { nextShadowingPhrase } from './logic/shadowing.ts'
import { nextCultureEntry } from './logic/culture.ts'
import { nextTranslationItem } from './logic/translationPractice.ts'
import { immersionDue } from './logic/immersion.ts'
import { lessonsForDialect } from './content/lessons.ts'
import { shadowingPhrasesForDialect } from './content/shadowing.ts'
import { cultureEntryForDialect } from './content/culture.ts'
import { translationItemsForDialect } from './content/translationPractice.ts'
import { createProfile, getProfile } from './data/profile.ts'
import { addJournalEntry } from './data/journal.ts'
import { dialectName } from './logic/dialects.ts'
import { themeForDialect } from './logic/dialectTheme.ts'
import type { Goal, SkillId, UserProfile } from './types.ts'
import { mountAuth } from './ui/auth.ts'
import { mountCulture } from './ui/culture.ts'
import { mountFlashcards } from './ui/flashcards.ts'
import { mountImmersion } from './ui/immersion.ts'
import { mountJournal } from './ui/journal.ts'
import { mountLesson } from './ui/lesson.ts'
import { mountLibrary } from './ui/library.ts'
import { mountOnboarding } from './ui/onboarding.ts'
import { mountReference } from './ui/reference.ts'
import { mountRoadmap } from './ui/roadmap.ts'
import { mountShadowing } from './ui/shadowing.ts'
import { mountTranslationPractice } from './ui/translationPractice.ts'
import { mountTutorChat } from './ui/tutorChat.ts'

import prHero from './assets/pr-hero.webp'
import prSidebar from './assets/pr-sidebar.webp'
import prPostcard from './assets/pr-postcard.webp'
import mxHero from './assets/mx-hero.webp'
import esHero from './assets/es-hero.webp'
import tileChat from './assets/tile-chat.webp'
import tileShadowing from './assets/tile-shadowing.webp'
import tileCulture from './assets/tile-culture.webp'
import tileFlashcards from './assets/tile-flashcards.webp'

/** Maps the filenames in dialectTheme.ts to the actual Vite-resolved asset URLs — only the 3 deep-tier dialects have entries, by design. */
const HERO_IMAGES: Record<string, string> = { 'pr-hero.webp': prHero, 'mx-hero.webp': mxHero, 'es-hero.webp': esHero }
const SIDE_IMAGES: Record<string, string> = { 'pr-sidebar.webp': prSidebar }

const app = document.querySelector<HTMLDivElement>('#app')!

type ViewId =
  | 'home'
  | 'lesson'
  | 'lesson-start'
  | 'chat'
  | 'shadowing'
  | 'culture'
  | 'translation'
  | 'immersion'
  | 'flashcards'
  | 'journal'
  | 'reference'
  | 'library'
  | 'roadmap'

// Tutor Chat is excluded entirely (not shown, not a dead link) when Cloud
// Functions aren't deployed yet — see src/config.ts.
const NAV_ITEMS: { id: ViewId; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'lesson', label: 'Lessons', icon: 'lessons' },
  ...(CLOUD_FUNCTIONS_LIVE ? [{ id: 'chat' as ViewId, label: 'Tutor Chat', icon: 'chat' }] : []),
  { id: 'shadowing', label: 'Shadowing', icon: 'shadowing' },
  { id: 'translation', label: 'Translate', icon: 'translate' },
  { id: 'culture', label: 'Culture', icon: 'culture' },
  { id: 'immersion', label: 'Immersion', icon: 'immersion' },
  { id: 'flashcards', label: 'Flashcards', icon: 'flashcards' },
]

/**
 * Guided-stage nav: only Home + Lessons. Everything else (Tutor Chat,
 * Shadowing, Translate, Culture, Immersion, Flashcards) only shows once a
 * learner reaches the 'open' stage — restoring the "strict early, free
 * later" principle CLAUDE.md already describes but that had quietly eroded
 * as each new pillar was bolted onto the nav/home-tiles list unconditionally.
 * Journal, Reference, and Library aren't gated — they're companion tools,
 * not sequenced progress, so they stay reachable at every stage.
 */
const GUIDED_NAV_IDS: ViewId[] = ['home', 'lesson']

const ICON_PATHS: Record<string, string> = {
  home: '<path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/>',
  lessons: '<path d="M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1zm0 0v15"/>',
  chat: '<path d="M21 11a9 9 0 0 1-9 8H8l-5 3 1-6a9 9 0 1 1 17-5Z"/><path d="M7 11h.1m5 0h.1m5 0h.1"/>',
  shadowing: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>',
  culture: '<path d="m3 8 9-5 9 5H3zm1 12h16M2 22h20M6 9v9m6-9v9m6-9v9"/>',
  flashcards:
    '<rect x="5" y="4" width="15" height="16" rx="2" transform="rotate(8 12 12)"/><path d="m4 7-2 11 3 2M9 9h7m-7 4h5"/>',
  translate: '<path d="M7 7h11l-3-3m3 3-3 3"/><path d="M17 17H6l3 3m-3-3 3-3"/>',
  immersion:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.5 4 6 4 9s-1.5 6.5-4 9c-2.5-2.5-4-6-4-9s1.5-6.5 4-9z"/>',
  'sign-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  progress: '<path d="M3 20V10h4v10zm7 0V5h4v15zm7 0V2h4v18z"/>',
  target: '<circle cx="10" cy="14" r="9"/><circle cx="10" cy="14" r="5"/><path d="m10 14 10-10m-4 0h4v4"/>',
  journal: '<path d="M8 2h8l4 4v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>',
  reference: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 4.5v16A2.5 2.5 0 0 0 6.5 23H20"/><path d="M9 7h7m-7 4h5"/>',
  library: '<path d="M4 4v16M9 2v18M14 4v16"/><path d="M19 4.5 22 19l-4.8 1-3-14.5z"/>',
}

function icon(name: string): string {
  return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[name] ?? ''}</svg>`
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

/** One phrase per goal the learner picked in onboarding — falls back to a generic one for a goal not in this list, or none picked. */
const GOAL_TEXT: Partial<Record<Goal, string>> = {
  connect_with_family: 'Conversar con mi familia con más confianza.',
  hold_conversation: 'Sostener una conversación real, sin traducir primero.',
  understand_media: 'Entender películas, música y shows en español.',
  read_novels: 'Leer una novela completa en español.',
  write_fluently: 'Escribir con fluidez y naturalidad.',
  travel_comfortably: 'Viajar y desenvolverme con comodidad en español.',
  school_or_work: 'Usar el español con confianza en la escuela o el trabajo.',
}

function goalText(profile: UserProfile): string {
  const known = profile.goals.find((goal) => GOAL_TEXT[goal])
  return (known && GOAL_TEXT[known]) ?? 'Pensar en español, un poco más cada día.'
}

const SKILL_LABELS: [SkillId, string][] = [
  ['reading', 'Lectura'],
  ['listening', 'Escucha'],
  ['speaking', 'Habla'],
  ['writing', 'Escritura'],
]

function renderLoading(): void {
  app.innerHTML = '<p class="hint">Loading…</p>'
}

function renderBackendUnreachable(error: unknown): void {
  console.error('Backend call failed:', error)
  const detail = error instanceof Error ? error.message : String(error)
  app.innerHTML = `
    <div class="onboarding">
      <h1>Can't reach the backend</h1>
      <p class="hint">
        This needs the Firebase emulators running locally. In another
        terminal: <code>npm run emulators</code>, then reload this page.
      </p>
      <p class="hint error">${detail.replace(/</g, '&lt;')}</p>
    </div>
  `
}

/**
 * Renders the persistent sidebar + top bar once per navigation (re-rendering
 * the whole shell is simpler and safe for an app this size than patching it
 * in place) and returns the empty `#view` element each screen mounts into.
 */
function renderShell(profile: UserProfile, active: ViewId): HTMLElement {
  const theme = themeForDialect(profile.dialect)
  const root = document.documentElement.style
  root.setProperty('--accent', theme.accent)
  root.setProperty('--secondary', theme.secondary)
  root.setProperty('--soft', theme.soft)

  const sideImageUrl = theme.sideImage ? SIDE_IMAGES[theme.sideImage] : undefined
  const isGuided = profile.stage === 'guided'
  const visibleNavItems = isGuided ? NAV_ITEMS.filter((item) => GUIDED_NAV_IDS.includes(item.id)) : NAV_ITEMS

  app.innerHTML = `
    <div class="shell">
      <aside class="side">
        <button class="brand" type="button" data-go="home" aria-label="Home"><span class="flower-logo" aria-hidden="true">✿</span><span aria-hidden="true">Think in<br><em>Spanish</em></span></button>
        <nav class="shell-nav" aria-label="Main navigation">
          ${visibleNavItems.map((item) => {
            // Reading a specific lesson (active === 'lesson-start') still
            // highlights the "Lessons" nav item, same as browsing its catalog.
            const isActive = item.id === active || (item.id === 'lesson' && active === 'lesson-start')
            return `<button type="button" data-go="${item.id}" class="${isActive ? 'active' : ''}" aria-current="${isActive ? 'page' : 'false'}" aria-label="${item.label}">${icon(item.icon)}<span aria-hidden="true">${item.label}</span></button>`
          }).join('')}
          <button type="button" class="mobile-only-navitem" data-go="journal" aria-label="My journal">${icon('journal')}<span aria-hidden="true">Journal</span></button>
          <button type="button" class="mobile-only-navitem" data-go="reference" aria-label="Reference">${icon('reference')}<span aria-hidden="true">Reference</span></button>
          <button type="button" class="mobile-only-navitem" data-go="library" aria-label="Library">${icon('library')}<span aria-hidden="true">Library</span></button>
          <button type="button" class="mobile-only-navitem" data-go="roadmap" aria-label="Your path">${icon('progress')}<span aria-hidden="true">Your path</span></button>
          <button type="button" class="mobile-only-navitem" data-role="sign-out" aria-label="Sign out">${icon('sign-out')}<span aria-hidden="true">Sign out</span></button>
        </nav>
        ${isGuided ? `<p class="guided-note">Guided path — ${CLOUD_FUNCTIONS_LIVE ? 'Tutor Chat, Shadowing,' : 'Shadowing'} and more open up once you're a bit further into Lessons.</p>` : ''}
        <hr class="side-rule">
        <button class="side-action" type="button" data-go="journal" aria-label="My journal">${icon('journal')}<span aria-hidden="true">My journal</span></button>
        <button class="side-action" type="button" data-go="reference" aria-label="Reference">${icon('reference')}<span aria-hidden="true">Reference</span></button>
        <button class="side-action" type="button" data-go="library" aria-label="Library">${icon('library')}<span aria-hidden="true">Library</span></button>
        <button class="side-action" type="button" data-go="roadmap" aria-label="Your path">${icon('progress')}<span aria-hidden="true">Your path</span></button>
        <button class="side-action" type="button" data-role="sign-out" aria-label="Sign out">${icon('sign-out')}<span aria-hidden="true">Sign out</span></button>
        ${sideImageUrl ? `<div class="side-art" style="background-image:url('${sideImageUrl}')" aria-hidden="true"></div>` : ''}
      </aside>
      <main class="workspace">
        <header class="top">
          <span class="dialect-badge">Español · ${escapeHtml(dialectName(profile.dialect))}</span>
        </header>
        <div id="view"></div>
      </main>
    </div>
  `

  app.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.go as ViewId, profile))
  })
  app.querySelectorAll('[data-role="sign-out"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      void signOut()
    })
  })

  return app.querySelector<HTMLElement>('#view')!
}

function navigateTo(id: ViewId, profile: UserProfile): void {
  switch (id) {
    case 'home':
      renderHome(profile)
      break
    case 'lesson':
      openLessonsCatalog(profile)
      break
    case 'lesson-start':
      openLesson(profile)
      break
    case 'chat': {
      const view = renderShell(profile, 'chat')
      mountTutorChat(view, profile, () => renderHome(profile))
      break
    }
    case 'shadowing':
      openShadowing(profile)
      break
    case 'culture':
      openCulture(profile)
      break
    case 'translation':
      openTranslation(profile)
      break
    case 'immersion':
      openImmersion(profile)
      break
    case 'flashcards': {
      const view = renderShell(profile, 'flashcards')
      mountFlashcards(view, profile, () => renderHome(profile))
      break
    }
    case 'journal': {
      const view = renderShell(profile, 'journal')
      mountJournal(view, profile, () => renderHome(profile))
      break
    }
    case 'reference': {
      const view = renderShell(profile, 'reference')
      mountReference(view, profile, () => renderHome(profile))
      break
    }
    case 'library': {
      const view = renderShell(profile, 'library')
      mountLibrary(view, profile, () => renderHome(profile))
      break
    }
    case 'roadmap': {
      const view = renderShell(profile, 'roadmap')
      mountRoadmap(view, profile, () => renderHome(profile))
      break
    }
  }
}

/**
 * With no `lessonId`, opens the single next-due lesson (the home hero CTA's
 * one-click path). With one, opens that specific lesson instead — used by
 * the catalog to let a learner re-read a lesson they've already completed.
 * Either way it goes through `renderShell(..., 'lesson-start')`, not
 * `'lesson'`, so the Lessons nav item still highlights (see renderShell)
 * without the catalog view itself being what's on screen.
 */
function openLesson(profile: UserProfile, lessonId?: string): void {
  const view = renderShell(profile, 'lesson-start')
  const available = lessonsForDialect(profile.dialect)
  const lesson = lessonId ? available.find((l) => l.id === lessonId) : nextLesson(available, profile.completedLessonIds)
  if (!lesson) {
    view.innerHTML = `
      <div class="onboarding">
        <h1>No lessons due</h1>
        <p class="hint">You've completed every lesson available for your dialect so far — more are on the way.</p>
      </div>
    `
    return
  }
  const chapterNo = available.findIndex((l) => l.id === lesson.id) + 1
  const theme = themeForDialect(profile.dialect)
  const heroImageUrl = theme.heroImage ? HERO_IMAGES[theme.heroImage] : undefined
  mountLesson(view, profile, lesson, chapterNo, heroImageUrl, (updatedProfile) => renderHome(updatedProfile), () => openLessonsCatalog(profile))
}

/** The V2 "editorial" lesson catalog: every lesson in order, with real completed/current/locked state — not a demo list that lets you jump anywhere. */
function openLessonsCatalog(profile: UserProfile): void {
  const view = renderShell(profile, 'lesson')
  const available = lessonsForDialect(profile.dialect)
  const current = nextLesson(available, profile.completedLessonIds)

  view.innerHTML = `
    <div class="subhead">
      <div class="eyebrow">Tu camino · the lesson library</div>
      <h1>Aprende a tu ritmo.</h1>
      <p>Understand the language, then make it your own.</p>
    </div>
    <div class="lesson-catalog">
      ${available
        .map((lesson, i) => {
          const done = profile.completedLessonIds.includes(lesson.id)
          const isCurrent = current?.id === lesson.id
          const locked = !done && !isCurrent
          return `
          <button type="button" class="lesson-cover ${locked ? 'locked' : ''}" ${locked ? 'disabled aria-disabled="true"' : `data-lesson-id="${lesson.id}"`} aria-label="${escapeHtml(lesson.title)}${done ? ' (completed)' : locked ? ' (locked)' : ''}">
            <div class="cover-placeholder" aria-hidden="true">${done ? '✓' : String(i + 1).padStart(2, '0')}</div>
            <div aria-hidden="true">
              <span class="cover-no">CAPÍTULO ${String(i + 1).padStart(2, '0')}${done ? ' · DONE' : locked ? ' · LOCKED' : ' · UP NEXT'}</span>
              <h3>${escapeHtml(lesson.title)}</h3>
              <p>${escapeHtml(lesson.objective)}</p>
            </div>
          </button>`
        })
        .join('')}
    </div>
  `

  view.querySelectorAll<HTMLButtonElement>('[data-lesson-id]').forEach((btn) => {
    btn.addEventListener('click', () => openLesson(profile, btn.dataset.lessonId))
  })
}

function openShadowing(profile: UserProfile): void {
  const view = renderShell(profile, 'shadowing')
  const available = shadowingPhrasesForDialect(profile.dialect)
  const phrase = nextShadowingPhrase(available, profile.completedShadowingIds)
  if (!phrase) {
    view.innerHTML = `
      <div class="onboarding">
        <h1>No shadowing phrases due</h1>
        <p class="hint">You've practiced every phrase available for your dialect so far — more are on the way.</p>
      </div>
    `
    return
  }
  const phraseNo = available.findIndex((p) => p.id === phrase.id) + 1
  // Only Puerto Rico has a commissioned postcard illustration — same honest
  // "no imagery for a dialect we didn't design one for" rule as everywhere else.
  const postcardUrl = profile.dialect === 'pr' ? prPostcard : undefined
  mountShadowing(
    view,
    profile,
    phrase,
    phraseNo,
    available.length,
    postcardUrl,
    (updatedProfile) => renderHome(updatedProfile),
    () => renderHome(profile),
  )
}

function openCulture(profile: UserProfile): void {
  const view = renderShell(profile, 'culture')
  const rawEntry = cultureEntryForDialect(profile.dialect)
  const entry = nextCultureEntry(rawEntry, profile.completedCultureIds)
  if (!entry) {
    const message = rawEntry
      ? "You've already gone through your dialect's Culture page — nothing new yet."
      : "There's no researched Culture content for your dialect yet (only Spain, Mexico, and Puerto Rico have it so far) — rather than guess at history, this just stays empty for now."
    view.innerHTML = `
      <div class="onboarding">
        <h1>Culture</h1>
        <p class="hint">${message}</p>
      </div>
    `
    return
  }
  const cultureTheme = themeForDialect(profile.dialect)
  const cultureHeroUrl = cultureTheme.heroImage ? HERO_IMAGES[cultureTheme.heroImage] : undefined
  mountCulture(view, profile, entry, cultureHeroUrl, (updatedProfile) => renderHome(updatedProfile), () => renderHome(profile))
}

function openTranslation(profile: UserProfile): void {
  const view = renderShell(profile, 'translation')
  const available = translationItemsForDialect(profile.dialect)
  const item = nextTranslationItem(available, profile.completedTranslationIds)
  if (!item) {
    view.innerHTML = `
      <div class="onboarding">
        <h1>No translation exercises due</h1>
        <p class="hint">You've completed every Bidirectional Translation exercise available for your dialect so far — more are on the way.</p>
      </div>
    `
    return
  }
  const itemNo = available.findIndex((i) => i.id === item.id) + 1
  mountTranslationPractice(
    view,
    profile,
    item,
    itemNo,
    available.length,
    (updatedProfile) => renderHome(updatedProfile),
    () => renderHome(profile),
  )
}

function openImmersion(profile: UserProfile): void {
  const view = renderShell(profile, 'immersion')
  if (!immersionDue(profile.immersionCompleted)) {
    view.innerHTML = `
      <div class="onboarding">
        <h1>Immersion</h1>
        <p class="hint">You've already gone through this page and saved your reflection — nothing new yet, but it's always here to revisit.</p>
      </div>
    `
    return
  }
  mountImmersion(view, profile, (updatedProfile) => renderHome(updatedProfile), () => renderHome(profile))
}

function renderHome(profile: UserProfile): void {
  const view = renderShell(profile, 'home')
  const lesson = nextLesson(lessonsForDialect(profile.dialect), profile.completedLessonIds)
  const shadowingPhrase = nextShadowingPhrase(shadowingPhrasesForDialect(profile.dialect), profile.completedShadowingIds)
  const cultureEntry = nextCultureEntry(cultureEntryForDialect(profile.dialect), profile.completedCultureIds)
  const translationItem = nextTranslationItem(translationItemsForDialect(profile.dialect), profile.completedTranslationIds)
  const theme = themeForDialect(profile.dialect)
  const isOpen = profile.stage === 'open'

  // Guided stage shows no tiles at all — just the hero lesson CTA below —
  // same "strict early, free later" gate as the sidebar (see GUIDED_NAV_IDS).
  const tiles: { id: ViewId; iconName: string; label: string; desc: string; cls: string; art?: string; done: boolean }[] = !isOpen
    ? []
    : [
        { id: 'lesson' as ViewId, iconName: 'lessons', label: 'Lessons', desc: 'Grammar, vocabulary and everyday expressions.', cls: 'lessons', art: tileCulture, done: !lesson },
        ...(CLOUD_FUNCTIONS_LIVE
          ? [{ id: 'chat' as ViewId, iconName: 'chat', label: 'Tutor Chat', desc: 'Practica una conversación real.', cls: 'chat', art: tileChat, done: false }]
          : []),
        { id: 'shadowing', iconName: 'shadowing', label: 'Shadowing', desc: 'Mejora tu pronunciación y ritmo.', cls: 'shadowing', art: tileShadowing, done: !shadowingPhrase },
        { id: 'translation', iconName: 'translate', label: 'Translate', desc: 'Traducción bidireccional — ida y vuelta.', cls: 'translation', done: !translationItem },
        { id: 'culture', iconName: 'culture', label: 'Culture', desc: 'La historia, la gente y el español.', cls: 'culture', art: tileCulture, done: !cultureEntry },
        { id: 'immersion', iconName: 'immersion', label: 'Immersion', desc: 'Hábitos diarios, métodos reales e historias.', cls: 'immersion', done: !immersionDue(profile.immersionCompleted) },
        { id: 'flashcards', iconName: 'flashcards', label: 'Flashcards', desc: 'Repasa lo que has aprendido.', cls: 'flashcards', art: tileFlashcards, done: false },
      ]

  const heroImageUrl = theme.heroImage ? HERO_IMAGES[theme.heroImage] : undefined
  // Light-tier dialects have no commissioned photo, but the hero should still
  // look like *their* dialect, not one fixed generic gradient — built from
  // this dialect's own accent/secondary rather than a hardcoded pair.
  const heroBg = heroImageUrl ? '' : `background-image:linear-gradient(135deg, ${theme.secondary}, ${theme.accent})`

  view.innerHTML = `
    <div class="greeting">
      <h1>¡Qué bueno verte!</h1>
      <p>A little closer to thinking in Spanish.</p>
    </div>
    <div class="home-grid">
      <div>
        ${
          !isOpen
            ? `
        <div class="hero" style="${heroBg}">
          ${heroImageUrl ? `<div class="hero-photo" style="background-image:url('${heroImageUrl}')"></div>` : ''}
          <div class="hero-text">
            <div class="eyebrow">Tu próxima lección · your next lesson</div>
            <h2>${lesson ? escapeHtml(lesson.title) : 'All caught up'}</h2>
            <p>${lesson ? escapeHtml(lesson.objective) : 'No new lessons for your dialect right now.'}</p>
            ${lesson ? '<button type="button" class="primary" data-go="lesson-start">Start lesson <span>→</span></button>' : ''}
          </div>
        </div>
        `
            : ''
        }
        ${
          isOpen
            ? `
        <div class="section-title"><h2>¿Qué hacemos hoy?</h2></div>
        <div class="tiles all-tiles">
          ${tiles
            .map(
              (tile) => `
            <button type="button" class="tile ${tile.cls}" data-go="${tile.id}" aria-label="${tile.label}${tile.done ? ' (done)' : ''}">
              ${icon(tile.iconName)}
              <h3 aria-hidden="true">${tile.label}${tile.done ? ' <span class="hint" style="font-size:11px;">(done)</span>' : ''}</h3>
              <p aria-hidden="true">${tile.desc}</p>
              ${tile.art ? `<img class="art" src="${tile.art}" alt="">` : ''}
            </button>
          `,
            )
            .join('')}
        </div>
        `
            : `
        <p class="guided-home-note">One lesson at a time for now — ${CLOUD_FUNCTIONS_LIVE ? 'Tutor Chat, Shadowing,' : 'Shadowing,'} Translate, Culture, Immersion, and Flashcards all open up together once you're a bit further into Lessons.</p>
        `
        }
        <button type="button" class="home-journal-link" data-go="journal" aria-label="Mi diario de español — Words, reflections and little victories.">
          <div aria-hidden="true"><strong>Mi diario de español</strong><br><span>Words, reflections and little victories.</span></div>
          <b aria-hidden="true">↗</b>
        </button>
        <button type="button" class="home-journal-link" data-go="reference" aria-label="Reference — Grammar quick-lookup and a real reading list, no lesson to complete.">
          <div aria-hidden="true"><strong>Reference</strong><br><span>Grammar quick-lookup and a real reading list, no lesson to complete.</span></div>
          <b aria-hidden="true">↗</b>
        </button>
        <button type="button" class="home-journal-link" data-go="library" aria-label="Library — Your own textbooks, readers, and research essays, private to your account.">
          <div aria-hidden="true"><strong>Library</strong><br><span>Your own textbooks, readers, and research essays, private to your account.</span></div>
          <b aria-hidden="true">↗</b>
        </button>
        <div class="bottom-note">
          <span>Poco a poco, palabra a palabra.</span>
          <span>Tu espacio para pensar en español.</span>
        </div>
      </div>
      <aside class="rail">
        <div class="panel">
          <h2>${icon('progress')} Mi progreso</h2>
          ${SKILL_LABELS.map(
            ([key, label]) => `
            <div class="skill">
              <div class="skill-label"><span>${label}</span><span>${profile.skillsAtStart[key]} / 4</span></div>
              <div class="track"><b style="width:${profile.skillsAtStart[key] * 25}%"></b></div>
            </div>
          `,
          ).join('')}
        </div>
        <div class="panel goal">
          <h2>${icon('target')} Mi meta</h2>
          <p>${escapeHtml(goalText(profile))}</p>
          <span class="flower-logo" aria-hidden="true">✿</span>
        </div>
        ${
          profile.dialect === 'pr'
            ? `
        <figure class="postcard">
          <img src="${prPostcard}" alt="Illustration of a Puerto Rico coastal sunset">
          <figcaption>Un día a la vez.</figcaption>
        </figure>
        `
            : ''
        }
      </aside>
    </div>
  `

  view.querySelectorAll<HTMLElement>('[data-go]').forEach((el) => {
    el.addEventListener('click', () => navigateTo(el.dataset.go as ViewId, profile))
  })
}

renderLoading()

watchAuthState((user) => {
  if (!user) {
    mountAuth(app, prHero)
    return
  }

  renderLoading()

  getProfile(user.uid)
    .then((profile) => {
      const route = computeRoute(user, profile)
      if (route === 'home' && profile) {
        renderHome(profile)
        return
      }
      // route === 'onboarding' (or a profile that failed to load as
      // expected shouldn't happen given computeRoute, but mounting
      // onboarding is the safe fallback either way).
      mountOnboarding(app, (answers) => {
        const newProfile = computeInitialProfile(user.uid, answers)
        createProfile(newProfile)
          .then(() => {
            void addJournalEntry(newProfile.uid, 'milestone', 'Created a learning plan', goalText(newProfile))
            renderHome(newProfile)
          })
          .catch(renderBackendUnreachable)
      })
    })
    .catch(renderBackendUnreachable)
})
