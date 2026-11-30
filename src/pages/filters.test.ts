import { eagle, mission, wolf } from '@/test/fixtures'

import { filterItems, filtersSchema, normalize } from './filters'

describe('filterItems', () => {
  const items = [wolf, eagle, mission]

  it('grupo exclui itens de outro grupo ou sem grupo', () => {
    expect(filterItems(items, new Map(), { group: 'birds' })).toEqual([eagle])
  })

  it('capítulo exclui itens de outro capítulo ou sem capítulo', () => {
    expect(filterItems(items, new Map(), { chapter: 'chapter-1' })).toEqual([mission])
    expect(filterItems(items, new Map(), { chapter: 'chapter-2' })).toEqual([])
  })

  it('busca ignora espaços nas pontas', () => {
    expect(filterItems(items, new Map(), { q: '  eagle ' })).toEqual([eagle])
  })
})

describe('filtersSchema', () => {
  it('descarta valores inválidos', () => {
    expect(filtersSchema.parse({ status: 'x', chapter: 'y', q: 'a'.repeat(81) })).toEqual({})
  })
})

describe('normalize', () => {
  it('tira acentos e deixa minúsculo', () => {
    expect(normalize('Ação Lôbo')).toBe('acao lobo')
  })
})
