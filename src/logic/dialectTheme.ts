import type { DialectId } from './dialects.ts'

export interface DialectTheme {
  /** Primary accent — active nav state, buttons, progress bars. */
  accent: string
  /** Secondary accent — the "primary" call-to-action button, highlights. */
  secondary: string
  /** Soft background tint for panels/skill bars. */
  soft: string
  /** Only the 3 deep-tier dialects have real commissioned imagery — everyone else gets color only, honestly, not a stand-in photo. */
  heroImage?: string
  sideImage?: string
}

/**
 * One accent pair per dialect, not a single app-wide color — "its own
 * accent color, not a placeholder" was promised for every dialect back in
 * CLAUDE.md's original "Dialect coverage" section, this is that promise
 * kept for the visual layer. Deep-tier dialects additionally get the real
 * commissioned imagery from the ChatGPT design pass (src/assets); light-tier
 * dialects get a real, distinct color pairing but no imagery — there's no
 * researched/commissioned visual for them, so this doesn't pretend there is.
 */
export const DIALECT_THEME: Record<DialectId, DialectTheme> = {
  // Deep tier — colors + imagery from the ChatGPT design pass.
  pr: { accent: '#15585c', secondary: '#b94e31', soft: '#dce4d8', heroImage: 'pr-hero.webp', sideImage: 'pr-sidebar.webp' },
  mx: { accent: '#a44e37', secondary: '#6e6841', soft: '#ead7c8', heroImage: 'mx-hero.webp' },
  es: { accent: '#783e50', secondary: '#986a36', soft: '#ebdee2', heroImage: 'es-hero.webp' },
  // Light tier — color only, no imagery.
  ar: { accent: '#3d5a80', secondary: '#8a6642', soft: '#dde3ea' },
  bo: { accent: '#6b4226', secondary: '#8c7a3f', soft: '#e6ddc9' },
  cl: { accent: '#41505a', secondary: '#a3623f', soft: '#dfe2e1' },
  co: { accent: '#4f6d52', secondary: '#c08a3e', soft: '#e1e8df' },
  cr: { accent: '#2f6659', secondary: '#9c7a3c', soft: '#dde8e2' },
  cu: { accent: '#5a3e52', secondary: '#c17d3a', soft: '#ead9e0' },
  do: { accent: '#2d5f6e', secondary: '#b5583f', soft: '#dbe6e8' },
  ec: { accent: '#4a5d3a', secondary: '#c99a3e', soft: '#e4e8d9' },
  sv: { accent: '#5c4a33', secondary: '#8e8a3f', soft: '#e9e2d2' },
  gq: { accent: '#3f5c4e', secondary: '#a66a3c', soft: '#dde6df' },
  gt: { accent: '#35506b', secondary: '#9c6b3e', soft: '#dbe3ea' },
  hn: { accent: '#4b6075', secondary: '#a9793f', soft: '#dee5ea' },
  ni: { accent: '#5e4a6b', secondary: '#b48a3f', soft: '#e5dfea' },
  pa: { accent: '#2f6b6a', secondary: '#c16b3f', soft: '#dbe8e6' },
  py: { accent: '#466b4e', secondary: '#a3843f', soft: '#e0e8df' },
  pe: { accent: '#5a4635', secondary: '#9c7540', soft: '#e6ddd0' },
  uy: { accent: '#395a6b', secondary: '#9e6a45', soft: '#dde6e9' },
  ve: { accent: '#4e5a3d', secondary: '#c2793f', soft: '#e3e5d6' },
}

export function themeForDialect(dialect: DialectId): DialectTheme {
  return DIALECT_THEME[dialect]
}
