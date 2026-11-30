import { screen, within } from '@testing-library/react'

import { mockApi } from '@/test/api'
import { renderApp } from '@/test/app'
import { summary } from '@/test/fixtures'

describe('DashboardPage', () => {
  it('mostra o geral e as categorias na ordem do jogo', async () => {
    mockApi('get', '/progress/summary', {
      ...summary,
      categories: [...summary.categories].reverse(),
    })
    renderApp('/')
    expect(await screen.findByText('0.8%')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Geral' })).toHaveAttribute(
      'aria-valuenow',
      '0.8',
    )

    const links = within(screen.getByRole('list')).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/c/mission', '/c/animal'])
    expect(links[0]).toHaveTextContent('Missões da história')
    expect(links[0]).not.toHaveTextContent('etapas')
    expect(links[1]).toHaveTextContent('1 de 3 · 3 de 5 etapas')
  })

  it('mostra erro e tenta de novo', async () => {
    mockApi('get', '/progress/summary', { detail: 'Banco fora do ar.' }, 503)
    const { user } = renderApp('/')
    expect(await screen.findByRole('alert')).toHaveTextContent('Banco fora do ar.')
    mockApi('get', '/progress/summary', summary)
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByText('0.8%')).toBeInTheDocument()
  })
})
