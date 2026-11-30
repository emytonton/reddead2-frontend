import { render, screen, waitFor } from '@testing-library/react'

import { keys } from '@/api/queries'
import { mockApi } from '@/test/api'
import { renderApp } from '@/test/app'
import { fakeAuthClient } from '@/test/auth'
import { summary } from '@/test/fixtures'

import { App } from './App'

describe('rotas protegidas', () => {
  it('sem login vai para /login guardando o destino', async () => {
    const { history } = renderApp('/c/animal?status=missing', { session: null })
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    expect(history.location.pathname).toBe('/login')
    expect(history.location.search).toContain('redirect=%2Fc%2Fanimal%3Fstatus%3Dmissing')
  })

  it('depois do login volta para o destino', async () => {
    mockApi('get', '/progress/summary', summary)
    const { history, user } = renderApp('/login?redirect=%2Fsettings', { session: null })
    await user.type(await screen.findByLabelText('E-mail'), 'a@b.c')
    await user.type(screen.getByLabelText('Senha'), 'segredo123')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    await waitFor(() => {
      expect(history.location.pathname).toBe('/settings')
    })
  })

  it('logado, /login leva ao painel e ignora destino externo', async () => {
    mockApi('get', '/progress/summary', summary)
    const { history } = renderApp('/login?redirect=%2F%2Fevil.com')
    expect(await screen.findByRole('heading', { name: 'Seu progresso' })).toBeInTheDocument()
    expect(history.location.pathname).toBe('/')
  })

  it('sair volta ao login e apaga os dados do usuário', async () => {
    mockApi('get', '/progress/summary', summary)
    const { history, user, queryClient } = renderApp('/')
    await screen.findByRole('heading', { name: 'Seu progresso' })
    await user.click(screen.getByRole('button', { name: 'Sair' }))
    await waitFor(() => {
      expect(history.location.pathname).toBe('/login')
    })
    expect(queryClient.getQueryData(keys.summary)).toBeUndefined()
  })
})

describe('idioma e páginas especiais', () => {
  it('usa o idioma das configurações', async () => {
    mockApi('get', '/progress/summary', summary)
    renderApp('/', { settings: { current_chapter: null, language: 'en' } })
    expect(await screen.findByRole('heading', { name: 'Your progress' })).toBeInTheDocument()
    expect(screen.getByText(/Fan project/)).toBeInTheDocument()
  })

  it('rota desconhecida mostra "não encontrada"', async () => {
    renderApp('/nada/aqui')
    expect(await screen.findByRole('heading', { name: 'Página não encontrada.' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Voltar ao painel' })).toHaveAttribute('href', '/')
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
    mockApi('get', '/progress/summary', summary)
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByRole('heading', { name: 'Seu progresso' })).toBeVisible()
  })
})

describe('App em produção', () => {
  it('funciona com histórico do navegador e cache próprios', async () => {
    window.history.replaceState(null, '', '/login')
    render(<App authClient={fakeAuthClient(null).asAuthClient} apiUrl="http://api.test" />)
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })
})
