import { Link, useNavigate } from '@tanstack/react-router'
import { type SubmitEvent, useState } from 'react'

import { AuthFailure } from '@/auth/context'
import { useAuth } from '@/auth/useAuth'
import { CornerStamp, Frontier, TornPaper } from '@/components/Frontier'
import { useI18n } from '@/i18n/useI18n'

import { PasswordField } from './LoginPage'

/** Destino do link de "esqueci minha senha": a pessoa chega com sessão e escolhe a senha nova. */
export function ResetPasswordPage() {
  const { t } = useI18n()
  const auth = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setBusy(true)
    auth
      .updatePassword(password)
      .then(() => navigate({ to: '/' }))
      .catch((caught: unknown) => {
        const code = caught instanceof AuthFailure ? caught.code : 'generic'
        const errors: Record<string, string | undefined> = t.login.errors
        setError(errors[code] ?? t.login.errors.generic)
        setBusy(false)
      })
  }

  return (
    <Frontier>
      <main className="mx-auto w-full max-w-md px-6 py-12">
        <TornPaper className="fade-up">
          <CornerStamp>{t.login.stamp}</CornerStamp>
          <h1 className="title-poster pr-28 text-[2.1rem] leading-[1.05] text-ink">
            {t.reset.heading}
          </h1>
          {auth.session ? (
            <>
              <p className="mt-3 font-type text-[0.8rem] text-ink/80">{t.reset.intro}</p>
              <form className="mt-7 flex flex-col gap-5" onSubmit={onSubmit}>
                <PasswordField
                  label={t.reset.password}
                  autoComplete="new-password"
                  value={password}
                  onChange={setPassword}
                />
                <button type="submit" className="ticket-btn" disabled={busy}>
                  {t.reset.save}
                </button>
              </form>
              {error && (
                <p role="alert" className="mt-3 text-center font-type text-sm text-blood">
                  {error}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="mt-5 font-type text-sm text-ink">{t.reset.invalid}</p>
              <Link to="/login" className="ticket-btn mt-7">
                {t.reset.toLogin}
              </Link>
            </>
          )}
        </TornPaper>
      </main>
    </Frontier>
  )
}
