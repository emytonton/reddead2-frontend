import {
  CATEGORIES,
  CHAPTERS,
  descriptionExcerpt,
  familyOf,
  format,
  localName,
  messages,
} from './messages'

function keys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix]
  return Object.entries(value).flatMap(([key, child]) => keys(child, `${prefix}.${key}`))
}

describe('messages', () => {
  it('pt e en têm as mesmas chaves', () => {
    expect(keys(messages.en)).toEqual(keys(messages.pt))
  })

  it('lista categorias e capítulos na ordem do jogo', () => {
    expect(CATEGORIES[0]).toBe('mission')
    expect(CATEGORIES).toHaveLength(20)
    expect(familyOf('animal')).toBe('nature')
    expect(familyOf('character')).toBe('people')
    expect(CHAPTERS).toEqual([
      'chapter-1',
      'chapter-2',
      'chapter-3',
      'chapter-4',
      'chapter-5',
      'chapter-6',
      'epilogue-1',
      'epilogue-2',
    ])
  })
})

describe('format', () => {
  it('troca as chaves conhecidas e mantém as outras', () => {
    expect(format('{done} de {total} {x}', { done: 1, total: 'dois' })).toBe('1 de dois {x}')
  })
})

describe('localName', () => {
  const wolf = { name_en: 'Gray Wolf', name_pt: 'Lobo Cinzento' }

  it('usa o nome no idioma escolhido', () => {
    expect(localName(wolf, 'pt')).toBe('Lobo Cinzento')
    expect(localName(wolf, 'en')).toBe('Gray Wolf')
  })

  it('cai no inglês sem tradução', () => {
    expect(localName({ name_en: 'Card', name_pt: null }, 'pt')).toBe('Card')
  })
})

describe('descriptionExcerpt', () => {
  it('pega o primeiro parágrafo no idioma, com o inglês de reserva', () => {
    const item = { description_en: 'One.\n\nTwo.', description_pt: 'Um.\n\nDois.' }
    expect(descriptionExcerpt(item, 'pt')).toBe('Um.')
    expect(descriptionExcerpt(item, 'en')).toBe('One.')
    expect(descriptionExcerpt({ ...item, description_pt: null }, 'pt')).toBe('One.')
    expect(descriptionExcerpt({ description_en: null, description_pt: null }, 'pt')).toBeNull()
  })
})
