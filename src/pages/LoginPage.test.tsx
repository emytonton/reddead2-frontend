import { screen } from '@testing-library/react'

import { renderApp } from '@/test/app'
import { authError } from '@/test/auth'

async function setup() {
  const app = renderApp('/login', { session: null })
  await screen.findByRole('heading', { name: 'Registro de Entrada' })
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
    await user.click(screen.getByRole('button', { name: 'Criar uma conta' }))
    expect(screen.getByRole('heading', { name: 'Nova Ficha' })).toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toHaveAttribute('autocomplete', 'new-password')
    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Enviamos um link')
    expect(auth.client.signUp).toHaveBeenCalledOnce()

    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('cadastro sem confirmação não mostra aviso', async () => {
    const { auth, user } = await setup()
    auth.client.signUp.mockResolvedValueOnce({
      data: { session: {}, user: null },
      error: null,
    } as never)
    await user.click(screen.getByRole('button', { name: 'Criar uma conta' }))
    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(auth.client.signUp).toHaveBeenCalledOnce()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('mostra e esconde a senha', async () => {
    const { user } = await setup()
    const field = screen.getByLabelText('Senha')
    expect(field).toHaveAttribute('type', 'password')
    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }))
    expect(field).toHaveAttribute('type', 'text')
    await user.click(screen.getByRole('button', { name: 'Esconder senha' }))
    expect(field).toHaveAttribute('type', 'password')
  })

  it('sem "Lembrar de mim", a sessão fica só até fechar o navegador', async () => {
    const { user } = await setup()
    const remember = screen.getByRole('checkbox', { name: 'Lembrar de mim' })
    expect(remember).toBeChecked()
    await user.click(remember)
    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(localStorage.getItem('rdr2-remember')).toBe('0')
    localStorage.clear()
  })

  it('pede o link para criar uma senha nova', async () => {
    const { auth, user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Esqueci minha senha' }))
    expect(screen.getByRole('heading', { name: 'Recuperar Senha' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Senha')).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('E-mail'), 'a@b.c')
    await user.click(screen.getByRole('button', { name: 'Enviar link' }))
    expect(await screen.findByRole('status')).toHaveTextContent('o link para criar uma senha nova')
    expect(auth.client.resetPasswordForEmail).toHaveBeenCalledWith('a@b.c', {
      redirectTo: `${window.location.origin}/reset-password`,
    })

    auth.client.resetPasswordForEmail.mockResolvedValueOnce(
      authError('over_email_send_rate_limit') as never,
    )
    await user.click(screen.getByRole('button', { name: 'Enviar link' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Muitos e-mails')

    await user.click(screen.getByRole('button', { name: 'Voltar para o registro' }))
    expect(screen.getByRole('heading', { name: 'Registro de Entrada' })).toBeInTheDocument()
  })
})
