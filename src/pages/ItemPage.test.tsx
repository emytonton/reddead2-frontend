import { screen } from '@testing-library/react'

import { mockApi } from '@/test/api'
import { renderApp } from '@/test/app'
import { eagle, mission, wolf } from '@/test/fixtures'

describe('ItemPage', () => {
  it('mostra detalhes, etapas e fonte', async () => {
    mockApi('get', '/catalog/items/1', wolf)
    mockApi('get', '/progress/items', [
      {
        item_id: wolf.id,
        completed: true,
        steps: [
          { step_id: 11, slug: 'study', count: 1, completed: true },
          { step_id: 12, slug: 'skin', count: 1, completed: true },
        ],
        updated_at: null,
      },
    ])
    renderApp('/item/1')
    expect(await screen.findByRole('heading', { name: 'Lobo Cinzento' })).toBeInTheDocument()
    expect(screen.getByText('Gray Wolf')).toBeInTheDocument()
    expect(await screen.findByText('✔ Concluído')).toBeInTheDocument()
    expect(screen.getByText('Mamíferos')).toBeInTheDocument()
    expect(screen.getByText('Grizzlies')).toBeInTheDocument()
    expect(screen.getByText('Um lobo.')).toBeInTheDocument()
    expect(screen.getByText('Lendário')).toBeInTheDocument()
    expect(screen.getByText('novo')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '← Animais' })).toHaveAttribute('href', '/c/animal')

    const links = screen.getAllByRole('link', { name: 'Red Dead Wiki (CC BY-SA)' })
    expect(links.map((link) => link.getAttribute('href'))).toContain(wolf.source_url)
    for (const link of links) expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('em inglês usa nome e descrição em inglês', async () => {
    mockApi('get', '/catalog/items/1', wolf)
    mockApi('get', '/progress/items', [])
    renderApp('/item/1', { settings: { current_chapter: null, language: 'en' } })
    expect(await screen.findByRole('heading', { name: 'Gray Wolf' })).toBeInTheDocument()
    expect(screen.getByText('Lobo Cinzento')).toBeInTheDocument()
    expect(screen.getByText('A wolf.')).toBeInTheDocument()
    expect(await screen.findByText('Pending')).toBeInTheDocument()
  })

  it('item sem extras e com link inseguro', async () => {
    mockApi('get', '/catalog/items/3', { ...eagle, source_url: 'javascript:alert(1)' })
    mockApi('get', '/progress/items', [])
    renderApp('/item/3')
    expect(await screen.findByRole('heading', { name: 'Bald Eagle' })).toBeInTheDocument()
    expect(screen.queryByText('Fonte:', { exact: false })).not.toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('missão mostra o capítulo', async () => {
    mockApi('get', '/catalog/items/4', { ...mission, description_en: 'Only English.' })
    mockApi('get', '/progress/items', [])
    renderApp('/item/4')
    expect(await screen.findByText('Capítulo 1')).toBeInTheDocument()
    expect(screen.getByText('Only English.')).toBeInTheDocument()
  })

  it('mostra erros do item e do progresso', async () => {
    mockApi('get', '/catalog/items/9', { detail: 'Item não encontrado.' }, 404)
    const { user } = renderApp('/item/9')
    expect(await screen.findByRole('alert')).toHaveTextContent('Item não encontrado.')

    mockApi('get', '/catalog/items/9', wolf)
    mockApi('get', '/progress/items', { detail: 'Sem progresso.' }, 500)
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByText('Sem progresso.')).toBeInTheDocument()

    mockApi('get', '/progress/items', [])
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByRole('group', { name: 'Lobo Cinzento' })).toBeInTheDocument()
  })
})
