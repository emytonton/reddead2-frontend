import { act, renderHook, waitFor } from '@testing-library/react'

import { apiWrapper, mockApi } from '@/test/api'
import { compendium, settings, wolf } from '@/test/fixtures'

import { useApi } from './context'
import {
  keys,
  useCategoryItems,
  useCategoryProgress,
  useDeleteData,
  useExportData,
  useSaveSettings,
  useStepMutation,
} from './queries'
import type { ItemProgress, Step } from './types'

const study = wolf.steps[0] as Step
const counted = compendium.steps[0] as Step

describe('useApi', () => {
  it('exige o provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => renderHook(() => useApi())).toThrow('ApiContext')
  })
})

describe('catálogo', () => {
  it('busca a categoria inteira de uma vez', async () => {
    const calls = mockApi('get', '/catalog/items', {
      items: [wolf],
      total: 1,
      limit: 500,
      offset: 0,
    })
    const { wrapper } = apiWrapper()
    const { result } = renderHook(() => useCategoryItems('animal'), { wrapper })
    await waitFor(() => {
      expect(result.current.data).toEqual([wolf])
    })
    expect(calls[0]?.url.search).toBe('?category=animal&limit=500')
  })

  it('progresso só busca com categoria', () => {
    const { wrapper } = apiWrapper()
    const { result } = renderHook(() => useCategoryProgress(undefined), { wrapper })
    expect(result.current.fetchStatus).toBe('idle')
  })

  it('visitante não tem progresso salvo', async () => {
    const { wrapper } = apiWrapper(undefined, false)
    const { result } = renderHook(() => useCategoryProgress('animal'), { wrapper })
    await waitFor(() => {
      expect(result.current.data).toEqual([])
    })
  })
})

describe('useStepMutation', () => {
  function setup(initial: ItemProgress[] = []) {
    const { queryClient, wrapper } = apiWrapper()
    queryClient.setQueryData(keys.progress('animal'), initial)
    const hook = renderHook(() => useStepMutation(wolf), { wrapper })
    const cached = () => queryClient.getQueryData<ItemProgress[]>(keys.progress('animal'))
    return { ...hook, cached, queryClient }
  }

  it('mostra a marcação na hora e confirma com a API', async () => {
    const put = mockApi('put', '/progress/steps/11', {})
    mockApi('get', '/progress/summary', {})
    const { result, cached, queryClient } = setup()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')

    act(() => {
      result.current.mutate({ step: study, count: 1 })
    })
    await waitFor(() => {
      expect(cached()?.[0]?.steps[0]?.count).toBe(1)
    })
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })
    expect(put[0]?.body).toEqual({})
    expect(invalidate).toHaveBeenCalledWith({ queryKey: keys.progress('animal') })
  })

  it('desmarca com DELETE', async () => {
    const del = mockApi('delete', '/progress/steps/11', null, 204)
    mockApi('get', '/progress/items', [])
    mockApi('get', '/progress/summary', {})
    const { result } = setup()
    await act(() => result.current.mutateAsync({ step: study, count: 0 }))
    expect(del).toHaveLength(1)
  })

  it('desfaz se a API recusar', async () => {
    mockApi('put', '/progress/steps/11', { detail: 'não' }, 422)
    mockApi('get', '/progress/summary', {})
    const { result, cached } = setup()
    act(() => {
      result.current.mutate({ step: study, count: 1 })
    })
    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })
    expect(cached()).toEqual([])
  })

  it('manda a quantidade em etapas contadas e não rebusca com outra marcação pendente', async () => {
    const put = mockApi('put', '/progress/steps/51', {})
    mockApi('get', '/progress/summary', {})
    const { queryClient, wrapper } = apiWrapper()
    const { result } = renderHook(() => useStepMutation(compendium), { wrapper })
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    vi.spyOn(queryClient, 'isMutating').mockReturnValue(2)
    await act(() => result.current.mutateAsync({ step: counted, count: 20 }))
    expect(put[0]?.body).toEqual({ count: 20 })
    expect(invalidate).toHaveBeenCalledTimes(1)
    expect(invalidate).toHaveBeenCalledWith({ queryKey: keys.summary })
  })
})

describe('conta', () => {
  it('salva configurações no cache', async () => {
    mockApi('put', '/me/settings', { ...settings, language: 'en' })
    const { queryClient, wrapper } = apiWrapper()
    const { result } = renderHook(() => useSaveSettings(), { wrapper })
    await act(() => result.current.mutateAsync({ ...settings, language: 'en' }))
    expect(queryClient.getQueryData(keys.settings)).toEqual({ ...settings, language: 'en' })
  })

  it('exporta os dados', async () => {
    mockApi('get', '/me/export', { progress: [] })
    const { wrapper } = apiWrapper()
    const { result } = renderHook(() => useExportData(), { wrapper })
    await expect(act(() => result.current.mutateAsync())).resolves.toEqual({ progress: [] })
  })

  it('excluir apaga os dados do usuário do cache', async () => {
    mockApi('delete', '/me', null, 204)
    const { queryClient, wrapper } = apiWrapper()
    queryClient.setQueryData(keys.summary, {})
    queryClient.setQueryData(keys.settings, settings)
    queryClient.setQueryData(keys.categories, [])
    const { result } = renderHook(() => useDeleteData(), { wrapper })
    await act(() => result.current.mutateAsync())
    expect(queryClient.getQueryData(keys.summary)).toBeUndefined()
    expect(queryClient.getQueryData(keys.settings)).toBeUndefined()
    expect(queryClient.getQueryData(keys.categories)).toEqual([])
  })
})
