import {
  LIBRARY_CATEGORY_LABELS,
  LIBRARY_ITEMS,
  LIBRARY_LICENSE_LABELS,
  libraryItemsByCategory,
  type LibraryCategory,
  type LibraryFile,
} from '../content/library.ts'
import { getLibraryFileBlob, isLibraryFileLoaded, loadLibraryFiles } from '../data/library.ts'
import type { UserProfile } from '../types.ts'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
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
export function mountLibrary(root: HTMLElement, _profile: UserProfile, onBack: () => void): void {
  let loadStatus: string | null = null

  async function render() {
    const loadedByItem = new Map<string, boolean[]>()
    for (const item of LIBRARY_ITEMS) {
      loadedByItem.set(item.id, await Promise.all(item.files.map((f) => isLibraryFileLoaded(f.storagePath))))
    }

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
              return `
            <div class="note-card" style="margin-bottom:14px;">
              ${licenseTag(item)}
              <h3>${escapeHtml(item.title)}</h3>
              ${item.author ? `<p class="quiet">${escapeHtml(item.author)}</p>` : ''}
              <p>${escapeHtml(item.note)}</p>
              ${
                item.files.length <= 1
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
