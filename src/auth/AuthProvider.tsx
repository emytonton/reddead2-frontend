import type { AuthError, Session } from '@supabase/supabase-js'
import { type ReactNode, useEffect, useMemo, useState } from 'react'

import { type AuthClient, AuthContext, AuthFailure, type AuthState } from './context'

function check(error: AuthError | null): void {
  if (error) throw new AuthFailure(error.code)
}

interface Props {
  client: AuthClient
  /** Mostrado enquanto a sessão salva é carregada. */
  fallback: ReactNode
  children: ReactNode
}

export function AuthProvider({ client, fallback, children }: Props) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    void client.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setLoading(false)
    })
    const { data } = client.onAuthStateChange((_event, next) => {
      setSession(next)
      setLoading(false)
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [client])

  const value = useMemo<AuthState>(() => {
    // Volta para /login, que leva a pessoa para dentro do app assim que a sessão existir.
    const returnTo = `${window.location.origin}/login`
    return {
      session,
      getToken: async () => (await client.getSession()).data.session?.access_token ?? null,
      signInWithGoogle: async () => {
        const { error } = await client.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: returnTo },
        })
        check(error)
      },
      signInWithPassword: async (email, password) => {
        const { error } = await client.signInWithPassword({ email, password })
        check(error)
      },
      signUp: async (email, password) => {
        const { data, error } = await client.signUp({
          email,
          password,
          options: { emailRedirectTo: returnTo },
        })
        check(error)
        return data.session === null
      },
      signOut: async () => {
        const { error } = await client.signOut()
        check(error)
      },
      requestPasswordReset: async (email) => {
        const { error } = await client.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        })
        check(error)
      },
      updatePassword: async (password) => {
        const { error } = await client.updateUser({ password })
        check(error)
      },
    }
  }, [client, session])

  if (loading) return fallback
  return <AuthContext value={value}>{children}</AuthContext>
}
