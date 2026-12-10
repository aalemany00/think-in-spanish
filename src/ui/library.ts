import {
  LIBRARY_CATEGORY_LABELS,
  LIBRARY_ITEMS,
  LIBRARY_LICENSE_LABELS,
  libraryItemsByCategory,
  type LibraryCategory,
  type LibraryFile,
  type LibraryItem,
} from '../content/library.ts'
import { AUDIO_COURSE_UNITS } from '../content/audioCourse.ts'
import { getLibraryFileBlob, isLibraryFileLoaded, loadLibraryFiles, removeLibraryItemFromDevice } from '../data/library.ts'
import { dialectAdjective } from '../logic/dialects.ts'
import type { UserProfile } from '../types.ts'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

/** The one Library item with a real listen-along UI instead of a bare file list — see `src/content/audioCourse.ts`. */
const FSI_ITEM_ID = 'fsi-headstart-pr'

function conversationLineHtml(line: { speaker?: string; es: string; en: string }): string {
  if (!line.speaker) return `<p class="quiet" style="margin:6px 0;"><em>${escapeHtml(line.es)} <span>(${escapeHtml(line.en)})</span></em></p>`
  return `<p style="margin:6px 0;"><strong>${escapeHtml(line.speaker)}:</strong> ${escapeHtml(line.es)} <span class="quiet">— ${escapeHtml(line.en)}</span></p>`
}

/** `audioBlobs` keys by storagePath, value is the loaded Blob or null if not loaded yet on this device. */
function audioCourseSectionHtml(audioBlobs: Map<string, Blob | null>): string {
  return AUDIO_COURSE_UNITS.map((unit) => {
    const audioHtml = unit.audioFiles
      .map(({ label, storagePath }) => {
        const blob = audioBlobs.get(storagePath)
        if (!blob) return `<p class="quiet" style="margin:4px 0;">Not loaded — ${escapeHtml(label)}</p>`
        const url = URL.createObjectURL(blob)
        return `<p style="margin:6px 0;">${escapeHtml(label)}<br/><audio controls preload="none" src="${url}" style="width:100%; max-width:360px;"></audio></p>`
      })
      .join('')
    return `
      <details style="margin:10px 0; border-top:1px solid var(--line); padding-top:10px;">
        <summary style="cursor:pointer; font-weight:800; color:var(--secondary);">Module ${unit.moduleNumber}, Unit ${unit.unitNumber} — ${escapeHtml(unit.titleEn)} <span class="quiet">(${escapeHtml(unit.titleEs)})</span></summary>
        <div style="margin-top:8px;">${audioHtml}</div>
        <details style="margin-top:8px;">
          <summary style="cursor:pointer;">Show transcript</summary>
          <div style="margin-top:6px;">${unit.conversation.map(conversationLineHtml).join('')}</div>
        </details>
      </details>
    `
  }).join('')
}

const CATEGORY_ORDER: LibraryCategory[] = ['heritage-oer', 'audio-course', 'grammar', 'reader', 'diaspora-essay']

function licenseTag(item: (typeof LIBRARY_ITEMS)[number]): string {
  return `<span class="level-tag ${item.license === 'copyrighted' ? 'advanced' : 'beginner'}">${escapeHtml(LIBRARY_LICENSE_LABELS[item.license])}</span>`
}

function fileButton(itemId: string, fileIndex: number, file: LibraryFile, loaded: boolean): string {
  const label = file.label ? `${loaded ? 'Open' : 'Not loaded'} — ${escapeHtml(file.label)}` : loaded ? (file.kind === 'audio' ? 'Play' : 'Open') : 'Not loaded yet'
  return `<button type="button" class="secondary" data-role="open-file" data-item="${itemId}" data-file="${fileIndex}" style="margin:4px 6px 4px 0;" ${loaded ? '' : 'disabled'}>${label}</button>`
}

/**
 * A lookup/browse tool, not a scored pillar — same shape as Reference: no
 * onComplete, no profile write. Every file here lives only in this
 * device's IndexedDB (src/data/library.ts), loaded once from Adrian's own
 * local `resources/` folder via a plain file picker — never uploaded
 * anywhere, never part of this public repo. A fresh device/browser starts
 * with nothing loaded; re-running "Load files from this device" there
 * (pointed at the same local folder) restores it.
 */
