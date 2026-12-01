import { useQueryClient } from '@tanstack/react-query'
import { type ErrorComponentProps, Link, Outlet, useRouterState } from '@tanstack/react-router'
import { useCallback, useEffect, useState } from 'react'

import { useAuth } from '@/auth/useAuth'
import { ErrorMessage } from '@/components/Status'
import { type Category, FAMILIES, FAMILY_KEYS } from '@/i18n/messages'
import { useI18n } from '@/i18n/useI18n'
import { scenePicture, useWiki } from '@/media/wiki'

export function RootLayout() {
  const { t } = useI18n()
  return (
    <div className="flex min-h-dvh flex-col">
      <Outlet />
      <footer className="grain mt-auto border-t border-parchment/10 bg-night">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-10 text-sm text-dust sm:grid-cols-[1fr_auto]">
          <div className="space-y-1">
            <p className="title-poster text-2xl text-parchment">{t.app.title}</p>
            <p>{t.app.fanNotice}</p>
          </div>
          <div className="space-y-1 sm:text-right">
            <p>
              {t.app.dataCredit}{' '}
              <a
                href="https://reddead.fandom.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="link-ink text-parchment"
              >
                {t.app.dataSource}
              </a>
            </p>
            <p>{t.app.imageCredit}</p>
            <p className="flex gap-4 sm:justify-end">
              <Link to="/terms" className="link-ink text-parchment">
                {t.legal.terms}
              </Link>
              <Link to="/privacy" className="link-ink text-parchment">
                {t.legal.privacy}
              </Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

/** Cabeçalho fixo: transparente sobre a foto do topo, sólido depois de rolar. */
function SiteHeader({ onOpenIndex, overPhoto }: { onOpenIndex: () => void; overPhoto: boolean }) {
  const { t } = useI18n()
  const auth = useAuth()
  const [solid, setSolid] = useState(false)
  const here = useRouterState({ select: (state) => state.location.href })
  useEffect(() => {
    const update = () => {
      setSolid(window.scrollY > 40)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
    }
  }, [])

  const link = 'link-ink py-1 data-[status=active]:text-brass'
  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
        solid || !overPhoto
          ? 'bg-night/92 shadow-[0_1px_0_rgb(233_220_192/0.08)] backdrop-blur'
          : ''
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-4">
        <Link to="/" className="title-poster text-xl text-parchment">
          {t.app.title}
        </Link>
        <nav
          aria-label={t.nav.main}
          className="eyebrow ml-auto flex items-center gap-5 text-parchment/90"
        >
          <Link to="/" activeOptions={{ exact: true }} className={`${link} max-sm:hidden`}>
            {t.nav.journal}
          </Link>
          <Link
            to="/c/$category"
            params={{ category: 'character' }}
            className={`${link} max-sm:hidden`}
          >
            {t.nav.characters}
          </Link>
          {auth.session ? (
            <>
              <Link to="/settings" className={`${link} max-sm:hidden`}>
                {t.nav.settings}
              </Link>
              <button
                type="button"
                className={`${link} max-sm:hidden`}
                onClick={() => void auth.signOut()}
              >
                {t.nav.signOut}
              </button>
            </>
          ) : (
            <Link to="/login" search={{ redirect: here }} className={`${link} max-sm:hidden`}>
              {t.nav.signIn}
            </Link>
          )}
          <button
            type="button"
            aria-haspopup="dialog"
            className="flex items-center gap-2 border border-parchment/40 px-3 py-1.5 hover:border-parchment"
            onClick={onOpenIndex}
          >
            <span aria-hidden="true" className="grid gap-[3px]">
              <span className="block h-px w-4 bg-current" />
              <span className="block h-px w-4 bg-current" />
              <span className="block h-px w-3 bg-current" />
            </span>
            {t.nav.index}
          </button>
        </nav>
      </div>
    </header>
  )
}

/** Índice em tela cheia: categorias por família, com a paisagem de cada uma no hover. */
function IndexOverlay({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const auth = useAuth()
  const wiki = useWiki()
  const [preview, setPreview] = useState<Category>('mission')
  const scene = scenePicture(wiki.data, preview)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.nav.index}
      className="grain fixed inset-0 z-50 overflow-y-auto bg-night fade-up [--delay:0ms]"
    >
      {scene && (
        <img
          key={scene.src}
          src={scene.src}
          alt=""
          className="photo fade-up fixed inset-y-0 right-0 hidden h-full w-[42%] object-cover opacity-60 lg:block"
        />
      )}
      <div className="relative z-10 mx-auto max-w-6xl px-6 py-6">
        <div className="flex items-center justify-between">
          <p className="title-poster text-xl">{t.nav.index}</p>
          <button type="button" className="eyebrow link-ink" onClick={onClose}>
            {t.nav.close}
          </button>
        </div>
        <div className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:w-[58%]">
          {FAMILY_KEYS.map((family, index) => (
            <section
              key={family}
              className="fade-up"
              style={{ ['--delay' as string]: `${String(index * 70)}ms` }}
            >
              <h2 className="eyebrow text-brass">{t.families[family]}</h2>
              <ul className="mt-3 space-y-1">
                {FAMILIES[family].map((category) => (
                  <li key={category}>
                    <Link
                      to="/c/$category"
                      params={{ category }}
                      className="title-display link-ink text-2xl text-parchment/85 hover:text-parchment"
                      onMouseEnter={() => {
                        setPreview(category)
                      }}
                      onFocus={() => {
                        setPreview(category)
                      }}
                      onClick={onClose}
                    >
                      {t.categories[category]}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="eyebrow mt-12 flex flex-wrap gap-6 border-t border-parchment/10 pt-6 text-parchment/80 sm:hidden">
          <Link to="/" onClick={onClose}>
            {t.nav.journal}
          </Link>
          {auth.session ? (
            <>
              <Link to="/settings" onClick={onClose}>
                {t.nav.settings}
              </Link>
              <button type="button" onClick={() => void auth.signOut()}>
                {t.nav.signOut}
              </button>
            </>
          ) : (
            <Link to="/login" onClick={onClose}>
              {t.nav.signIn}
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

export function AppLayout() {
  // O índice fica aberto só na página em que foi aberto: trocar de página fecha.
  const path = useRouterState({ select: (state) => state.location.pathname })
  const [openOn, setOpenOn] = useState<string | null>(null)
  const closeIndex = useCallback(() => {
    setOpenOn(null)
  }, [])

  return (
    <>
      <SiteHeader
        // Páginas que não abrem com foto escura (ex.: configurações) já começam com o cabeçalho sólido.
        overPhoto={path !== '/settings'}
        onOpenIndex={() => {
          setOpenOn(path)
        }}
      />
      {openOn === path && <IndexOverlay onClose={closeIndex} />}
      <main className="flex-1">
        <Outlet />
      </main>
    </>
  )
}

/** Erro inesperado numa tela: limpa o cache (pode ter dado ruim) e tenta de novo. */
export function RouteError({ error, reset }: ErrorComponentProps) {
  const queryClient = useQueryClient()
  return (
    <div className="mx-auto max-w-3xl px-6 pt-28">
      <ErrorMessage
        error={error}
        onRetry={() => {
          void queryClient.resetQueries()
          reset()
        }}
      />
    </div>
  )
}
