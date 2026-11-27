import { type FirebaseApp, initializeApp } from 'firebase/app'
import { type Auth, connectAuthEmulator, getAuth } from 'firebase/auth'
import { connectFirestoreEmulator, type Firestore, getFirestore } from 'firebase/firestore'

// Fill these in from your own Firebase project (Project settings → General →
// Your apps → SDK setup and configuration) once you deploy for real. Safe to
// commit: this config is restricted by firestore.rules, not by being secret
// — see CLAUDE.md. `projectId` can stay as the "demo-" value below for local
// dev against the emulators (see README "Run locally with real accounts") —
// the "demo-" prefix is what lets the emulators run with no real project,
// no login, and no billing.
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'demo-think-in-spanish',
  storageBucket: 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
}

export const app: FirebaseApp = initializeApp(firebaseConfig)
export const auth: Auth = getAuth(app)
export const db: Firestore = getFirestore(app)

// Every local dev run talks to the emulator suite, never a real project —
// run `npm run emulators` alongside `npm run dev`. Swap this for a real
// `projectId` above (and drop this block) only when actually deploying.
if (import.meta.env.DEV) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
