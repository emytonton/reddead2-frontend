import type { CategorySummary, Item, ProgressSummary, Settings } from '@/api/types'

let nextId = 1000

export function makeItem(overrides: Partial<Item> = {}): Item {
  const id = overrides.id ?? nextId++
  return {
    id,
    category: 'plant',
    slug: `item-${String(id)}`,
    name_en: `Item ${String(id)}`,
    name_pt: `Item PT ${String(id)}`,
    description_en: null,
    description_pt: null,
    group: null,
    region: null,
    chapter: null,
    order: null,
    parts: null,
    target: null,
    tags: [],
    source_url: null,
    steps: [
      {
        id: id * 10,
        slug: 'done',
        name_en: 'Done',
        name_pt: 'Concluído',
        optional: false,
        required_count: 1,
      },
    ],
    ...overrides,
  }
}

export const wolf = makeItem({
  id: 1,
  category: 'animal',
  slug: 'gray-wolf',
  name_en: 'Gray Wolf',
  name_pt: 'Lobo Cinzento',
  region: 'Grizzlies',
  group: { slug: 'mammals', name_en: 'Mammals', name_pt: 'Mamíferos' },
  description_en: 'A wolf.',
  description_pt: 'Um lobo.',
  source_url: 'https://reddead.fandom.com/wiki/Gray_Wolf',
  tags: ['legendary', 'novo'],
  steps: [
    {
      id: 11,
      slug: 'study',
      name_en: 'Study',
      name_pt: 'Estudar',
      optional: false,
      required_count: 1,
    },
    {
      id: 12,
      slug: 'skin',
      name_en: 'Skin',
      name_pt: 'Esfolar',
      optional: false,
      required_count: 1,
    },
  ],
})

export const deer = makeItem({
  id: 2,
  category: 'animal',
  slug: 'whitetail-deer',
  name_en: 'Whitetail Deer',
  name_pt: 'Cervo-de-cauda-branca',
  group: { slug: 'mammals', name_en: 'Mammals', name_pt: 'Mamíferos' },
  steps: [
    {
      id: 21,
      slug: 'study',
      name_en: 'Study',
      name_pt: 'Estudar',
      optional: false,
      required_count: 1,
    },
    {
      id: 22,
      slug: 'skin',
      name_en: 'Skin',
      name_pt: 'Esfolar',
      optional: false,
      required_count: 1,
    },
  ],
})

export const eagle = makeItem({
  id: 3,
  category: 'animal',
  slug: 'bald-eagle',
  name_en: 'Bald Eagle',
  name_pt: null,
  group: { slug: 'birds', name_en: 'Birds', name_pt: 'Aves' },
  steps: [
    {
      id: 31,
      slug: 'study',
      name_en: 'Study',
      name_pt: 'Estudar',
      optional: false,
      required_count: 1,
    },
  ],
})

export const mission = makeItem({
  id: 4,
  category: 'mission',
  slug: 'outlaws-from-the-west',
  name_en: 'Outlaws from the West',
  name_pt: 'Fora da Lei do Oeste',
  chapter: 'chapter-1',
  order: 1,
  steps: [
    {
      id: 41,
      slug: 'complete',
      name_en: 'Complete',
      name_pt: 'Concluir',
      optional: false,
      required_count: 1,
    },
    {
      id: 42,
      slug: 'gold-medal',
      name_en: 'Gold medal',
      name_pt: 'Medalha de ouro',
      optional: true,
      required_count: 1,
    },
  ],
})

export const compendium = makeItem({
  id: 5,
  category: 'completion_requirement',
  slug: 'compendium-1',
  name_en: 'Study 50 animals',
  name_pt: 'Estudar 50 animais',
  target: 50,
  steps: [
    {
      id: 51,
      slug: 'done',
      name_en: 'Done',
      name_pt: 'Concluído',
      optional: false,
      required_count: 50,
    },
  ],
})

export const categories: CategorySummary[] = [
  { category: 'mission', total: 122, groups: [] },
  {
    category: 'animal',
    total: 3,
    groups: [
      { slug: 'mammals', name_en: 'Mammals', name_pt: 'Mamíferos', total: 2 },
      { slug: 'birds', name_en: 'Birds', name_pt: 'Aves', total: 1 },
    ],
  },
]

export const summary: ProgressSummary = {
  total: 125,
  completed: 1,
  percent: 0.8,
  categories: [
    {
      category: 'mission',
      total: 122,
      completed: 0,
      percent: 0,
      steps_total: 122,
      steps_completed: 0,
    },
    {
      category: 'animal',
      total: 3,
      completed: 1,
      percent: 33.3,
      steps_total: 5,
      steps_completed: 3,
    },
  ],
}

export const settings: Settings = { current_chapter: null, language: 'pt' }
