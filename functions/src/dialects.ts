/**
 * Mirrors src/logic/dialects.ts on the client. Duplicated rather than
 * imported across the package boundary: this package compiles as CommonJS
 * for the Functions runtime, the client app as an ESM/bundler target —
 * keep the two id lists in sync by hand when a dialect is added.
 */
export const DIALECT_NAMES: Record<string, string> = {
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

export function dialectAdjective(id: string): string {
  return DIALECT_NAMES[id] ?? 'standard Latin American'
}