export function mountLibrary(root: HTMLElement, profile: UserProfile, onBack: () => void): void {
  let loadStatus: string | null = null

  async function render() {
    const loadedByItem = new Map<string, boolean[]>()
    for (const item of LIBRARY_ITEMS) {
      loadedByItem.set(item.id, await Promise.all(item.files.map((f) => isLibraryFileLoaded(f.storagePath))))
    }

    // Only a loaded item can mismatch anything real — an item still sitting
    // unloaded in the catalog isn't "uploaded" yet, so there's nothing here
    // to flag or remove.
    const mismatchedLoadedItems: LibraryItem[] = LIBRARY_ITEMS.filter(
      (item) => item.dialect !== undefined && item.dialect !== profile.dialect && (loadedByItem.get(item.id) ?? []).some(Boolean),
    )

    const fsiAudioPaths = AUDIO_COURSE_UNITS.flatMap((unit) => unit.audioFiles.map((f) => f.storagePath))
    const fsiAudioBlobs = new Map<string, Blob | null>(
      await Promise.all(fsiAudioPaths.map(async (path) => [path, await getLibraryFileBlob(path)] as const)),
    )

    root.innerHTML = `
    <div class="subhead">
      <div class="eyebrow">Tu biblioteca · your library</div>
      <h1>Todo lo que has reunido, en un solo lugar.</h1>
      <p>Textbooks, graded readers, an audio course, and real research essays — stored only on this device, never part of this public repo.</p>
    </div>

    <div class="editorial-grid">
      <article class="article-main">
        <div class="note-card" style="margin-bottom:16px;">
          <div class="small-label">Load files from this device</div>
          <p class="quiet" style="margin:4px 0 10px;">Pick files from your own <code>resources/</code> folder (a few at a time is fine — your files live across a couple of subfolders, so loading in two or three batches is normal). Matched files are stored right here in this browser; nothing is uploaded anywhere.</p>
          <input type="file" multiple data-role="load-files-input" accept=".pdf,.mp3" />
          ${loadStatus ? `<p class="status" style="margin-top:8px;">${escapeHtml(loadStatus)}</p>` : ''}
        </div>

        ${
          mismatchedLoadedItems.length > 0
            ? `
          <div class="note-card" style="margin-bottom:16px; border-color:#b45309;">
            <div class="small-label">⚠️ Loaded sources in a different dialect</div>
            <p class="quiet" style="margin:4px 0 10px;">These are on this device, but written for a different dialect than ${escapeHtml(dialectAdjective(profile.dialect))} Spanish — worth a second look before studying from them.</p>
            ${mismatchedLoadedItems
              .map(
                (item) => `
              <div style="margin:10px 0; padding-top:10px; border-top:1px solid var(--line); display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
                <div>
                  <p style="margin:0 0 2px;"><strong>${escapeHtml(item.title)}</strong></p>
                  <p class="quiet" style="margin:0;">Written for ${escapeHtml(dialectAdjective(item.dialect!))} Spanish specifically — you're studying ${escapeHtml(dialectAdjective(profile.dialect))} Spanish.</p>
                </div>
                <button type="button" class="secondary" data-role="remove-mismatched" data-item="${item.id}">Remove from this device</button>
              </div>
            `,
              )
              .join('')}
          </div>
        `
            : ''
        }

        <nav class="toc-nav" aria-label="Jump to a section">
          <span class="toc-nav-label">On this page</span>
          ${CATEGORY_ORDER.map((cat) => `<a class="toc-pill" href="#library-${cat}">${escapeHtml(LIBRARY_CATEGORY_LABELS[cat])}</a>`).join('')}
        </nav>

        ${CATEGORY_ORDER.map((category, sectionIndex) => {
          const items = libraryItemsByCategory(category)
          if (items.length === 0) return ''
          return `
          <div class="small-label" id="library-${category}">${String(sectionIndex + 1).padStart(2, '0')} / ${escapeHtml(LIBRARY_CATEGORY_LABELS[category])}</div>
          ${items
            .map((item) => {
              const loadedFlags = loadedByItem.get(item.id) ?? []
              const isFsi = item.id === FSI_ITEM_ID
              return `
            <div class="note-card" style="margin-bottom:14px;">
              ${licenseTag(item)}
              <h3>${escapeHtml(item.title)}</h3>
              ${item.author ? `<p class="quiet">${escapeHtml(item.author)}</p>` : ''}
              <p>${escapeHtml(item.note)}</p>
              ${
                isFsi
                  ? `<p class="quiet" style="margin:6px 0 10px;">Student text and glossary:</p>
                     ${item.files
                       .map((f, i) => (f.kind === 'pdf' ? fileButton(item.id, i, f, loadedFlags[i] ?? false) : ''))
                       .join('')}
                     <p class="quiet" style="margin:10px 0 2px;">11 real units, each with its own audio and a hand-transcribed conversation — expand a unit below to listen and read along.</p>
                     ${audioCourseSectionHtml(fsiAudioBlobs)}`
                  : item.files.length <= 1
                    ? fileButton(item.id, 0, item.files[0], loadedFlags[0] ?? false)
                    : `<details><summary style="cursor:pointer; font-weight:800; color:var(--secondary);">${item.files.length} files (${loadedFlags.filter(Boolean).length} loaded)</summary>
                        <div style="margin-top:8px;">${item.files.map((f, i) => fileButton(item.id, i, f, loadedFlags[i] ?? false)).join('')}</div>
                      </details>`
              }
            </div>
          `
            })
            .join('')}
          `
        }).join('')}
      </article>
      <aside>
        <div class="note-card">
          <div class="small-label">Why this page exists</div>
          <p>These files live only in this browser's own local storage on this device, loaded from your own <code>resources/</code> folder — never uploaded anywhere, and never part of this public repo. That's the tradeoff: they're only here on devices where you've loaded them, not synced like your progress and profile are.</p>
        </div>
      </aside>
    </div>
    <button type="button" class="secondary" data-role="back" style="margin-top:20px;">← Back</button>
  `

    root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)

    root.querySelector<HTMLInputElement>('[data-role="load-files-input"]')?.addEventListener('change', (e) => {
      const input = e.target as HTMLInputElement
      const files = input.files
      if (!files || files.length === 0) return
      void loadLibraryFiles(files).then((result) => {
        loadStatus =
          result.unmatchedFileNames.length === 0
            ? `Loaded ${result.matchedCount} file${result.matchedCount === 1 ? '' : 's'}.`
            : `Loaded ${result.matchedCount} file${result.matchedCount === 1 ? '' : 's'}. ${result.unmatchedFileNames.length} selected file${result.unmatchedFileNames.length === 1 ? "" : 's'} didn't match anything in the catalog.`
        void render()
      })
    })

    root.querySelectorAll<HTMLButtonElement>('[data-role="remove-mismatched"]').forEach((button) => {
      button.addEventListener('click', () => {
        const itemId = button.dataset.item!
        const item = LIBRARY_ITEMS.find((i) => i.id === itemId)
        if (!item) return
        button.disabled = true
        button.textContent = 'Removing…'
        void removeLibraryItemFromDevice(item).then(() => render())
      })
    })

    root.querySelectorAll<HTMLButtonElement>('[data-role="open-file"]').forEach((button) => {
      button.addEventListener('click', () => {
        const itemId = button.dataset.item!
        const fileIndex = Number(button.dataset.file)
        const item = LIBRARY_ITEMS.find((i) => i.id === itemId)
        const file = item?.files[fileIndex]
        if (!file) return

        const originalLabel = button.textContent
        button.disabled = true
        button.textContent = 'Loading…'

        getLibraryFileBlob(file.storagePath)
          .then((blob) => {
            if (blob) window.open(URL.createObjectURL(blob), '_blank', 'noopener')
            button.disabled = false
            button.textContent = originalLabel
          })
          .catch(() => {
            button.disabled = false
            button.textContent = originalLabel
          })
      })
    })
  }

  void render()
}
