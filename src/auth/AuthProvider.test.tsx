import { render, renderHook, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'

import { authError, fakeAuthClient, fakeSession } from '@/test/auth'

import { AuthProvider } from './AuthProvider'
import { AuthFailure } from './context'
import { supabase } from './supabase'
import { useAuth } from './useAuth'

function setup(initial = fakeSession()) {
  const fake = fakeAuthClient(initial)
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AuthProvider client={fake.asAuthClient} fallback={<p>carregando</p>}>
      {children}
    </AuthProvider>
  )
  return { fake, ...renderHook(() => useAuth(), { wrapper }) }
}

describe('AuthProvider', () => {
  it('mostra o fallback até carregar a sessão salva', async () => {
    const fake = fakeAuthClient(null)
    render(
      <AuthProvider client={fake.asAuthClient} fallback={<p>carregando</p>}>
        <p>app</p>
      </AuthProvider>,
    )
    expect(screen.getByText('carregando')).toBeInTheDocument()
    expect(await screen.findByText('app')).toBeInTheDocument()
  })

  it('expõe a sessão e o token', async () => {
    const { result } = setup()
    await waitFor(() => {
      expect(result.current.session?.user.id).toBe('user-1')
    })
    await expect(result.current.getToken()).resolves.toBe('token-1')
  })

  it('acompanha login e logout', async () => {
    const { result, fake } = setup(null as never)
    await waitFor(() => {
      expect(result.current.session).toBeNull()
    })
    await expect(result.current.getToken()).resolves.toBeNull()

    await result.current.signInWithPassword('a@b.c', 'segredo123')
    await waitFor(() => {
      expect(result.current.session).not.toBeNull()
    })
    expect(fake.client.signInWithPassword).toHaveBeenCalledWith({
      email: 'a@b.c',
      password: 'segredo123',
    })

    await result.current.signOut()
    await waitFor(() => {
      expect(result.current.session).toBeNull()
    })
  })

  it('pede o Google voltando para /login', async () => {
    const { result, fake } = setup()
    await waitFor(() => {
      expect(result.current.session).not.toBeNull()
    })
    await result.current.signInWithGoogle()
    expect(fake.client.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/login` },
    })
  })

  it('cadastro diz se precisa confirmar o e-mail', async () => {
    const { result, fake } = setup()
    await waitFor(() => {
      expect(result.current.session).not.toBeNull()
    })
    await expect(result.current.signUp('a@b.c', 'segredo123')).resolves.toBe(true)
    fake.client.signUp.mockResolvedValueOnce({
      data: { session: fakeSession() as never, user: null },
      error: null,
    })
    await expect(result.current.signUp('a@b.c', 'segredo123')).resolves.toBe(false)
  })

  it('transforma erros do Supabase em AuthFailure', async () => {
    const { result, fake } = setup()
    await waitFor(() => {
      expect(result.current.session).not.toBeNull()
    })
    fake.client.signInWithPassword.mockResolvedValueOnce(authError('invalid_credentials') as never)
    const error = await result.current.signInWithPassword('a@b.c', 'x').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(AuthFailure)
    expect(error).toMatchObject({ code: 'invalid_credentials' })

    fake.client.signOut.mockResolvedValueOnce({ error: { code: undefined } } as never)
    await expect(result.current.signOut()).rejects.toMatchObject({ code: 'unknown' })
  })

  it('pede o e-mail de redefinição e troca a senha', async () => {
    const { result, fake } = setup()
    await waitFor(() => {
      expect(result.current.session).not.toBeNull()
    })
    await result.current.requestPasswordReset('a@b.c')
    expect(fake.client.resetPasswordForEmail).toHaveBeenCalledWith('a@b.c', {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    await result.current.updatePassword('senha-nova-1')
    expect(fake.client.updateUser).toHaveBeenCalledWith({ password: 'senha-nova-1' })

    fake.client.updateUser.mockResolvedValueOnce(authError('same_password') as never)
    await expect(result.current.updatePassword('senha-nova-1')).rejects.toBeInstanceOf(AuthFailure)
  })

  it('ignora a sessão salva que chega depois de desmontar', async () => {
    const fake = fakeAuthClient(fakeSession())
    const { unmount } = render(
      <AuthProvider client={fake.asAuthClient} fallback={null}>
        <p>app</p>
      </AuthProvider>,
    )
    unmount()
    await Promise.resolve()
    expect(fake.client.getSession).toHaveBeenCalledOnce()
  })
})

describe('useAuth', () => {
  it('exige o provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => renderHook(() => useAuth())).toThrow('AuthProvider')
  })
})

describe('supabase', () => {
  it('usa o projeto configurado', () => {
    expect(supabase.auth).toBeDefined()
  })
})
