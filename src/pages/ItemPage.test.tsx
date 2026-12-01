import { screen } from '@testing-library/react'

import { mockApi } from '@/test/api'
import { renderApp } from '@/test/app'
import { deer, eagle, makeItem, mission, wolf } from '@/test/fixtures'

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
    expect(await screen.findByText('Concluído', { selector: '.stamp' })).toBeInTheDocument()
    expect(screen.getByText('Mamíferos')).toBeInTheDocument()
    expect(screen.getByText('Grizzlies')).toBeInTheDocument()
    expect(screen.getByText('Um lobo.')).toBeInTheDocument()
    expect(screen.getByText('Lendário')).toBeInTheDocument()
    expect(screen.getByText('novo')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Natureza · Animais' })).toHaveAttribute(
      'href',
      '/c/animal',
    )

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

describe('ItemPage com imagens e personagens', () => {
  const dutch = makeItem({
    id: 50,
    category: 'character',
    slug: 'dutch-van-der-linde',
    name_en: 'Dutch van der Linde',
    name_pt: null,
    description_en: 'Gang leader.\n\nDreamer.',
  })

  it('mostra a galeria, os créditos da imagem e os do mesmo grupo', async () => {
    mockApi('get', '/catalog/items/1', wolf)
    mockApi('get', '/progress/items', [])
    mockApi('get', '/catalog/items', {
      items: [wolf, deer, eagle],
      total: 3,
      limit: 500,
      offset: 0,
    })
    renderApp('/item/1')
    expect(await screen.findByRole('heading', { name: 'Imagens' })).toBeInTheDocument()
    expect(document.querySelectorAll('img[src^="/media/animal/gray-wolf--"]')).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Imagem: Red Dead Wiki' })).toHaveAttribute(
      'href',
      'https://reddead.fandom.com/wiki/File:Gray_Wolf.jpg',
    )
    expect(await screen.findByRole('heading', { name: 'Do mesmo grupo · Mamíferos' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Cervo-de-cauda-branca' })).toHaveAttribute(
      'href',
      '/item/2',
    )
    expect(screen.queryByRole('link', { name: 'Bald Eagle' })).not.toBeInTheDocument()
  })

  it('missão mostra quem pede, com foto', async () => {
    mockApi('get', '/catalog/items/4', mission)
    mockApi('get', '/progress/items', [])
    mockApi('get', '/catalog/items', { items: [dutch], total: 1, limit: 500, offset: 0 })
    renderApp('/item/4')
    expect(await screen.findByRole('heading', { name: 'Quem pede' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Dutch van der Linde' })).toHaveAttribute(
      'href',
      '/item/50',
    )
  })

  it('personagem mostra ficha e missões, sem livro-caixa', async () => {
    mockApi('get', '/catalog/items/50', dutch)
    mockApi('get', '/catalog/items', { items: [mission], total: 1, limit: 500, offset: 0 })
    renderApp('/item/50')
    expect(await screen.findByRole('heading', { name: 'Missões' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Fora da Lei do Oeste' })).toHaveAttribute(
      'href',
      '/item/4',
    )
    expect(screen.getByText('Dreamer.')).toBeInTheDocument()
    expect(screen.getByText('Van der Linde gang')).toBeInTheDocument()
    expect(screen.queryByText('Gang leader')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'No livro-caixa' })).not.toBeInTheDocument()
  })

  it('personagem mostra os outros do mesmo grupo em retrato', async () => {
    const gang = { slug: 'van-der-linde-gang', name_en: 'Van der Linde Gang', name_pt: 'Gangue' }
    const arthur = makeItem({
      id: 51,
      category: 'character',
      slug: 'arthur-morgan',
      name_en: 'Arthur Morgan',
      name_pt: null,
      group: gang,
    })
    mockApi('get', '/catalog/items/50', { ...dutch, group: gang })
    mockApi('get', '/catalog/items', { items: [arthur], total: 1, limit: 500, offset: 0 })
    renderApp('/item/50')
    expect(await screen.findByRole('heading', { name: 'Do mesmo grupo · Gangue' })).toBeVisible()
    const link = screen.getByRole('link', { name: 'Arthur Morgan' })
    expect(link.querySelector('[style]')).toHaveStyle({ aspectRatio: String(3 / 4) })
  })

  it('em inglês a ficha mostra todos os campos', async () => {
    mockApi('get', '/catalog/items/50', dutch)
    mockApi('get', '/catalog/items', { items: [], total: 0, limit: 500, offset: 0 })
    renderApp('/item/50', { settings: { current_chapter: null, language: 'en' } })
    expect(await screen.findByText('Gang leader')).toBeInTheDocument()
    expect(screen.getByText('Occupation')).toBeInTheDocument()
  })
})
