import type { DialectId } from '../logic/dialects.ts'

/**
 * Bidirectional Translation (Luca Lampariello's method — see
 * src/content/immersion.ts "Methods & evidence"): translate the Spanish
 * below into English, set that aside, then translate your own English back
 * into Spanish without looking, and compare. Forces active recall of
 * grammar/vocabulary a reader/writer already half-knows but freezes on in
 * real production — the exact gap this app is built around.
 */
export interface TranslationItem {
  id: string
  /** 'shared' = every dialect; otherwise only that dialect's "deep" tier gets it (same scope rule as src/content/shadowing.ts). */
  scope: 'shared' | DialectId
  topic: string
  spanish: string
  note?: string
}

export const TRANSLATION_ITEMS: TranslationItem[] = [
  {
    id: 'familia-cena',
    scope: 'shared',
    topic: 'Family dinner',
    spanish:
      'Mi familia se reúne cada domingo para cenar juntos. Mi abuela siempre cocina demasiada comida, pero a nadie le importa.',
    note: 'Reuses family vocabulary and the reflexive "reunirse" pattern from earlier lessons.',
  },
  {
    id: 'rutina-manana',
    scope: 'shared',
    topic: 'Morning routine',
    spanish: 'Me despierto temprano, me ducho rápido y salgo para el trabajo sin desayunar. Debería cambiar ese hábito.',
    note: 'Reuses the reflexive daily-routine verbs lesson.',
  },
  {
    id: 'guagua-tarde',
    scope: 'pr',
    topic: 'Missing the bus',
    spanish: 'Perdí la guagua otra vez porque me quedé hablando con un vecino. Ahora voy a llegar tarde al trabajo.',
    note: 'Reuses "guagua" from Shadowing/Culture.',
  },
  {
    id: 'playa-fin-de-semana',
    scope: 'pr',
    topic: 'Weekend at the beach',
    spanish: 'Este fin de semana fuimos a la playa con toda la familia. Comimos mofongo y pasamos la tarde completa en el agua.',
  },
  {
    id: 'mercado-mexico',
    scope: 'mx',
    topic: 'At the market',
    spanish:
      'Fuimos al mercado el sábado y mi mamá compró aguacates, tomates y un poco de chile para la cena. Todo estaba bien fresco.',
    note: 'Reuses Nahuatl-derived vocabulary from the Mexico Culture entry.',
  },
  {
    id: 'platicar-amigos',
    scope: 'mx',
    topic: 'Catching up with friends',
    spanish: 'Quedé con mis amigos para platicar un rato en el café. Al final nos quedamos como tres horas, qué onda con el tiempo.',
  },
  {
    id: 'paseo-madrid',
    scope: 'es',
    topic: 'A walk in the city',
    spanish: 'Esta tarde fuimos a dar un paseo por el centro y paramos a tomar algo. Vale, fue un plan tranquilo pero muy bonito.',
  },
  {
    id: 'vosotros-plan',
    scope: 'es',
    topic: 'Making weekend plans',
    spanish: 'Si queréis, podemos quedar el sábado por la mañana e ir a la playa. Vosotros decidís la hora.',
    note: 'Uses vosotros on purpose — the one place this app actually teaches it, since it only shows up for the Spain dialect.',
  },
]

export function translationItemsForDialect(dialect: DialectId): TranslationItem[] {
  return TRANSLATION_ITEMS.filter((item) => item.scope === 'shared' || item.scope === dialect)
}
