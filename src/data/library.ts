import { getDownloadURL, ref } from 'firebase/storage'
import { storage } from '../firebase.ts'

/**
 * Resolves one library file to a real, time-limited download URL, scoped to
 * the signed-in user's own uid by `storage.rules` — no file here is ever
 * reachable by anyone else, signed in or not. Throws (caller shows a
 * friendly message) when the file hasn't been uploaded yet — expected until
 * `scripts/uploadLibrary.mjs` has been run against this uid.
 */
export function getLibraryFileUrl(uid: string, storagePath: string): Promise<string> {
  return getDownloadURL(ref(storage, `users/${uid}/library/${storagePath}`))
}
