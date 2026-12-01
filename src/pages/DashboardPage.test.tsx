import { screen, within } from '@testing-library/react'

import { mockApi } from '@/test/api'
import { renderApp } from '@/test/app'
import { mockDashboard } from '@/test/dashboard'
import { summary } from '@/test/fixtures'

describe('DashboardPage', () => {
  it('abre com o que falta e o livro-caixa na ordem do jogo', async () => {
    mockDashboard()
    renderApp('/')
    expect(await screen.findByRole('heading', { name: 'Faltam 124 marcos.' })).toBeVisible()
    expect(screen.getByText('1 de 125 concluídos · 0.8% da jornada')).toBeInTheDocument()

    const ledger = within(screen.getByRole('region', { name: 'O livro-caixa' }))
    const rows = ledger.getAllByRole('link')
    expect(rows.map((link) => link.getAttribute('href'))).toEqual(['/c/mission', '/c/animal'])
    expect(rows[1]).toHaveAccessibleName('Animais: 1 de 3')
    expect(screen.getByText('1 de 3 · 3 de 5 etapas')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Animais' })).toHaveAttribute(
      'aria-valuenow',
      '33.3',
    )
  })

  it('mostra o que ainda falta em cada família e a gangue', async () => {
    mockDashboard()
    renderApp('/')
    const wolves = await screen.findAllByRole('link', { name: 'Lobo Cinzento' })
    expect(wolves[0]).toHaveAttribute('href', '/item/1')
    expect(screen.getByRole('heading', { name: 'A gangue' })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Arthur Morgan' })).toHaveAttribute(
      'href',
      '/item/900',
    )
    expect(screen.queryByRole('link', { name: 'Item PT 901' })).not.toBeInTheDocument()
    // Rostos principais primeiro, o resto em ordem alfabética.
    const gang = screen
      .getAllByRole('link')
      .filter((link) =>
        ['/item/900', '/item/902', '/item/903'].includes(link.getAttribute('href') ?? ''),
      )
      .map((link) => link.querySelector('p')?.textContent)
    expect(gang).toEqual(['Arthur Morgan', 'Annabelle', 'Uncle'])
    expect(screen.getByRole('link', { name: 'Conhecer todos os personagens →' })).toHaveAttribute(
      'href',
      '/c/character',
    )
  })

  it('avisa quando nada falta e quando a jornada acabou', async () => {
    mockDashboard([])
    mockApi('get', '/progress/summary', { ...summary, completed: 125, percent: 100 })
    renderApp('/')
    expect(await screen.findByRole('heading', { name: 'Jornada completa.' })).toBeVisible()
    expect((await screen.findAllByText('Nada faltando aqui.')).length).toBeGreaterThan(0)
  })

  it('mostra erro e tenta de novo', async () => {
    mockDashboard()
    mockApi('get', '/progress/summary', { detail: 'Banco fora do ar.' }, 503)
    const { user } = renderApp('/')
    expect(await screen.findByRole('alert')).toHaveTextContent('Banco fora do ar.')
    mockApi('get', '/progress/summary', summary)
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByRole('heading', { name: 'Faltam 124 marcos.' })).toBeVisible()
  })
})
