import { screen, waitFor } from '@testing-library/react'

import { renderApp } from '@/test/app'
import { authError } from '@/test/auth'
import { mockDashboard } from '@/test/dashboard'

describe('ResetPasswordPage', () => {
  it('salva a senha nova e entra no app', async () => {
    mockDashboard()
    const { auth, user, history } = renderApp('/reset-password')
    await screen.findByRole('heading', { name: 'Senha Nova' })
    await user.type(screen.getByLabelText('Senha nova'), 'senha-nova-1')

    auth.client.updateUser.mockResolvedValueOnce(authError('same_password') as never)
    await user.click(screen.getByRole('button', { name: 'Salvar senha' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('precisa ser diferente')

    auth.client.updateUser.mockResolvedValueOnce(authError('estranho') as never)
    await user.click(screen.getByRole('button', { name: 'Salvar senha' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível entrar.')

    auth.client.updateUser.mockRejectedValueOnce(new Error('rede caiu'))
    await user.click(screen.getByRole('button', { name: 'Salvar senha' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível entrar.')

    await user.click(screen.getByRole('button', { name: 'Salvar senha' }))
    expect(auth.client.updateUser).toHaveBeenLastCalledWith({ password: 'senha-nova-1' })
    await waitFor(() => {
      expect(history.location.pathname).toBe('/')
    })
  })

  it('sem sessão, avisa que o link expirou', async () => {
    const { user, history } = renderApp('/reset-password', { session: null })
    expect(await screen.findByText(/Este link expirou/)).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Ir para a entrada' }))
    await waitFor(() => {
      expect(history.location.pathname).toBe('/login')
    })
  })
})
