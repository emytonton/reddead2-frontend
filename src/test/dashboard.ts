import { mockApi } from './api'
import { deer, makeItem, summary, wolf } from './fixtures'

const arthur = makeItem({
  id: 900,
  category: 'character',
  slug: 'arthur-morgan',
  name_en: 'Arthur Morgan',
  name_pt: null,
  group: { slug: 'van-der-linde-gang', name_en: 'Van der Linde Gang', name_pt: 'Gangue' },
})
const gangMember = (id: number, slug: string, name: string) =>
  makeItem({
    id,
    category: 'character',
    slug,
    name_en: name,
    name_pt: null,
    group: { slug: 'van-der-linde-gang', name_en: 'Van der Linde Gang', name_pt: 'Gangue' },
  })
const uncle = gangMember(902, 'uncle', 'Uncle')
const annabelle = gangMember(903, 'annabelle', 'Annabelle')
const stranger = makeItem({
  id: 901,
  category: 'character',
  slug: 'deborah',
  name_en: 'Deborah',
  group: { slug: 'strangers', name_en: 'Strangers', name_pt: 'Estranhos' },
})

/** Rotas que o diário usa: resumo, vitrines do que falta e a gangue. */
export function mockDashboard(missing = [wolf, deer]) {
  mockApi('get', '/progress/summary', {
    ...summary,
    categories: [...summary.categories].reverse(),
  })
  mockApi('get', '/progress/missing', {
    items: missing,
    total: missing.length,
    limit: 4,
    offset: 0,
  })
  mockApi('get', '/catalog/items', {
    items: [annabelle, arthur, stranger, uncle],
    total: 4,
    limit: 500,
    offset: 0,
  })
}
