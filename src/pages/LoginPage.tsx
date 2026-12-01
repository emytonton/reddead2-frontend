import { type SubmitEvent, useState } from 'react'

import { AuthFailure } from '@/auth/context'
import { remembers, setRemember } from '@/auth/storage'
import { useAuth } from '@/auth/useAuth'
import { CornerStamp, TornPaper } from '@/components/Frontier'
import { Photo } from '@/components/Photo'
import { useI18n } from '@/i18n/useI18n'
import { scenePicture, useWiki } from '@/media/wiki'

type Mode = 'signIn' | 'signUp' | 'reset'

export function LoginPage() {
  const { t } = useI18n()
  const auth = useAuth()
  const wiki = useWiki()
  const [mode, setMode] = useState<Mode>('signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRememberChoice] = useState(remembers)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const run = async (action: () => Promise<void>) => {
    setError(null)
    setInfo(null)
    setBusy(true)
    // A escolha vale para a sessão que vai ser criada agora.
    setRemember(remember)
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

  const switchTo = (next: Mode) => {
    setMode(next)
    setError(null)
    setInfo(null)
  }

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    void run(async () => {
      if (mode === 'reset') {
        await auth.requestPasswordReset(email)
        setInfo(t.login.resetSent)
      } else if (mode === 'signIn') {
        await auth.signInWithPassword(email, password)
      } else if (await auth.signUp(email, password)) {
        setInfo(t.login.checkEmail)
      }
    })
  }

  const heading = {
    signIn: t.login.heading,
    signUp: t.login.signUpHeading,
    reset: t.login.resetHeading,
  }[mode]
  const submitLabel = { signIn: t.login.signIn, signUp: t.login.signUp, reset: t.login.sendReset }[
    mode
  ]

  return (
    <main className="grid min-h-svh flex-1 lg:grid-cols-[1.25fr_1fr]">
      <section className="grain relative min-h-[38svh] overflow-hidden bg-night">
        <Photo
          picture={scenePicture(wiki.data, 'login')}
          alt=""
          eager
          className="developed absolute inset-0"
          imgClassName="kenburns"
        />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,var(--color-night),transparent_55%)] lg:bg-[linear-gradient(90deg,transparent_60%,rgb(23_17_12/0.5))]" />
        <p className="title-poster fade-up absolute bottom-8 left-6 max-w-lg text-[clamp(2.4rem,6vw,5rem)] text-parchment lg:bottom-14 lg:left-12">
          {t.app.title}
        </p>
      </section>

      <section className="grain flex items-center bg-[radial-gradient(ellipse_at_50%_35%,var(--color-leather),var(--color-night)_75%)] px-5 py-14 sm:px-12">
        <TornPaper className="fade-up mx-auto w-full max-w-md [--delay:200ms]">
          <CornerStamp>{t.login.stamp}</CornerStamp>
          <header className="pr-28">
            <h1 className="title-poster text-[2.1rem] leading-[1.05] text-ink">{heading}</h1>
          </header>
          <p className="mt-3 font-type text-[0.8rem] text-ink/80">
            {mode === 'reset' ? t.login.resetIntro : t.login.sheet}
          </p>

          <form className="mt-7 flex flex-col gap-5" onSubmit={onSubmit}>
            <label className="flex flex-col gap-1.5 font-display text-sm tracking-[0.12em] text-ink uppercase">
              {t.login.email}
              <input
                type="email"
                required
                autoComplete="email"
                placeholder={t.login.emailPlaceholder}
                className="ticket-field tracking-normal normal-case"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                }}
              />
            </label>

            {mode !== 'reset' && (
              <PasswordField
                label={t.login.password}
                autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
                value={password}
                onChange={setPassword}
              />
            )}

            {mode !== 'reset' && (
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <label className="flex cursor-pointer items-center gap-2.5 text-ink">
                  <input
                    type="checkbox"
                    className="check"
                    checked={remember}
                    onChange={(event) => {
                      setRememberChoice(event.target.checked)
                    }}
                  />
                  {t.login.remember}
                </label>
                {mode === 'signIn' && (
                  <button
                    type="button"
                    className="link-ink font-display text-blood italic"
                    onClick={() => {
                      switchTo('reset')
                    }}
                  >
                    {t.login.forgot}
                  </button>
                )}
              </div>
            )}

            <button type="submit" className="ticket-btn mt-1" disabled={busy}>
              {submitLabel}
            </button>
          </form>

          {error && (
            <p role="alert" className="mt-3 text-center font-type text-sm text-blood">
              {error}
            </p>
          )}
          {info && (
            <p role="status" className="mt-3 text-center font-type text-sm text-ink">
              {info}
            </p>
          )}

          {mode === 'reset' ? (
            <button
              type="button"
              className="link-ink mt-8 block w-full text-center font-display text-blood"
              onClick={() => {
                switchTo('signIn')
              }}
            >
              {t.login.backToSignIn}
            </button>
          ) : (
            <>
              <p className="my-6 flex items-center gap-3 font-display text-faded italic before:h-px before:flex-1 before:bg-ink/30 after:h-px after:flex-1 after:bg-ink/30">
                <span aria-hidden="true" className="text-blood">
                  ✦
                </span>
                {t.login.or}
                <span aria-hidden="true" className="text-blood">
                  ✦
                </span>
              </p>
              <button
                type="button"
                className="btn btn-ghost w-full border-ink/60 font-display text-base tracking-[0.12em] text-ink uppercase"
                disabled={busy}
                onClick={() => void run(auth.signInWithGoogle)}
              >
                <GoogleMark />
                {t.login.google}
              </button>
              <p className="mt-6 text-center text-sm text-ink">
                {mode === 'signIn' ? t.login.newHere : t.login.haveAccount}{' '}
                <button
                  type="button"
                  className="link-ink font-display tracking-[0.08em] text-blood uppercase"
                  onClick={() => {
                    switchTo(mode === 'signIn' ? 'signUp' : 'signIn')
                  }}
                >
                  {mode === 'signIn' ? t.login.toSignUp : t.login.toSignIn}
                </button>
              </p>
            </>
          )}
        </TornPaper>
      </section>
    </main>
  )
}

interface PasswordFieldProps {
  label: string
  autoComplete: string
  value: string
  onChange: (value: string) => void
}

/** Senha com o botão de mostrar/esconder (o olho). */
export function PasswordField({ label, autoComplete, value, onChange }: PasswordFieldProps) {
  const { t } = useI18n()
  const [visible, setVisible] = useState(false)
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor="password"
        className="font-display text-sm tracking-[0.12em] text-ink uppercase"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id="password"
          type={visible ? 'text' : 'password'}
          required
          minLength={8}
          autoComplete={autoComplete}
          placeholder="••••••••"
          className="ticket-field pr-12"
          value={value}
          onChange={(event) => {
            onChange(event.target.value)
          }}
        />
        <button
          type="button"
          aria-label={visible ? t.login.hidePassword : t.login.showPassword}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-ink/70 hover:text-ink"
          onClick={() => {
            setVisible(!visible)
          }}
        >
          <Eye open={!visible} />
        </button>
      </div>
    </div>
  )
}

function Eye({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {!open && <path d="M3 3l18 18" />}
    </svg>
  )
}

/** Marca do Google (as cores oficiais do "G", exigidas no botão de login). */
function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5 shrink-0">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  )
}
