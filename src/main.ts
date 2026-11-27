import './style.css'
import { mountOnboarding } from './ui/onboarding.ts'
import { computeInitialProfile } from './logic/onboarding.ts'

const app = document.querySelector<HTMLDivElement>('#app')!

// Not wired to Firebase yet (no project/account exists — see README "Setup").
// This renders the computed starting profile so the wizard is reviewable
// end to end today; signing up + saving it to Firestore is the next step.
mountOnboarding(app, (answers) => {
  const profile = computeInitialProfile('demo-user', answers)
  app.innerHTML = `
    <div class="onboarding">
      <h1>Onboarding complete</h1>
      <p>Not saved anywhere yet (no Firebase project/account exists). Here's the computed profile:</p>
      <pre>${JSON.stringify(profile, null, 2)}</pre>
    </div>
  `
})
