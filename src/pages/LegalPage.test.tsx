import { screen, waitFor, within } from '@testing-library/react'

import { renderApp } from '@/test/app'

describe('LegalPage', () => {
  it('abre os termos pelo rodapé e volta', async () => {
    const { user, history } = renderApp('/login', { session: null })
    await screen.findByRole('heading', { name: 'Registro de Entrada' })
    await user.click(
      within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Termos de uso' }),
    )
    expect(await screen.findByRole('heading', { name: 'Termos de Uso' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Projeto de fã' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Abrir uma issue no GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/emytonton/reddead2-frontend/issues',
    )
    await user.click(screen.getByRole('button', { name: '← Voltar' }))
    await waitFor(() => {
      expect(history.location.pathname).toBe('/login')
    })
  })

  it('mostra a política de privacidade', async () => {
    renderApp('/privacy', { session: null })
    expect(await screen.findByRole('heading', { name: 'Privacidade' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Seus direitos' })).toBeInTheDocument()
  })
})
