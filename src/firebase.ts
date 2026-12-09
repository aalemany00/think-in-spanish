import { type FirebaseApp, initializeApp } from 'firebase/app'
import { type Auth, connectAuthEmulator, getAuth } from 'firebase/auth'
import { connectFirestoreEmulator, type Firestore, initializeFirestore } from 'firebase/firestore'

// The real `think-in-spanish` Firebase project's config (Project settings →
// General → Your apps → SDK setup and configuration). Safe to commit: this
// config is restricted by firestore.rules, not by being secret — see
// CLAUDE.md. Local dev still runs entirely against the emulator suite (see
// the `import.meta.env.DEV` block below and README "Run locally with real
// accounts") — these real values only take effect in a production build.
//
// Only Auth + Firestore now — Functions and Storage were both dropped
// 2026-12-09 in favor of a Cloudflare Worker relay (`cf-worker/`) and
// per-device IndexedDB file storage (`src/data/localFiles.ts`); see
// CLAUDE.md "Card-free deployment" for why.
const firebaseConfig = {
  apiKey: 'AIzaSyAcHF54Dxc-vdS__abYOSfiMgF0otuhKGk',
  authDomain: 'think-in-spanish.firebaseapp.com',
  projectId: 'think-in-spanish',
  messagingSenderId: '697788626113',
  appId: '1:697788626113:web:08f0534255117081209040',
}

export const app: FirebaseApp = initializeApp(firebaseConfig)
export const auth: Auth = getAuth(app)
// `ignoreUndefinedProperties`: UserProfile has several optional fields
// (motivationOther, goalOther, struggleOther) that are `undefined` whenever
// the learner didn't pick "other" — Firestore's setDoc() otherwise throws
// on any field whose value is literally `undefined` (found live, in the
// emulator: "Unsupported field value: undefined in field motivationOther").
export const db: Firestore = initializeFirestore(app, { ignoreUndefinedProperties: true })

// Every local dev run talks to the emulator suite, never a real project —
// run `npm run emulators` alongside `npm run dev`. Swap this for a real
// `projectId` above (and drop this block) only when actually deploying.
if (import.meta.env.DEV) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
