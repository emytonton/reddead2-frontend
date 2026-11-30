import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse, type JsonBodyType } from 'msw'
import type { ReactNode } from 'react'

import { createApiClient } from '@/api/client'
import { ApiContext } from '@/api/context'

import { server } from './server'

export const API = 'http://api.test'

export function testQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

/** Providers de API + React Query para testar hooks isolados. */
export function apiWrapper(queryClient = testQueryClient()) {
  const api = createApiClient(API, () => Promise.resolve('token-1'))
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ApiContext value={api}>{children}</ApiContext>
      </QueryClientProvider>
    )
  }
  return { queryClient, wrapper: Wrapper }
}

type Method = 'get' | 'put' | 'post' | 'delete'

/** Registra uma rota da API falsa e guarda as chamadas recebidas. */
export function mockApi(method: Method, path: string, body: JsonBodyType = null, status = 200) {
  const calls: { url: URL; body: unknown }[] = []
  server.use(
    http[method](`${API}${path}`, async ({ request }) => {
      const text = await request.text()
      calls.push({ url: new URL(request.url), body: text ? JSON.parse(text) : null })
      if (status === 204) return new HttpResponse(null, { status })
      return HttpResponse.json(body, { status })
    }),
  )
  return calls
}
