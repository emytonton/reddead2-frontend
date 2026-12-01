import { screen, waitFor, within } from '@testing-library/react'

import type { Item, ItemProgress } from '@/api/types'
import { mockApi } from '@/test/api'
import { renderApp } from '@/test/app'
import { categories, compendium, deer, eagle, makeItem, mission, wolf } from '@/test/fixtures'

const wolfDone: ItemProgress = {
  item_id: wolf.id,
  completed: true,
  steps: [
    { step_id: 11, slug: 'study', count: 1, completed: true },
    { step_id: 12, slug: 'skin', count: 1, completed: true },
  ],
  updated_at: null,
}

function mockCategory(items: Item[], progress: ItemProgress[] = []) {
  mockApi('get', '/catalog/items', { items, total: items.length, limit: 500, offset: 0 })
  mockApi('get', '/catalog/categories', categories)
  mockApi('get', '/progress/summary', {})
  return mockApi('get', '/progress/items', progress)
}

/** Nomes dos itens visíveis (links para a página do item). */
function names() {
  return screen
    .getAllByRole('link')
    .filter((link) => link.getAttribute('href')?.startsWith('/item/'))
    .map((link) => link.querySelector('h3')?.textContent ?? link.textContent)
}

describe('CategoryPage', () => {
  it('visitante vê a lista e, ao marcar uma etapa, vai para a entrada', async () => {
    const progress = mockCategory([wolf, deer])
    const { user, history } = renderApp('/c/animal?q=lobo', { session: null })
    const wolfSteps = within(await screen.findByRole('group', { name: 'Lobo Cinzento' }))
    expect(progress).toHaveLength(0)
    await user.click(wolfSteps.getByRole('button', { name: /Estudar/ }))
    await waitFor(() => {
      expect(history.location.pathname).toBe('/login')
    })
    expect(history.location.search).toContain('redirect=%2Fc%2Fanimal%3Fq%3Dlobo')
  })

  it('lista os itens com etapas e progresso', async () => {
    mockCategory([wolf, deer, eagle], [wolfDone])
    renderApp('/c/animal')
    expect(await screen.findByLabelText('Buscar')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Animais' })).toBeInTheDocument()
    expect(screen.getByText('1 de 3 concluídos')).toBeInTheDocument()
    expect(names()).toEqual(['Lobo Cinzento', 'Cervo-de-cauda-branca', 'Bald Eagle'])
    expect(screen.getByRole('link', { name: 'Lobo Cinzento' })).toHaveAttribute('href', '/item/1')
    expect(screen.getByText('Mamíferos · Grizzlies')).toBeInTheDocument()

    const wolfSteps = screen.getByRole('group', { name: 'Lobo Cinzento' })
    expect(within(wolfSteps).getByRole('button', { name: /Estudar/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('filtra por busca sem acento, grupo e situação', async () => {
    mockCategory([wolf, deer, eagle], [wolfDone])
    const { user, history } = renderApp('/c/animal')
    await screen.findByLabelText('Buscar')

    await user.type(screen.getByLabelText('Buscar'), 'CERVO{Enter}')
    expect(names()).toEqual(['Cervo-de-cauda-branca'])
    expect(history.location.search).toContain('q=CERVO')
    await user.clear(screen.getByLabelText('Buscar'))
    await user.type(screen.getByLabelText('Buscar'), 'grizz')
    expect(names()).toEqual(['Lobo Cinzento'])
    await user.clear(screen.getByLabelText('Buscar'))

    await user.selectOptions(screen.getByLabelText('Grupo'), 'birds')
    expect(names()).toEqual(['Bald Eagle'])
    await user.selectOptions(screen.getByLabelText('Grupo'), '')

    await user.selectOptions(screen.getByLabelText('Situação'), 'done')
    expect(names()).toEqual(['Lobo Cinzento'])
    await user.selectOptions(screen.getByLabelText('Situação'), 'missing')
    expect(names()).toEqual(['Cervo-de-cauda-branca', 'Bald Eagle'])
    expect(screen.getByRole('status')).toHaveTextContent('Mostrando 2 de 3')
    await user.selectOptions(screen.getByLabelText('Situação'), 'all')
    expect(history.location.search).toBe('')
  })

  it('filtra missões por capítulo e avisa quando não sobra nada', async () => {
    mockCategory([mission])
    const { user } = renderApp('/c/mission?q=xyz')
    expect(await screen.findByText('Nada encontrado com esses filtros.')).toBeInTheDocument()
    await user.clear(screen.getByLabelText('Buscar'))
    expect(screen.queryByLabelText('Grupo')).not.toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Capítulo'), 'chapter-1')
    expect(names()).toEqual(['Fora da Lei do Oeste'])
    await user.selectOptions(screen.getByLabelText('Capítulo'), '')
    expect(screen.getByRole('heading', { name: 'Capítulo 1' })).toBeInTheDocument()
    expect(screen.getByText('Nº 1')).toBeInTheDocument()
  })

  it('ignora filtros inválidos na URL', async () => {
    mockCategory([wolf])
    renderApp('/c/animal?status=talvez&chapter=chapter-9')
    expect(await screen.findByLabelText('Situação')).toBeInTheDocument()
    expect(screen.getByLabelText('Situação')).toHaveValue('all')
  })

  it('marca e desmarca etapas', async () => {
    const progress = mockCategory([wolf])
    const put = mockApi('put', '/progress/steps/:id', {})
    const del = mockApi('delete', '/progress/steps/:id', null, 204)
    const { user } = renderApp('/c/animal')
    const study = await screen.findByRole('button', { name: /Estudar/ })

    await user.click(study)
    expect(study).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => {
      expect(put).toHaveLength(1)
    })
    await waitFor(() => {
      expect(progress.length).toBeGreaterThan(1)
    })

    mockApi('get', '/progress/items', [
      { ...wolfDone, completed: false, steps: [wolfDone.steps[0]] },
    ])
    await user.click(screen.getByRole('button', { name: /Esfolar/ }))
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Estudar/ })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
    })
    await user.click(screen.getByRole('button', { name: /Estudar/ }))
    await waitFor(() => {
      expect(del).toHaveLength(1)
    })
  })

  it('mostra opcional e campo de quantidade', async () => {
    mockCategory([compendium, mission])
    const put = mockApi('put', '/progress/steps/:id', {})
    const { user } = renderApp('/c/completion_requirement')
    const saved = [
      {
        item_id: compendium.id,
        completed: true,
        steps: [{ step_id: 51, slug: 'done', count: 50, completed: true }],
        updated_at: null,
      },
    ]
    expect(await screen.findByText('(opcional)')).toBeInTheDocument()

    const input = screen.getByRole('spinbutton', { name: /Concluído/ })
    expect(screen.getByText('de 50')).toBeInTheDocument()
    mockApi('get', '/progress/items', saved)
    await user.clear(input)
    await user.type(input, '70{Enter}')
    expect(input).toHaveValue(50)
    await waitFor(() => {
      expect(put[0]?.body).toEqual({ count: 50 })
    })

    await user.clear(input)
    await user.type(input, 'x')
    await user.tab()
    expect(input).toHaveValue(50)
    expect(put).toHaveLength(1)
  })

  it('mostra erros do catálogo e do progresso', async () => {
    mockApi('get', '/catalog/categories', categories)
    mockApi('get', '/catalog/items', { detail: 'Catálogo indisponível.' }, 500)
    mockApi('get', '/progress/items', [])
    const { user } = renderApp('/c/animal')
    expect(await screen.findByRole('alert')).toHaveTextContent('Catálogo indisponível.')

    mockApi('get', '/catalog/items', { items: [wolf], total: 1, limit: 500, offset: 0 })
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByRole('heading', { name: 'Animais' })).toBeInTheDocument()
  })

  it('mostra erro do progresso e tenta de novo', async () => {
    mockCategory([wolf])
    mockApi('get', '/progress/items', { detail: 'Progresso indisponível.' }, 500)
    const { user } = renderApp('/c/animal')
    expect(await screen.findByRole('alert')).toHaveTextContent('Progresso indisponível.')
    mockApi('get', '/progress/items', [])
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByRole('heading', { name: 'Animais' })).toBeInTheDocument()
  })
})

