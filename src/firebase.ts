import { type FirebaseApp, initializeApp } from 'firebase/app'
import { type Auth, connectAuthEmulator, getAuth } from 'firebase/auth'
import { connectFirestoreEmulator, type Firestore, initializeFirestore } from 'firebase/firestore'
import { connectFunctionsEmulator, type Functions, getFunctions } from 'firebase/functions'
import { connectStorageEmulator, type FirebaseStorage, getStorage } from 'firebase/storage'

// The real `think-in-spanish` Firebase project's config (Project settings →
// General → Your apps → SDK setup and configuration). Safe to commit: this
// config is restricted by firestore.rules, not by being secret — see
// CLAUDE.md. Local dev still runs entirely against the emulator suite (see
// the `import.meta.env.DEV` block below and README "Run locally with real
// accounts") — these real values only take effect in a production build.
//
// Storage itself is NOT yet enabled on this project: Firebase changed its
// policy so Storage requires the paid Blaze plan to turn on at all, even
// before any real usage — found live while going through this setup, not
// assumed from older docs. `storageBucket` below is still the project's
// real bucket name (Firebase assigns it at project creation regardless of
// whether Storage is enabled), so flipping Storage on later needs no code
// change here — only enabling the product itself in the console, same as
// Phase 2's Cloud Functions.
const firebaseConfig = {
  apiKey: 'AIzaSyAcHF54Dxc-vdS__abYOSfiMgF0otuhKGk',
  authDomain: 'think-in-spanish.firebaseapp.com',
  projectId: 'think-in-spanish',
  storageBucket: 'think-in-spanish.firebasestorage.app',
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
export const functions: Functions = getFunctions(app)
// Backs the personal textbook library (src/content/library.ts) — every file
// lives under `users/{uid}/library/...`, scoped to its own uid by
// storage.rules, the same per-user-isolation pattern firestore.rules uses.
export const storage: FirebaseStorage = getStorage(app)

// Every local dev run talks to the emulator suite, never a real project —
// run `npm run emulators` alongside `npm run dev`. Swap this for a real
// `projectId` above (and drop this block) only when actually deploying.
if (import.meta.env.DEV) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
  connectFunctionsEmulator(functions, '127.0.0.1', 5001)
  connectStorageEmulator(storage, '127.0.0.1', 9199)
}
