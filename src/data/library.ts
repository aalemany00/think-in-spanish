import { getLocalFile, hasLocalFile, putLocalFile } from './localFiles.ts'
import { LIBRARY_ITEMS, type LibraryFile } from '../content/library.ts'

/** IndexedDB key for one catalog file — stable per `storagePath`, shared across any account signed into this device (the Library catalog is Adrian's own curated collection, not per-user data). */
function localKeyFor(storagePath: string): string {
  return `library/${storagePath}`
}

/** The last path segment of a catalog `storagePath` — what a real file picker shows as the selected file's own `.name`. */
function basenameOf(storagePath: string): string {
  return storagePath.split('/').pop() ?? storagePath
}

export function isLibraryFileLoaded(storagePath: string): Promise<boolean> {
  return hasLocalFile(localKeyFor(storagePath))
}

export function getLibraryFileBlob(storagePath: string): Promise<Blob | null> {
  return getLocalFile(localKeyFor(storagePath))
}

export interface LoadLibraryFilesResult {
  matchedCount: number
  unmatchedFileNames: string[]
}

/**
 * Matches a batch of locally-picked files against every `storagePath` in the
 * whole catalog by filename, and stores each match in this device's
 * IndexedDB (see localFiles.ts) — replaces uploading to Firebase Storage,
 * per Adrian's own simplification ("the site can store those files on the
 * machine uploading them"). Safe to run more than once: Adrian's files live
 * across a few different folders on disk, so picking them in a few batches
 * (one folder at a time) is expected, not an error case.
 */
export async function loadLibraryFiles(files: FileList | File[]): Promise<LoadLibraryFilesResult> {
  const allFiles: LibraryFile[] = LIBRARY_ITEMS.flatMap((item) => item.files)
  const byBasename = new Map(allFiles.map((f) => [basenameOf(f.storagePath), f]))

  let matchedCount = 0
  const unmatchedFileNames: string[] = []
  for (const file of Array.from(files)) {
    const match = byBasename.get(file.name)
    if (!match) {
      unmatchedFileNames.push(file.name)
      continue
    }
    await putLocalFile(localKeyFor(match.storagePath), file)
    matchedCount++
  }
  return { matchedCount, unmatchedFileNames }
}
