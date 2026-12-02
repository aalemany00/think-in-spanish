#!/usr/bin/env node
/**
 * Uploads everything under resources/textbooks/ and
 * resources/puerto-rico-diaspora/ (gitignored, local-only — see each
 * folder's own README) to Firebase Storage, under your own uid, so the
 * in-app Library page (src/ui/library.ts) can read them back. Nothing here
 * ever touches git — this script only talks to Firebase.
 *
 * Walks the real folders rather than reading src/content/library.ts, so a
 * run always uploads exactly what's on disk; src/logic/library.test.ts
 * checks the catalog's own storagePath values stay in sync with this same
 * folder structure.
 *
 * Usage — against the local emulator (safe, no real project needed):
 *   npm run emulators            (in one terminal)
 *   npm run upload-library -- --emulator <uid>
 *   (<uid> is the test account's uid, e.g. from the emulator Auth UI at
 *   http://127.0.0.1:4000/auth)
 *
 * Usage — against your real, deployed Firebase project:
 *   1. Fill in the real config in src/firebase.ts first (this script reads
 *      the same six values from these env vars, so set them in your own
 *      shell — never commit them):
 *        FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID,
 *        FIREBASE_STORAGE_BUCKET, FIREBASE_MESSAGING_SENDER_ID, FIREBASE_APP_ID
 *   2. Also set LIBRARY_UPLOAD_EMAIL and LIBRARY_UPLOAD_PASSWORD to your
 *      own real account's sign-in — this script signs in exactly like the
 *      app does, so storage.rules' per-uid check applies the same way.
 *   3. npm run upload-library
 *
 * Either way this uploads to the signed-in account's own uid automatically
 * — you never pass a uid for a real run, only the --emulator smoke test
 * above (where signing in for real is extra friction you don't need).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { connectStorageEmulator, getStorage, ref, uploadBytes } from 'firebase/storage'

const useEmulator = process.argv.includes('--emulator')
const emulatorUid = useEmulator ? process.argv[process.argv.indexOf('--emulator') + 1] : undefined

if (useEmulator && !emulatorUid) {
  console.error('Usage: npm run upload-library -- --emulator <test-account-uid>')
  process.exit(1)
}

const firebaseConfig = useEmulator
  ? { apiKey: 'demo-key', authDomain: 'demo-think-in-spanish.firebaseapp.com', projectId: 'demo-think-in-spanish', storageBucket: 'demo-think-in-spanish.appspot.com' }
  : {
      apiKey: requireEnv('FIREBASE_API_KEY'),
      authDomain: requireEnv('FIREBASE_AUTH_DOMAIN'),
      projectId: requireEnv('FIREBASE_PROJECT_ID'),
      storageBucket: requireEnv('FIREBASE_STORAGE_BUCKET'),
      messagingSenderId: requireEnv('FIREBASE_MESSAGING_SENDER_ID'),
      appId: requireEnv('FIREBASE_APP_ID'),
    }

function requireEnv(name) {
  const value = process.env[name]
  if (!value) {
    console.error(`Missing required env var ${name} (see scripts/uploadLibrary.mjs's own header for the full list).`)
    process.exit(1)
  }
  return value
}

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const storage = getStorage(app)

let uid
if (useEmulator) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectStorageEmulator(storage, '127.0.0.1', 9199)
  uid = emulatorUid
  console.log(`Uploading to the local Storage emulator, under users/${uid}/library/ (no real sign-in needed for the emulator).`)
} else {
  const email = requireEnv('LIBRARY_UPLOAD_EMAIL')
  const password = requireEnv('LIBRARY_UPLOAD_PASSWORD')
  const credential = await signInWithEmailAndPassword(auth, email, password)
  uid = credential.user.uid
  console.log(`Signed in as ${email} — uploading to your real account, users/${uid}/library/.`)
}

function walk(dir) {
  let files = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) files = files.concat(walk(full))
    else files.push(full)
  }
  return files
}

const SOURCE_DIRS = ['resources/textbooks', 'resources/puerto-rico-diaspora']
const files = SOURCE_DIRS.flatMap((dir) => {
  try {
    return walk(dir)
  } catch {
    console.warn(`Skipping ${dir} — not found locally.`)
    return []
  }
}).filter((path) => !path.endsWith('README.md') && !path.endsWith('.crdownload'))

console.log(`Found ${files.length} files to upload.`)

let uploaded = 0
let failed = 0
for (const localPath of files) {
  const storagePath = relative('resources', localPath).replaceAll('\\', '/')
  const destination = `users/${uid}/library/${storagePath}`
  try {
    const bytes = readFileSync(localPath)
    await uploadBytes(ref(storage, destination), bytes)
    uploaded += 1
    console.log(`  ✓ ${storagePath}`)
  } catch (err) {
    failed += 1
    console.error(`  ✗ ${storagePath} — ${err instanceof Error ? err.message : String(err)}`)
  }
}

console.log(`\nDone: ${uploaded} uploaded, ${failed} failed, out of ${files.length} total.`)
process.exit(failed > 0 ? 1 : 0)
