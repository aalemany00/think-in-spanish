/**
 * Every country where Spanish is an official/primary language, plus Puerto
 * Rico (a US territory, but its own well-documented dialect region) —
 * the standard "21" list (Instituto Cervantes/Ethnologue-style), using
 * lowercase ISO 3166-1 country codes as ids.
 *
 * Content is NOT built equally deep for all 21 — see CONTENT_TIER below and
 * the "Dialect coverage" section in CLAUDE.md for why.
 */
export const DIALECTS = [
  { id: 'ar', name: 'Argentina' },
  { id: 'bo', name: 'Bolivia' },
  { id: 'cl', name: 'Chile' },
  { id: 'co', name: 'Colombia' },
  { id: 'cr', name: 'Costa Rica' },
  { id: 'cu', name: 'Cuba' },
  { id: 'do', name: 'Dominican Republic' },
  { id: 'ec', name: 'Ecuador' },
  { id: 'sv', name: 'El Salvador' },
  { id: 'gq', name: 'Equatorial Guinea' },
  { id: 'gt', name: 'Guatemala' },
  { id: 'hn', name: 'Honduras' },
  { id: 'mx', name: 'Mexico' },
  { id: 'ni', name: 'Nicaragua' },
  { id: 'pa', name: 'Panama' },
  { id: 'py', name: 'Paraguay' },
  { id: 'pe', name: 'Peru' },
  { id: 'pr', name: 'Puerto Rico' },
  { id: 'es', name: 'Spain' },
  { id: 'uy', name: 'Uruguay' },
  { id: 've', name: 'Venezuela' },
] as const

export type DialectId = (typeof DIALECTS)[number]['id']

export type ContentTier = 'deep' | 'light'

/**
 * deep = full bespoke lesson/culture content (Puerto Rico: Adrian's actual
 * goal; Mexico: broadest free learner-resource availability; Spain: the
 * classic reference dialect most courses teach).
 * light = shared core curriculum + a real, researched pronunciation/
 * vocabulary note set and its own accent color — not a placeholder, but not
 * a from-scratch curriculum either. Promoting one to "deep" later is a
 * content addition, not a re-architecture.
 */
export const CONTENT_TIER: Record<DialectId, ContentTier> = {
  pr: 'deep',
  mx: 'deep',
  es: 'deep',
  ar: 'light',
  bo: 'light',
  cl: 'light',
  co: 'light',
  cr: 'light',
  cu: 'light',
  do: 'light',
  ec: 'light',
  sv: 'light',
  gq: 'light',
  gt: 'light',
  hn: 'light',
  ni: 'light',
  pa: 'light',
  py: 'light',
  pe: 'light',
  uy: 'light',
  ve: 'light',
}

export function dialectName(id: DialectId): string {
  return DIALECTS.find((d) => d.id === id)?.name ?? id
}

/**
 * How the AI tutor prompt names a learner's dialect (e.g. "Puerto Rican
 * Spanish", not "Puerto Rico Spanish") — resolved here, client-side, and
 * sent to the Cloudflare Worker relay (`cf-worker/`) as a plain string,
 * rather than duplicating this table inside the Worker's own package.
 */
const DIALECT_ADJECTIVES: Record<DialectId, string> = {
  ar: 'Argentine',
  bo: 'Bolivian',
  cl: 'Chilean',
  co: 'Colombian',
  cr: 'Costa Rican',
  cu: 'Cuban',
  do: 'Dominican',
  ec: 'Ecuadorian',
  sv: 'Salvadoran',
  gq: 'Equatoguinean',
  gt: 'Guatemalan',
  hn: 'Honduran',
  mx: 'Mexican',
  ni: 'Nicaraguan',
  pa: 'Panamanian',
  py: 'Paraguayan',
  pe: 'Peruvian',
  pr: 'Puerto Rican',
  es: 'Peninsular (Spain)',
  uy: 'Uruguayan',
  ve: 'Venezuelan',
}

export function dialectAdjective(id: DialectId): string {
  return DIALECT_ADJECTIVES[id] ?? 'standard Latin American'
}

/** Groups the 21 for a scannable picker instead of one flat list of 21. */
export const DIALECT_REGIONS: { region: string; ids: DialectId[] }[] = [
  { region: 'Spain', ids: ['es'] },
  { region: 'Mexico', ids: ['mx'] },
  { region: 'Caribbean', ids: ['cu', 'do', 'pr'] },
  { region: 'Central America', ids: ['gt', 'hn', 'sv', 'ni', 'cr', 'pa'] },
  { region: 'South America', ids: ['co', 've', 'ec', 'pe', 'bo', 'py', 'cl', 'ar', 'uy'] },
  { region: 'Africa', ids: ['gq'] },
]
