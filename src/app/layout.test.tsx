import { fireEvent, screen, waitFor, within } from '@testing-library/react'

import { mockApi } from '@/test/api'
import { renderApp } from '@/test/app'
import { mockDashboard } from '@/test/dashboard'

describe('cabeçalho', () => {
  it('fica sólido ao rolar a página', async () => {
    mockDashboard()
    renderApp('/')
    const header = (await screen.findByRole('navigation', { name: 'Navegação principal' })).closest(
      'header',
    )
    expect(header).not.toHaveClass('bg-night/92')
    Object.defineProperty(window, 'scrollY', { value: 300, configurable: true })
    fireEvent.scroll(window)
    expect(header).toHaveClass('bg-night/92')
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
  })

  it('nas configurações já começa sólido', async () => {
    renderApp('/settings')
    const nav = await screen.findByRole('navigation', { name: 'Navegação principal' })
    expect(nav.closest('header')).toHaveClass('bg-night/92')
  })
})

describe('índice', () => {
  async function openIndex() {
    mockDashboard()
    const app = renderApp('/')
    await screen.findByRole('heading', { name: 'Faltam 124 marcos.' })
    await app.user.click(screen.getByRole('button', { name: 'Índice' }))
    return { ...app, dialog: screen.getByRole('dialog', { name: 'Índice' }) }
  }

  it('lista as categorias por família e troca a paisagem no hover e no foco', async () => {
    const { dialog, user } = await openIndex()
    const index = within(dialog)
    expect(index.getByRole('heading', { name: 'Natureza' })).toBeInTheDocument()
    await waitFor(() => {
      expect(dialog.querySelector('img')).toHaveAttribute('src', '/media/scenes/mission.webp')
    })
    await user.hover(index.getByRole('link', { name: 'Animais' }))
    expect(dialog.querySelector('img')).toHaveAttribute('src', '/media/scenes/animal.webp')
    fireEvent.focus(index.getByRole('link', { name: 'Peixes' }))
    expect(dialog.querySelector('img')).toBeNull()
    expect(document.body.style.overflow).toBe('hidden')
  })

  it('fecha com Esc, com o botão e ao abrir uma categoria', async () => {
    const { user, history } = await openIndex()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('')

    await user.click(screen.getByRole('button', { name: 'Índice' }))
    await user.keyboard('a')
    await user.click(screen.getByRole('button', { name: 'Fechar o índice' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    mockApi('get', '/catalog/categories', [])
    mockApi('get', '/progress/items', [])
    await user.click(screen.getByRole('button', { name: 'Índice' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Animais' }))
    await waitFor(() => {
      expect(history.location.pathname).toBe('/c/animal')
    })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('no celular traz os atalhos do diário, configurações e sair', async () => {
    const { user, history } = await openIndex()
    const dialog = within(screen.getByRole('dialog'))
    await user.click(dialog.getByRole('link', { name: 'Configurações' }))
    await waitFor(() => {
      expect(history.location.pathname).toBe('/settings')
    })

    await user.click(screen.getByRole('button', { name: 'Índice' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Diário' }))
    await waitFor(() => {
      expect(history.location.pathname).toBe('/')
    })

    mockApi('get', '/catalog/categories', [])
    await user.click(screen.getByRole('button', { name: 'Índice' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Sair' }))
    await user.click(screen.getByRole('button', { name: 'Índice' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Entrar' }))
    await waitFor(() => {
      expect(history.location.pathname).toBe('/login')
    })
  })
})
