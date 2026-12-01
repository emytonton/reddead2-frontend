import { plateLabel } from './plate'

describe('plateLabel', () => {
  it('usa o número do catálogo quando existe', () => {
    expect(plateLabel({ name_en: 'Dreamcatcher 7', order: 7 })).toBe('Nº 7')
  })

  it('senão, as iniciais das duas primeiras palavras', () => {
    expect(plateLabel({ name_en: 'Gray Wolf of the North', order: null })).toBe('GW')
    expect(plateLabel({ name_en: '1899 Bounty', order: null })).toBe('B')
  })
})
