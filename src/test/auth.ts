import type { AuthChangeEvent, Session } from '@supabase/supabase-js'

import type { AuthClient } from '@/auth/context'

export function fakeSession(userId = 'user-1', token = 'token-1'): Session {
  return {
    access_token: token,
    refresh_token: 'refresh',
    expires_in: 3600,
    token_type: 'bearer',
    user: { id: userId, email: `${userId}@example.com` },
  } as Session
}

type Listener = (event: AuthChangeEvent, session: Session | null) => void

/** Cliente de Auth falso: guarda a sessão em memória e avisa os ouvintes quando ela muda. */
export function fakeAuthClient(initial: Session | null = null) {
  let session = initial
  const listeners = new Set<Listener>()
  const emit = (event: AuthChangeEvent, next: Session | null) => {
    session = next
    listeners.forEach((listener) => {
      listener(event, next)
    })
  }
  const ok = { data: {}, error: null }

  const client = {
    getSession: vi.fn(() => Promise.resolve({ data: { session }, error: null })),
    onAuthStateChange: vi.fn((listener: Listener) => {
      listeners.add(listener)
      return {
        data: {
          subscription: {
            unsubscribe: () => {
              listeners.delete(listener)
            },
          },
        },
      }
    }),
    signInWithOAuth: vi.fn(() => Promise.resolve(ok)),
    signInWithPassword: vi.fn(() => {
      emit('SIGNED_IN', fakeSession())
      return Promise.resolve(ok)
    }),
    signUp: vi.fn(() => Promise.resolve({ data: { session: null, user: null }, error: null })),
    signOut: vi.fn(() => {
      emit('SIGNED_OUT', null)
      return Promise.resolve({ error: null })
    }),
    resetPasswordForEmail: vi.fn(() => Promise.resolve(ok)),
    updateUser: vi.fn(() => Promise.resolve({ data: { user: null }, error: null })),
  }
  return { client, asAuthClient: client as unknown as AuthClient, emit }
}

export function authError(code: string) {
  return { data: { session: null, user: null }, error: { code, message: code } }
}
