import { ROADMAP_LEVELS, type RoadmapTopic } from '../content/roadmap.ts'
import { currentLevel, isLevelComplete } from '../logic/roadmap.ts'
import type { UserProfile } from '../types.ts'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

function renderTopic(topic: RoadmapTopic, completedLessonIds: string[], isUpNext: boolean): string {
  const done = topic.lessonId !== undefined && completedLessonIds.includes(topic.lessonId)
  const builtYet = topic.lessonId !== undefined
  const status = done ? '✓ done' : !builtYet ? 'not built yet' : isUpNext ? 'up next' : 'later in this level'
  return `
    <div class="note-card" style="margin-bottom:10px;">
      <p class="quiet" style="margin:0 0 2px;">${escapeHtml(status)}</p>
      <h3 style="margin:0 0 4px;">${escapeHtml(topic.title)}</h3>
      <p style="margin:0;">${escapeHtml(topic.summary)}</p>
      ${topic.resourceNote ? `<p class="quiet" style="margin:6px 0 0;">Deeper practice: ${escapeHtml(topic.resourceNote)}</p>` : ''}
    </div>
  `
}

/**
 * The "big picture" view — deliberately opt-in (a side-action next to
 * Journal/Reference/Library, never forced on a day-one learner). Only the
 * learner's *current* level shows topic-level detail; everything finished
 * collapses to one line, everything later shows only a title + one
 * encouraging sentence. See src/content/roadmap.ts for why levels are named
 * the way they are, and CLAUDE.md for why later levels' topics have no
 * lesson content yet (that's honest, not a bug).
 */
export function mountRoadmap(root: HTMLElement, profile: UserProfile, onBack: () => void): void {
  const sorted = [...ROADMAP_LEVELS].sort((a, b) => a.order - b.order)
  const active = currentLevel(profile.completedLessonIds)
  const activeIndex = sorted.findIndex((l) => l.id === active.id)
  const upNextTopic = active.topics.find((t) => !(t.lessonId && profile.completedLessonIds.includes(t.lessonId)))

  root.innerHTML = `
    <div class="subhead">
      <div class="eyebrow">Tu camino · your path</div>
      <h1>El viaje completo.</h1>
      <p>Where you are, and what's still ahead — a little at a time, not all at once.</p>
    </div>

    <div class="editorial-grid">
      <article class="article-main">
        ${sorted
          .map((level, i) => {
            if (i < activeIndex) {
              return `<div class="note-card" style="margin-bottom:10px;"><p style="margin:0;">✓ <strong>${escapeHtml(level.title)}</strong> — done</p></div>`
            }
            if (i === activeIndex) {
              const complete = isLevelComplete(level, profile.completedLessonIds)
              return `
                <div class="note-card" style="margin-bottom:14px; border-width:2px;">
                  <div class="small-label">Right now</div>
                  <h2 style="margin:4px 0 2px;">${escapeHtml(level.title)}</h2>
                  <p class="quiet" style="margin:0 0 12px;">${escapeHtml(level.blurb)}</p>
                  ${
                    level.topics.every((t) => !t.lessonId)
                      ? `<p class="quiet">This level's actual lessons haven't been built yet — the topics below are the real plan, not filler.</p>`
                      : ''
                  }
                  ${level.topics.map((t) => renderTopic(t, profile.completedLessonIds, !complete && t.id === upNextTopic?.id)).join('')}
                </div>
              `
            }
            return `
              <div class="note-card" style="margin-bottom:10px; opacity:0.7;">
                <p class="quiet" style="margin:0 0 2px;">Later</p>
                <h3 style="margin:0 0 4px;">${escapeHtml(level.title)}</h3>
                <p style="margin:0;">${escapeHtml(level.blurb)}</p>
              </div>
            `
          })
          .join('')}
      </article>
    </div>

    <button type="button" class="secondary" data-role="back" style="margin-top:20px;">← Back</button>
  `

  root.querySelector('[data-role="back"]')?.addEventListener('click', onBack)
}
