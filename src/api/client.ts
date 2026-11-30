import createClient, { type Client } from 'openapi-fetch'

import type { paths } from './schema'

export type ApiClient = Client<paths>
export type TokenGetter = () => Promise<string | null>

/** Cliente tipado da API. O token do Supabase vai no header de toda chamada, se houver sessão. */
export function createApiClient(baseUrl: string, getToken: TokenGetter): ApiClient {
  // `fetch` resolvido a cada chamada (e não guardado na criação), para valer o que estiver em uso.
  const client = createClient<paths>({ baseUrl, fetch: (request) => globalThis.fetch(request) })
  client.use({
    async onRequest({ request }) {
      const token = await getToken()
      if (token) request.headers.set('Authorization', `Bearer ${token}`)
      return request
    },
  })
  return client
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function errorMessage(status: number, error: unknown): string {
  if (typeof error === 'object' && error !== null && 'detail' in error) {
    const { detail } = error
    if (typeof detail === 'string') return detail
  }
  return `Erro ${String(status)} ao falar com a API.`
}

interface FetchResult<T> {
  data?: T
  error?: unknown
  response: Response
}

/** Devolve os dados da resposta ou lança `ApiError`. Respostas 204 devolvem `undefined`. */
export async function unwrap<T>(request: Promise<FetchResult<T>>): Promise<T> {
  const { data, error, response } = await request
  if (!response.ok) throw new ApiError(response.status, errorMessage(response.status, error))
  return data as T
}
