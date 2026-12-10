import { GRAMMAR_TOPICS, readingRecommendationsForDialect } from '../content/reference.ts'
import type { GrammarTable, ReadingRecommendation } from '../content/reference.ts'
import { saveProfile } from '../data/profile.ts'
import { dialectAdjective } from '../logic/dialects.ts'
import { needsBookDialectDecision, shouldShowBook } from '../logic/referenceBookDecisions.ts'
import type { UserProfile } from '../types.ts'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

function renderTable(table: GrammarTable): string {
  return `
    <table class="ref-table">
      <thead><tr>${table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
      <tbody>
        ${table.rows
          .map((row) => `<tr>${row.map((cell, i) => (i === 0 ? `<th scope="row">${escapeHtml(cell)}</th>` : `<td>${escapeHtml(cell)}</td>`)).join('')}</tr>`)
          .join('')}
      </tbody>
    </table>
  `
}

function levelTag(level: ReadingRecommendation['level']): string {
  const labels: Record<ReadingRecommendation['level'], string> = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
  }
  return `<span class="level-tag ${level}">${labels[level]}</span>`
}

/**
 * A lookup tool, not a scored pillar — no onComplete, no profile write, same
 * "browse at will" shape as Journal (see main.ts's side-action placement).
 * Grammar is a fast-answer reference (a different learning mode than the
 * sequential Lessons path); the reading list is extensive-reading practice,
 * a third mode again (no forced-production gate, just real books).
 */
export function mountReference(root: HTMLElement, profile: UserProfile, onBack: () => void): void {
  let currentProfile = profile

  function readingListHtml(): string {
    const readingList = readingRecommendationsForDialect(currentProfile.dialect).filter((rec) => shouldShowBook(rec, currentProfile))
    return readingList
      .map((rec) => {
        const needsDecision = needsBookDialectDecision(rec, currentProfile)
        return `
          <div class="margin-note" data-role="reading-rec" data-book="${rec.id}">
            <div class="small-label">${levelTag(rec.level)} · ${escapeHtml(rec.format)}</div>
            <h3>${escapeHtml(rec.title)}</h3>
            <p class="quiet">${escapeHtml(rec.author)}</p>
            <p>${escapeHtml(rec.description)}</p>
            ${
              needsDecision
                ? `<p style="margin:10px 0 6px;">This is written for ${escapeHtml(dialectAdjective(rec.dialect!))} Spanish — it may not match the ${escapeHtml(dialectAdjective(currentProfile.dialect))} Spanish you're learning. Keep it on your list anyway, or remove it?</p>
                   <button type="button" class="secondary" data-role="keep-book" data-book="${rec.id}" style="margin-right:8px;">Keep it</button>
                   <button type="button" class="secondary" data-role="remove-book" data-book="${rec.id}">Remove it</button>`
                : ''
            }
          </div>
        `
      })
      .join('')
  }

  function render() {
    root.innerHTML = `
    <div class="subhead">
      <div class="eyebrow">Consulta rápida · grammar &amp; reading</div>
      <h1>Cuando necesites la respuesta rápida.</h1>
      <p>A lookup table for the rules that come up constantly, plus real books to read once you want more than a lesson.</p>
    </div>

    <div class="editorial-grid">
      <article class="article-main">
        <div class="small-label">01 / Grammar quick reference</div>
        <h2>The patterns that come up constantly</h2>
        ${GRAMMAR_TOPICS.map(
          (topic) => `
          <div class="note-card" style="margin-bottom:14px;">
            <h3>${escapeHtml(topic.title)}</h3>
            <p>${escapeHtml(topic.summary)}</p>
            ${topic.table ? renderTable(topic.table) : ''}
            ${topic.notes.map((note) => `<p class="quiet">${escapeHtml(note)}</p>`).join('')}
            ${topic.furtherReading ? `<p class="quiet"><strong>Further reading:</strong> ${escapeHtml(topic.furtherReading)}</p>` : ''}
          </div>
        `,
        ).join('')}

        <div class="small-label">02 / Reading list</div>
        <h2>Real books, picked for where you are</h2>
        <p class="quiet">Ordered for your dialect where one applies — everything else by level, beginner to advanced.</p>
        ${readingListHtml()}
      </article>
      <aside>
        <div class="note-card">
          <div class="small-label">Why this page exists</div>
          <p>Lessons and Tutor Chat are built for guided, step-by-step learning. This page is the opposite: jump straight to the rule or the book you want, whenever you want, with nothing to complete.</p>
        </div>
      </aside>
    </div>
    <button type="button" class="secondary" data-role="back" style="margin-top:20px;">← Back</button>
  `

    root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)

    function decideOnBook(bookId: string, decision: 'kept' | 'removed') {
      const patch = { referenceBookDecisions: { ...(currentProfile.referenceBookDecisions ?? {}), [bookId]: decision } }
      currentProfile = { ...currentProfile, ...patch }
      render()
      void saveProfile(currentProfile.uid, patch)
    }
    root.querySelectorAll<HTMLButtonElement>('[data-role="keep-book"]').forEach((button) => {
      button.addEventListener('click', () => decideOnBook(button.dataset.book!, 'kept'))
    })
    root.querySelectorAll<HTMLButtonElement>('[data-role="remove-book"]').forEach((button) => {
      button.addEventListener('click', () => decideOnBook(button.dataset.book!, 'removed'))
    })
  }

  render()
}
