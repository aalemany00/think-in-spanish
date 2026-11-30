import './style.css'
import { signOut, watchAuthState } from './auth.ts'
import { computeInitialProfile } from './logic/onboarding.ts'
import { computeRoute } from './logic/route.ts'
import { nextLesson } from './logic/curriculum.ts'
import { nextShadowingPhrase } from './logic/shadowing.ts'
import { nextCultureEntry } from './logic/culture.ts'
import { lessonsForDialect } from './content/lessons.ts'
import { shadowingPhrasesForDialect } from './content/shadowing.ts'
import { cultureEntryForDialect } from './content/culture.ts'
import { createProfile, getProfile } from './data/profile.ts'
import type { UserProfile } from './types.ts'
import { mountAuth } from './ui/auth.ts'
import { mountCulture } from './ui/culture.ts'
import { mountFlashcards } from './ui/flashcards.ts'
import { mountLesson } from './ui/lesson.ts'
import { mountOnboarding } from './ui/onboarding.ts'
import { mountShadowing } from './ui/shadowing.ts'
import { mountTutorChat } from './ui/tutorChat.ts'

const app = document.querySelector<HTMLDivElement>('#app')!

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

function openLesson(profile: UserProfile): void {
  const lesson = nextLesson(lessonsForDialect(profile.dialect), profile.completedLessonIds)
  if (!lesson) {
    app.innerHTML = `
      <div class="onboarding">
        <h1>No lessons due</h1>
        <p class="hint">You've completed every lesson available for your dialect so far — more are on the way.</p>
        <div class="nav"><button type="button" data-role="back">Back</button></div>
      </div>
    `
    app.querySelector('[data-role="back"]')?.addEventListener('click', () => renderHome(profile))
    return
  }
  mountLesson(app, profile, lesson, (updatedProfile) => renderHome(updatedProfile), () => renderHome(profile))
}

function openShadowing(profile: UserProfile): void {
  const phrase = nextShadowingPhrase(shadowingPhrasesForDialect(profile.dialect), profile.completedShadowingIds)
  if (!phrase) {
    app.innerHTML = `
      <div class="onboarding">
        <h1>No shadowing phrases due</h1>
        <p class="hint">You've practiced every phrase available for your dialect so far — more are on the way.</p>
        <div class="nav"><button type="button" data-role="back">Back</button></div>
      </div>
    `
    app.querySelector('[data-role="back"]')?.addEventListener('click', () => renderHome(profile))
    return
  }
  mountShadowing(app, profile, phrase, (updatedProfile) => renderHome(updatedProfile), () => renderHome(profile))
}

function openCulture(profile: UserProfile): void {
  const rawEntry = cultureEntryForDialect(profile.dialect)
  const entry = nextCultureEntry(rawEntry, profile.completedCultureIds)
  if (!entry) {
    const message = rawEntry
      ? "You've already gone through your dialect's Culture page — nothing new yet."
      : "There's no researched Culture content for your dialect yet (only Spain, Mexico, and Puerto Rico have it so far) — rather than guess at history, this just stays empty for now."
    app.innerHTML = `
      <div class="onboarding">
        <h1>Culture</h1>
        <p class="hint">${message}</p>
        <div class="nav"><button type="button" data-role="back">Back</button></div>
      </div>
    `
    app.querySelector('[data-role="back"]')?.addEventListener('click', () => renderHome(profile))
    return
  }
  mountCulture(app, profile, entry, (updatedProfile) => renderHome(updatedProfile), () => renderHome(profile))
}

function renderHome(profile: UserProfile): void {
  const lesson = nextLesson(lessonsForDialect(profile.dialect), profile.completedLessonIds)
  const shadowingPhrase = nextShadowingPhrase(shadowingPhrasesForDialect(profile.dialect), profile.completedShadowingIds)
  const cultureEntry = nextCultureEntry(cultureEntryForDialect(profile.dialect), profile.completedCultureIds)

  const guidedSection = `
    <div class="skill-row">
      <span class="hint">Today's lesson</span>
      <h2 style="margin:0; font-size:20px;">${lesson ? lesson.title : "You're caught up"}</h2>
      <p class="hint">${lesson ? lesson.objective : 'No new lessons for your dialect right now.'}</p>
      ${lesson ? '<div class="nav"><button type="button" data-role="lesson">Start</button></div>' : ''}
    </div>
    <p class="hint">Tutor chat, shadowing, culture, and flashcards are also open any time if you'd rather do those first.</p>
    <div class="nav">
      <button type="button" data-role="tutor">Tutor chat</button>
      <button type="button" data-role="shadowing">Shadowing</button>
      <button type="button" data-role="culture">Culture</button>
      <button type="button" data-role="flashcards">Flashcards</button>
    </div>
  `

  const openSection = `
    <p class="hint">You've got enough of a base to pick what to practice yourself.</p>
    <div class="nav">
      <button type="button" data-role="lesson">Lessons${lesson ? '' : ' (done)'}</button>
      <button type="button" data-role="tutor">Tutor chat</button>
      <button type="button" data-role="shadowing">Shadowing${shadowingPhrase ? '' : ' (done)'}</button>
      <button type="button" data-role="culture">Culture${cultureEntry ? '' : ' (done)'}</button>
      <button type="button" data-role="flashcards">Flashcards</button>
    </div>
  `

  app.innerHTML = `
    <div class="onboarding">
      <h1>Welcome back</h1>
      <dl class="review">
        <dt>Dialect</dt><dd>${profile.dialect}</dd>
        <dt>Level</dt><dd>${profile.level.replace('_', ' ')}</dd>
        <dt>Stage</dt><dd>${profile.stage}</dd>
      </dl>
      ${profile.stage === 'guided' ? guidedSection : openSection}
      <div class="nav">
        <button type="button" data-role="sign-out">Sign out</button>
      </div>
    </div>
  `
  app.querySelector('[data-role="lesson"]')?.addEventListener('click', () => openLesson(profile))
  app.querySelector('[data-role="tutor"]')?.addEventListener('click', () => {
    mountTutorChat(app, profile, () => renderHome(profile))
  })
  app.querySelector('[data-role="shadowing"]')?.addEventListener('click', () => openShadowing(profile))
  app.querySelector('[data-role="culture"]')?.addEventListener('click', () => openCulture(profile))
  app.querySelector('[data-role="flashcards"]')?.addEventListener('click', () => {
    mountFlashcards(app, profile, () => renderHome(profile))
  })
  app.querySelector('[data-role="sign-out"]')?.addEventListener('click', () => {
    void signOut()
  })
}

renderLoading()

watchAuthState((user) => {
  if (!user) {
    mountAuth(app)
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
          .then(() => renderHome(newProfile))
          .catch(renderBackendUnreachable)
      })
    })
    .catch(renderBackendUnreachable)
})
