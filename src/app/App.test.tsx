import { render, screen, waitFor, within } from '@testing-library/react'

import { keys } from '@/api/queries'
import { mockApi } from '@/test/api'
import { renderApp } from '@/test/app'
import { fakeAuthClient } from '@/test/auth'
import { mockDashboard } from '@/test/dashboard'
import { categories, summary } from '@/test/fixtures'

import { App } from './App'

describe('visitante e rotas protegidas', () => {
  it('sem login, configurações vai para /login guardando o destino', async () => {
    const { history } = renderApp('/settings', { session: null })
    expect(await screen.findByRole('heading', { name: 'Registro de Entrada' })).toBeInTheDocument()
    expect(history.location.pathname).toBe('/login')
    expect(history.location.search).toContain('redirect=%2Fsettings')
  })

  it('visitante vê o diário com tudo por fazer e o convite para entrar', async () => {
    mockApi('get', '/catalog/categories', [
      ...categories,
      { category: 'character', total: 9, groups: [] },
    ])
    mockDashboard()
    const { user, history } = renderApp('/?x=1', { session: null })
    expect(await screen.findByRole('heading', { name: 'Faltam 125 marcos.' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Animais: 0 de 3' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Personagens: / })).not.toBeInTheDocument()
    expect(
      within(screen.getByRole('navigation', { name: 'Navegação principal' })).queryByRole('link', {
        name: 'Configurações',
      }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Entrar para salvar o progresso' }))
    await waitFor(() => {
      expect(history.location.pathname).toBe('/login')
    })
    expect(history.location.search).toContain('redirect=%2F')
  })

  it('no cabeçalho, "Entrar" guarda a página atual', async () => {
    mockApi('get', '/catalog/categories', categories)
    mockDashboard()
    const { user, history } = renderApp('/', { session: null })
    await screen.findByRole('heading', { name: 'Faltam 125 marcos.' })
    const nav = within(screen.getByRole('navigation', { name: 'Navegação principal' }))
    await user.click(nav.getByRole('link', { name: 'Entrar' }))
    await waitFor(() => {
      expect(history.location.pathname).toBe('/login')
    })
  })

  it('depois do login volta para o destino', async () => {
    mockDashboard()
    const { history, user } = renderApp('/login?redirect=%2Fsettings', { session: null })
    await user.type(await screen.findByLabelText('E-mail'), 'a@b.c')
    await user.type(screen.getByLabelText('Senha'), 'segredo123')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    await waitFor(() => {
      expect(history.location.pathname).toBe('/settings')
    })
  })

  it('logado, /login leva ao painel e ignora destino externo', async () => {
    mockDashboard()
    const { history } = renderApp('/login?redirect=%2F%2Fevil.com')
    expect(await screen.findByRole('heading', { name: 'Faltam 124 marcos.' })).toBeInTheDocument()
    expect(history.location.pathname).toBe('/')
  })

  it('sair continua na página como visitante e apaga os dados do usuário', async () => {
    mockDashboard()
    mockApi('get', '/catalog/categories', categories)
    const { history, user, queryClient } = renderApp('/')
    await screen.findByRole('heading', { name: 'Faltam 124 marcos.' })
    await user.click(screen.getByRole('button', { name: 'Sair' }))
    expect(await screen.findByRole('heading', { name: 'Faltam 125 marcos.' })).toBeInTheDocument()
    expect(history.location.pathname).toBe('/')
    expect(queryClient.getQueryData(keys.summary)).toBeUndefined()
  })
})

describe('idioma e páginas especiais', () => {
  it('usa o idioma das configurações', async () => {
    mockDashboard()
    renderApp('/', { settings: { current_chapter: null, language: 'en' } })
    expect(
      await screen.findByRole('heading', { name: '124 milestones to go.' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Non-commercial fan project/)).toBeInTheDocument()
  })

  it('rota desconhecida mostra "não encontrada"', async () => {
    renderApp('/nada/aqui')
    expect(await screen.findByRole('heading', { name: 'Trilha perdida.' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Voltar ao diário' })).toHaveAttribute('href', '/')
  })

  it('categoria ou item inválidos mostram "não encontrado"', async () => {
    renderApp('/c/dragoes')
    expect(await screen.findByRole('heading', { name: 'Categoria não encontrada.' })).toBeVisible()
  })

  it('id de item inválido mostra "não encontrado"', async () => {
    renderApp('/item/abc')
    expect(await screen.findByRole('heading', { name: 'Item não encontrado.' })).toBeVisible()
  })

  it('erro inesperado numa tela mostra a mensagem e deixa tentar de novo', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    mockApi('get', '/progress/summary', { ...summary, categories: null })
    const { user } = renderApp('/')
    expect(await screen.findByRole('alert')).toHaveTextContent('Algo deu errado.')
    mockDashboard()
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByRole('heading', { name: 'Faltam 124 marcos.' })).toBeVisible()
  })
})

describe('App em produção', () => {
  it('funciona com histórico do navegador e cache próprios', async () => {
    window.history.replaceState(null, '', '/login')
    render(<App authClient={fakeAuthClient(null).asAuthClient} apiUrl="http://api.test" />)
    expect(await screen.findByRole('heading', { name: 'Registro de Entrada' })).toBeInTheDocument()
  })
})
