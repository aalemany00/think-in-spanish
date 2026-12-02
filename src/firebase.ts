import { type FirebaseApp, initializeApp } from 'firebase/app'
import { type Auth, connectAuthEmulator, getAuth } from 'firebase/auth'
import { connectFirestoreEmulator, type Firestore, initializeFirestore } from 'firebase/firestore'
import { connectFunctionsEmulator, type Functions, getFunctions } from 'firebase/functions'
import { connectStorageEmulator, type FirebaseStorage, getStorage } from 'firebase/storage'

// Fill these in from your own Firebase project (Project settings → General →
// Your apps → SDK setup and configuration) once you deploy for real. Safe to
// commit: this config is restricted by firestore.rules, not by being secret
// — see CLAUDE.md. `projectId` and `storageBucket` can stay as the "demo-"
// values below for local dev against the emulators (see README "Run locally
// with real accounts") — the "demo-" prefix is what lets the emulators run
// with no real project, no login, and no billing. Unlike the other fields
// here, `storageBucket` is actually read by the Storage SDK to build its
// request URL even when talking to the emulator (`connectStorageEmulator`
// only redirects *where* the request goes, not which bucket it asks for) —
// leaving it as a literal placeholder 404s every file, found live.
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'demo-think-in-spanish',
  storageBucket: 'demo-think-in-spanish.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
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
