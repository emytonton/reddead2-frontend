import type { Session, SupabaseClient } from '@supabase/supabase-js'
import { createContext } from 'react'

/** Parte do cliente do Supabase Auth que o app usa (facilita os testes). */
export type AuthClient = Pick<
  SupabaseClient['auth'],
  | 'getSession'
  | 'onAuthStateChange'
  | 'signInWithOAuth'
  | 'signInWithPassword'
  | 'signUp'
  | 'signOut'
  | 'resetPasswordForEmail'
  | 'updateUser'
>

/** Erro de login com o código do Supabase (ex.: `invalid_credentials`), traduzido na tela. */
export class AuthFailure extends Error {
  readonly code: string

  constructor(code: string | undefined) {
    super(code ?? 'unknown')
    this.name = 'AuthFailure'
    this.code = code ?? 'unknown'
  }
}

export interface AuthState {
  session: Session | null
  getToken: () => Promise<string | null>
  signInWithGoogle: () => Promise<void>
  signInWithPassword: (email: string, password: string) => Promise<void>
  /** Retorna `true` se a conta precisa de confirmação por e-mail antes do login. */
  signUp: (email: string, password: string) => Promise<boolean>
  signOut: () => Promise<void>
  /** Envia o e-mail com o link para criar uma senha nova. */
  requestPasswordReset: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)
