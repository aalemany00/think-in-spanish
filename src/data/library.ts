import { deleteLocalFile, getLocalFile, getLocalValue, hasLocalFile, putLocalFile, putLocalValue } from './localFiles.ts'
import { LIBRARY_ITEMS, type LibraryFile, type LibraryItem } from '../content/library.ts'
import type { ChapterOutlineEntry } from '../types.ts'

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

/**
 * A Library catalog item's extracted chapter outline, cached per device so
 * a grammar/heritage-OER book's text is only ever extracted once (see
 * `src/ui/roadmap.ts`'s per-topic reading recommendations, which reuse the
 * same "Your own books" extraction+outline pipeline against Library items
 * too, keyed by the catalog item's own `id` rather than a MyBook id).
 */
export interface LibraryBookOutline {
  outline: ChapterOutlineEntry[]
  usedOcr: boolean
  extractedAt: string
}

function outlineKeyFor(itemId: string): string {
  return `library-outline/${itemId}`
}

export function getLibraryOutline(itemId: string): Promise<LibraryBookOutline | null> {
  return getLocalValue<LibraryBookOutline>(outlineKeyFor(itemId))
}

export function saveLibraryOutline(itemId: string, outline: LibraryBookOutline): Promise<void> {
  return putLocalValue(outlineKeyFor(itemId), outline)
}

/**
 * Deletes every locally-loaded file for one catalog item, plus its cached
 * outline if it has one — used when a learner removes an item that turns
 * out not to match their own dialect (see `src/ui/library.ts`'s "loaded
 * sources in a different dialect" callout). The catalog entry itself is
 * untouched (it's shared, static content, not this device's data) — this
 * only clears what was loaded onto this specific device, same as
 * unlinking an uploaded MyBook does.
 */
export async function removeLibraryItemFromDevice(item: LibraryItem): Promise<void> {
  await Promise.all([...item.files.map((f) => deleteLocalFile(localKeyFor(f.storagePath))), deleteLocalFile(outlineKeyFor(item.id))])
}