describe('CategoryPage: personagens e missões', () => {
  it('personagens são só enciclopédia: sem progresso nem situação', async () => {
    const dutch = makeItem({
      id: 60,
      category: 'character',
      slug: 'dutch-van-der-linde',
      name_en: 'Dutch van der Linde',
      name_pt: null,
    })
    const items = mockApi('get', '/catalog/items', {
      items: [dutch],
      total: 1,
      limit: 500,
      offset: 0,
    })
    mockApi('get', '/catalog/categories', [])
    renderApp('/c/character')
    expect(await screen.findByText('1 registros')).toBeInTheDocument()
    expect(screen.queryByLabelText('Situação')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Concluído/ })).not.toBeInTheDocument()
    expect(names()).toEqual(['Dutch van der Linde'])
    expect(items[0]?.url.searchParams.get('category')).toBe('character')
  })

  it('missão concluída ganha carimbo e mostra as etiquetas', async () => {
    const tagged = { ...mission, tags: ['honor', 'segredo'] }
    mockCategory(
      [tagged],
      [
        {
          item_id: mission.id,
          completed: true,
          steps: [{ step_id: 41, slug: 'complete', count: 1, completed: true }],
          updated_at: null,
        },
      ],
    )
    renderApp('/c/mission')
    expect(await screen.findByText('Honra · segredo')).toBeInTheDocument()
    expect(screen.getByText('Concluído', { selector: '.stamp' })).toBeInTheDocument()
  })

  it('missões mostram o começo da descrição', async () => {
    const described = makeItem({
      id: 70,
      category: 'stranger_mission',
      slug: 'fundraiser',
      name_en: 'Fundraiser',
      description_en: 'A woman collects donations.',
      description_pt: 'Uma mulher recolhe doações.\n\nDoar dá honra.',
    })
    mockCategory([described])
    renderApp('/c/stranger_mission')
    expect(await screen.findByText('Uma mulher recolhe doações.')).toBeInTheDocument()
    expect(screen.queryByText(/Doar dá honra/)).not.toBeInTheDocument()
  })

  it('na linha do tempo, a descrição aparece embaixo do nome', async () => {
    mockCategory([{ ...mission, description_en: 'Arthur goes fishing.', description_pt: null }])
    renderApp('/c/mission')
    expect(await screen.findByText('Arthur goes fishing.')).toBeInTheDocument()
  })
})
