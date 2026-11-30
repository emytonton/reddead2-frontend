import { screen } from '@testing-library/react'

import { renderApp } from '@/test/app'
import { authError } from '@/test/auth'

async function setup() {
  const app = renderApp('/login', { session: null })
  await screen.findByRole('heading', { name: 'Entrar' })
  return app
}

async function fill(user: ReturnType<typeof renderApp>['user']) {
  await user.type(screen.getByLabelText('E-mail'), 'a@b.c')
  await user.type(screen.getByLabelText('Senha'), 'segredo123')
}

describe('LoginPage', () => {
  it('entra com Google', async () => {
    const { auth, user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Entrar com Google' }))
    expect(auth.client.signInWithOAuth).toHaveBeenCalledOnce()
  })

  it('traduz erros conhecidos do Supabase', async () => {
    const { auth, user } = await setup()
    auth.client.signInWithPassword.mockResolvedValueOnce(authError('invalid_credentials') as never)
    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos.')
  })

  it('usa mensagem genérica para erros desconhecidos', async () => {
    const { auth, user } = await setup()
    auth.client.signInWithOAuth.mockResolvedValueOnce(authError('estranho') as never)
    await user.click(screen.getByRole('button', { name: 'Entrar com Google' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível entrar.')

    auth.client.signInWithOAuth.mockRejectedValueOnce(new Error('rede caiu'))
    await user.click(screen.getByRole('button', { name: 'Entrar com Google' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível entrar.')
  })

  it('cria conta e pede confirmação do e-mail', async () => {
    const { auth, user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Não tem conta? Criar conta' }))
    expect(screen.getByRole('heading', { name: 'Criar conta' })).toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toHaveAttribute('autocomplete', 'new-password')
    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Enviamos um link')
    expect(auth.client.signUp).toHaveBeenCalledOnce()

    await user.click(screen.getByRole('button', { name: 'Já tem conta? Entrar' }))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('cadastro sem confirmação não mostra aviso', async () => {
    const { auth, user } = await setup()
    auth.client.signUp.mockResolvedValueOnce({
      data: { session: {}, user: null },
      error: null,
    } as never)
    await user.click(screen.getByRole('button', { name: 'Não tem conta? Criar conta' }))
    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(auth.client.signUp).toHaveBeenCalledOnce()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
