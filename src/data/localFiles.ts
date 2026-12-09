/**
 * Per-device file storage via IndexedDB — replaces Firebase Storage (which
 * needs the paid Blaze plan, which this project deliberately avoids; see
 * CLAUDE.md "Card-free deployment"). Used for both "Your own books"
 * uploads and the Library pillar's curated files. The real tradeoff,
 * accepted deliberately: a file lives only on the device that stored it,
 * not synced across a learner's other devices the way Firestore data is —
 * everything else (progress, profile, book metadata/assessments) still
 * syncs normally.
 */

const DB_NAME = 'think-in-spanish-files'
const DB_VERSION = 1
const STORE_NAME = 'files'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not open local file storage.'))
  })
}

export async function putLocalFile(key: string, blob: Blob): Promise<void> {
  const db = await openDb()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).put(blob, key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('Could not save this file locally.'))
    })
  } finally {
    db.close()
  }
}

export async function getLocalFile(key: string): Promise<Blob | null> {
  const db = await openDb()
  try {
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const request = tx.objectStore(STORE_NAME).get(key)
      request.onsuccess = () => resolve((request.result as Blob | undefined) ?? null)
      request.onerror = () => reject(request.error ?? new Error('Could not read this file locally.'))
    })
  } finally {
    db.close()
  }
}

export async function hasLocalFile(key: string): Promise<boolean> {
  return (await getLocalFile(key)) !== null
}

/** Same store as the Blob helpers above, just for a plain structured-cloneable value instead — used to cache a Library book's extracted chapter outline (src/data/library.ts) without re-running extraction every visit. */
export async function putLocalValue<T>(key: string, value: T): Promise<void> {
  const db = await openDb()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).put(value, key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('Could not save this value locally.'))
    })
  } finally {
    db.close()
  }
}

export async function getLocalValue<T>(key: string): Promise<T | null> {
  const db = await openDb()
  try {
    return await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const request = tx.objectStore(STORE_NAME).get(key)
      request.onsuccess = () => resolve((request.result as T | undefined) ?? null)
      request.onerror = () => reject(request.error ?? new Error('Could not read this value locally.'))
    })
  } finally {
    db.close()
  }
}

export async function deleteLocalFile(key: string): Promise<void> {
  const db = await openDb()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).delete(key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('Could not delete this local file.'))
    })
  } finally {
    db.close()
  }
}
