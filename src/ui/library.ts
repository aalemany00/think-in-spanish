import {
  LIBRARY_CATEGORY_LABELS,
  LIBRARY_ITEMS,
  LIBRARY_LICENSE_LABELS,
  libraryItemsByCategory,
  type LibraryCategory,
  type LibraryFile,
} from '../content/library.ts'
import { getLibraryFileUrl } from '../data/library.ts'
import type { UserProfile } from '../types.ts'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

const CATEGORY_ORDER: LibraryCategory[] = ['heritage-oer', 'audio-course', 'grammar', 'reader', 'diaspora-essay']

function licenseTag(item: (typeof LIBRARY_ITEMS)[number]): string {
  return `<span class="level-tag ${item.license === 'copyrighted' ? 'advanced' : 'beginner'}">${escapeHtml(LIBRARY_LICENSE_LABELS[item.license])}</span>`
}

function fileButton(itemId: string, fileIndex: number, file: LibraryFile): string {
  const label = file.label ? `Open — ${escapeHtml(file.label)}` : file.kind === 'audio' ? 'Play' : 'Open'
  return `<button type="button" class="secondary" data-role="open-file" data-item="${itemId}" data-file="${fileIndex}" style="margin:4px 6px 4px 0;">${label}</button>`
}

/**
 * A lookup/browse tool, not a scored pillar — same shape as Reference: no
 * onComplete, no profile write. Every file listed here is resolved to a
 * real, per-user download URL only when clicked (`getLibraryFileUrl`),
 * never baked into this page — see that module and `storage.rules` for why
 * nothing here is reachable by anyone but the signed-in owner.
 */
export function mountLibrary(root: HTMLElement, profile: UserProfile, onBack: () => void): void {
  root.innerHTML = `
    <div class="subhead">
      <div class="eyebrow">Tu biblioteca · your library</div>
      <h1>Todo lo que has reunido, en un solo lugar.</h1>
      <p>Textbooks, graded readers, an audio course, and real research essays — private to your account, never part of this public repo.</p>
    </div>

    <div class="editorial-grid">
      <article class="article-main">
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
            .map(
              (item) => `
            <div class="note-card" style="margin-bottom:14px;">
              ${licenseTag(item)}
              <h3>${escapeHtml(item.title)}</h3>
              ${item.author ? `<p class="quiet">${escapeHtml(item.author)}</p>` : ''}
              <p>${escapeHtml(item.note)}</p>
              <p class="status" role="status" data-role="item-status" data-item="${item.id}"></p>
              ${
                item.files.length <= 1
                  ? fileButton(item.id, 0, item.files[0])
                  : `<details><summary style="cursor:pointer; font-weight:800; color:var(--secondary);">${item.files.length} files</summary>
                      <div style="margin-top:8px;">${item.files.map((f, i) => fileButton(item.id, i, f)).join('')}</div>
                    </details>`
              }
            </div>
          `,
            )
            .join('')}
          `
        }).join('')}
      </article>
      <aside>
        <div class="note-card">
          <div class="small-label">Why this page exists</div>
          <p>These files live in Firebase Storage, locked to your own account by rules that mirror this app's own database — no one else signed in, and no one not signed in at all, can reach them. That's also why none of this is in the public repo this site is built from: it stays reachable from any device you sign into, without ever being a file anyone could find on GitHub.</p>
        </div>
      </aside>
    </div>
    <button type="button" class="secondary" data-role="back" style="margin-top:20px;">← Back</button>
  `

  root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)

  root.querySelectorAll<HTMLButtonElement>('[data-role="open-file"]').forEach((button) => {
    button.addEventListener('click', () => {
      const itemId = button.dataset.item!
      const fileIndex = Number(button.dataset.file)
      const item = LIBRARY_ITEMS.find((i) => i.id === itemId)
      const file = item?.files[fileIndex]
      const statusEl = root.querySelector<HTMLElement>(`[data-role="item-status"][data-item="${itemId}"]`)
      if (!file) return

      const originalLabel = button.textContent
      button.disabled = true
      button.textContent = 'Loading…'
      if (statusEl) statusEl.textContent = ''

      getLibraryFileUrl(profile.uid, file.storagePath)
        .then((url) => {
          window.open(url, '_blank', 'noopener')
          button.disabled = false
          button.textContent = originalLabel
        })
        .catch(() => {
          button.disabled = false
          button.textContent = originalLabel
          if (statusEl) statusEl.textContent = "Not uploaded to your account yet — see README's library upload instructions."
        })
    })
  })
}
