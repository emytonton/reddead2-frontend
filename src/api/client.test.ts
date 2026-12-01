import { http, HttpResponse } from 'msw'

import { server } from '@/test/server'

import { ApiError, createApiClient, unwrap } from './client'

const API = 'http://api.test'

describe('createApiClient', () => {
  it('manda o token quando há sessão', async () => {
    let auth: string | null = 'nenhum'
    server.use(
      http.get(`${API}/me/settings`, ({ request }) => {
        auth = request.headers.get('Authorization')
        return HttpResponse.json({ current_chapter: null, language: 'pt' })
      }),
    )
    const api = createApiClient(API, () => Promise.resolve('abc'))
    const data = await unwrap(api.GET('/me/settings'))
    expect(data.language).toBe('pt')
    expect(auth).toBe('Bearer abc')
  })

  it('não manda header sem sessão', async () => {
    let auth: string | null = 'nenhum'
    server.use(
      http.get(`${API}/catalog/categories`, ({ request }) => {
        auth = request.headers.get('Authorization')
        return HttpResponse.json([])
      }),
    )
    const api = createApiClient(API, () => Promise.resolve(null))
    await unwrap(api.GET('/catalog/categories'))
    expect(auth).toBeNull()
  })
})

describe('unwrap', () => {
  const api = createApiClient(API, () => Promise.resolve(null))

  it('usa o detalhe da API na mensagem', async () => {
    server.use(
      http.get(`${API}/catalog/items/:id`, () =>
        HttpResponse.json({ detail: 'Item não encontrado.' }, { status: 404 }),
      ),
    )
    const error = await unwrap(
      api.GET('/catalog/items/{item_id}', { params: { path: { item_id: 1 } } }),
    ).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 404, message: 'Item não encontrado.' })
  })

  it('usa mensagem genérica quando o detalhe não é texto', async () => {
    server.use(
      http.get(`${API}/catalog/items/:id`, () =>
        HttpResponse.json({ detail: [{ msg: 'x' }] }, { status: 422 }),
      ),
      http.get(`${API}/catalog/categories`, () => new HttpResponse('falhou', { status: 500 })),
    )
    await expect(
      unwrap(api.GET('/catalog/items/{item_id}', { params: { path: { item_id: 1 } } })),
    ).rejects.toThrow('Erro 422 ao falar com a API.')
    await expect(unwrap(api.GET('/catalog/categories'))).rejects.toThrow('Erro 500')
  })

  it('devolve undefined em 204', async () => {
    server.use(http.delete(`${API}/me`, () => new HttpResponse(null, { status: 204 })))
    await expect(unwrap(api.DELETE('/me'))).resolves.toBeUndefined()
  })
})
