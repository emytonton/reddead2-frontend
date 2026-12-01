import { z } from 'zod'

import type { Item, ItemProgress } from '@/api/types'
import { CHAPTERS } from '@/i18n/messages'

export const STATUSES = ['all', 'missing', 'done'] as const

/** Filtros da lista, guardados na URL. Valor inválido vira "sem filtro". */
export const filtersSchema = z.object({
  q: z.string().max(80).optional().catch(undefined),
  group: z.string().max(80).optional().catch(undefined),
  chapter: z.enum(CHAPTERS).optional().catch(undefined),
  status: z.enum(STATUSES).optional().catch(undefined),
})

export type Filters = z.infer<typeof filtersSchema>

/** Minúsculas e sem acento, para a busca achar "lobo" em "Lóbo". */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

export function filterItems(
  items: Item[],
  progress: Map<number, ItemProgress>,
  filters: Filters,
): Item[] {
  const query = normalize(filters.q?.trim() ?? '')
  return items.filter((item) => {
    if (filters.group && item.group?.slug !== filters.group) return false
    if (filters.chapter && item.chapter !== filters.chapter) return false
    const done = progress.get(item.id)?.completed ?? false
    if (filters.status === 'done' && !done) return false
    if (filters.status === 'missing' && done) return false
    if (!query) return true
    return [item.name_en, item.name_pt, item.region].some(
      (text) => text !== null && normalize(text).includes(query),
    )
  })
}
