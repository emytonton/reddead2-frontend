import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query'
import { RouterProvider, type RouterHistory } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

import { createApiClient } from '@/api/client'
import { ApiContext } from '@/api/context'
import { USER_KEYS, useSettings } from '@/api/queries'
import { AuthProvider } from '@/auth/AuthProvider'
import type { AuthClient } from '@/auth/context'
import { useAuth } from '@/auth/useAuth'
import { Loading } from '@/components/Status'
import { LanguageContext } from '@/i18n/context'

import { type AppRouter, createAppRouter } from './router'

interface AppProps {
  authClient: AuthClient
  apiUrl: string
  /** Só nos testes (histórico em memória). */
  history?: RouterHistory | undefined
  queryClient?: QueryClient | undefined
}

export function App({ authClient, apiUrl, history, queryClient }: AppProps) {
  const [client] = useState(
    () =>
      queryClient ??
      new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } }),
  )
  return (
    <QueryClientProvider client={client}>
      <AuthProvider client={authClient} fallback={<Loading />}>
        <AuthenticatedApp apiUrl={apiUrl} history={history} />
      </AuthProvider>
    </QueryClientProvider>
  )
}

function AuthenticatedApp({
  apiUrl,
  history,
}: {
  apiUrl: string
  history: RouterHistory | undefined
}) {
  const auth = useAuth()
  const queryClient = useQueryClient()
  const [api] = useState(() => createApiClient(apiUrl, auth.getToken))
  const [router] = useState(() => createAppRouter(auth, history))

  // Trocou de usuário (login/logout): apaga os dados do anterior e reavalia as rotas protegidas.
  const userId = auth.session?.user.id
  const lastUser = useRef(userId)
  useEffect(() => {
    if (lastUser.current === userId) return
    lastUser.current = userId
    USER_KEYS.forEach((queryKey) => {
      queryClient.removeQueries({ queryKey })
    })
    void router.invalidate()
  }, [userId, queryClient, router])

  return (
    <ApiContext value={api}>
      <LocalizedRouter router={router} />
    </ApiContext>
  )
}

function LocalizedRouter({ router }: { router: AppRouter }) {
  const auth = useAuth()
  const loggedIn = auth.session !== null
  const settings = useSettings(loggedIn)
  const language = loggedIn ? (settings.data?.language ?? 'pt') : 'pt'
  return (
    <LanguageContext value={language}>
      <RouterProvider router={router} context={{ auth }} />
    </LanguageContext>
  )
}
