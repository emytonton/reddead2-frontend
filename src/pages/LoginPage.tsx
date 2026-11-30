import { type SubmitEvent, useState } from 'react'

import { AuthFailure } from '@/auth/context'
import { useAuth } from '@/auth/useAuth'
import { useI18n } from '@/i18n/useI18n'

type Mode = 'signIn' | 'signUp'

export function LoginPage() {
  const { t } = useI18n()
  const auth = useAuth()
  const [mode, setMode] = useState<Mode>('signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const run = async (action: () => Promise<void>) => {
    setError(null)
    setInfo(null)
    setBusy(true)
    try {
      await action()
    } catch (caught) {
      const code = caught instanceof AuthFailure ? caught.code : 'generic'
      const errors: Record<string, string | undefined> = t.login.errors
      setError(errors[code] ?? t.login.errors.generic)
    } finally {
      setBusy(false)
    }
  }

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    void run(async () => {
      if (mode === 'signIn') {
        await auth.signInWithPassword(email, password)
      } else if (await auth.signUp(email, password)) {
        setInfo(t.login.checkEmail)
      }
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-6 py-10">
      <header>
        <p className="font-display text-xl text-dust">{t.app.title}</p>
        <h1 className="font-display text-4xl">
          {mode === 'signIn' ? t.login.heading : t.login.signUp}
        </h1>
        <p className="mt-2 text-sm text-dust">{t.login.subtitle}</p>
      </header>

      <button
        type="button"
        className="btn"
        disabled={busy}
        onClick={() => void run(auth.signInWithGoogle)}
      >
        {t.login.google}
      </button>

      <p className="text-center text-sm text-dust">{t.login.or}</p>

      <form className="flex flex-col gap-3" onSubmit={onSubmit}>
        <label className="flex flex-col gap-1 text-sm">
          {t.login.email}
          <input
            type="email"
            required
            autoComplete="email"
            className="field"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
            }}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.login.password}
          <input
            type="password"
            required
            minLength={8}
            autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
            className="field"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
            }}
          />
        </label>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {mode === 'signIn' ? t.login.signIn : t.login.signUp}
        </button>
      </form>

      {error && (
        <p role="alert" className="text-sm text-blood">
          {error}
        </p>
      )}
      {info && (
        <p role="status" className="text-sm">
          {info}
        </p>
      )}

      <button
        type="button"
        className="text-sm text-dust underline"
        onClick={() => {
          setMode(mode === 'signIn' ? 'signUp' : 'signIn')
          setError(null)
          setInfo(null)
        }}
      >
        {mode === 'signIn' ? t.login.toSignUp : t.login.toSignIn}
      </button>
    </main>
  )
}
