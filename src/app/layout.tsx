import { useQueryClient } from '@tanstack/react-query'
import { type ErrorComponentProps, Link, Outlet } from '@tanstack/react-router'

import { useAuth } from '@/auth/useAuth'
import { ErrorMessage } from '@/components/Status'
import { useI18n } from '@/i18n/useI18n'

export function RootLayout() {
  const { t } = useI18n()
  return (
    <div className="flex min-h-dvh flex-col">
      <Outlet />
      <footer className="mx-auto w-full max-w-4xl px-4 py-6 text-xs text-dust/80">
        <p>{t.app.fanNotice}</p>
        <p>
          {t.app.dataCredit}{' '}
          <a
            href="https://reddead.fandom.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {t.app.dataSource}
          </a>
        </p>
      </footer>
    </div>
  )
}

export function AppLayout() {
  const { t } = useI18n()
  const auth = useAuth()
  const navClass = 'px-2 py-1 rounded hover:bg-saddle data-[status=active]:bg-saddle'
  return (
    <>
      <header className="border-b border-saddle">
        <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center gap-3 px-4 py-3">
          <Link to="/" className="font-display text-xl">
            {t.app.title}
          </Link>
          <nav aria-label={t.nav.main} className="ml-auto flex items-center gap-1 text-sm">
            <Link to="/" activeOptions={{ exact: true }} className={navClass}>
              {t.nav.dashboard}
            </Link>
            <Link to="/settings" className={navClass}>
              {t.nav.settings}
            </Link>
            <button type="button" className={navClass} onClick={() => void auth.signOut()}>
              {t.nav.signOut}
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </>
  )
}

/** Erro inesperado numa tela: limpa o cache (pode ter dado ruim) e tenta de novo. */
export function RouteError({ error, reset }: ErrorComponentProps) {
  const queryClient = useQueryClient()
  return (
    <ErrorMessage
      error={error}
      onRetry={() => {
        void queryClient.resetQueries()
        reset()
      }}
    />
  )
}
