import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { Category } from '@/i18n/messages'

import { unwrap } from './client'
import { useApi } from './context'
import { applyStep, replaceProgress } from './progress'
import type { Item, ItemProgress, Settings, Step } from './types'

/** Maior categoria tem 180 itens; o limite da API é 500 por página. */
const CATEGORY_PAGE = 500

export const keys = {
  categories: ['catalog', 'categories'] as const,
  items: (category: Category) => ['catalog', 'items', category] as const,
  item: (id: number) => ['catalog', 'item', id] as const,
  summary: ['progress', 'summary'] as const,
  progress: (category: Category) => ['progress', 'items', category] as const,
  settings: ['me', 'settings'] as const,
}

/** Dados do usuário (somem no logout ou ao excluir a conta). */
export const USER_KEYS = [['progress'], ['me']] as const

// O catálogo só muda quando o dataset é atualizado: não precisa buscar de novo na mesma sessão.
const CATALOG = { staleTime: Infinity } as const

export function useCategories() {
  const api = useApi()
  return useQuery({
    queryKey: keys.categories,
    queryFn: () => unwrap(api.GET('/catalog/categories')),
    ...CATALOG,
  })
}

export function useCategoryItems(category: Category) {
  const api = useApi()
  return useQuery({
    queryKey: keys.items(category),
    queryFn: async () => {
      const page = await unwrap(
        api.GET('/catalog/items', { params: { query: { category, limit: CATEGORY_PAGE } } }),
      )
      return page.items
    },
    ...CATALOG,
  })
}

export function useItem(id: number) {
  const api = useApi()
  return useQuery({
    queryKey: keys.item(id),
    queryFn: () =>
      unwrap(api.GET('/catalog/items/{item_id}', { params: { path: { item_id: id } } })),
    ...CATALOG,
  })
}

export function useSummary() {
  const api = useApi()
  return useQuery({
    queryKey: keys.summary,
    queryFn: () => unwrap(api.GET('/progress/summary')),
  })
}

export function useCategoryProgress(category: Category | undefined) {
  const api = useApi()
  return useQuery({
    queryKey: keys.progress(category ?? 'mission'),
    // Sem categoria (item ainda carregando), não busca.
    queryFn: category
      ? () => unwrap(api.GET('/progress/items', { params: { query: { category } } }))
      : skipToken,
  })
}

export function useSettings(enabled = true) {
  const api = useApi()
  return useQuery({
    queryKey: keys.settings,
    queryFn: () => unwrap(api.GET('/me/settings')),
    enabled,
  })
}

export function useSaveSettings() {
  const api = useApi()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (settings: Settings) => unwrap(api.PUT('/me/settings', { body: settings })),
    onSuccess: (saved) => {
      queryClient.setQueryData(keys.settings, saved)
    },
  })
}

interface StepChange {
  step: Step
  /** 0 desmarca a etapa. */
  count: number
}

/** Marca/desmarca uma etapa já mostrando o resultado; desfaz se a API recusar. */
export function useStepMutation(item: Item) {
  const api = useApi()
  const queryClient = useQueryClient()
  const key = keys.progress(item.category)
  const mutationKey = ['progress', 'step', item.category]

  return useMutation({
    mutationKey,
    mutationFn: async ({ step, count }: StepChange) => {
      const params = { path: { step_id: step.id } }
      if (count === 0) {
        await unwrap(api.DELETE('/progress/steps/{step_id}', { params }))
      } else {
        const body = step.required_count > 1 ? { count } : {}
        await unwrap(api.PUT('/progress/steps/{step_id}', { params, body }))
      }
    },
    onMutate: async ({ step, count }) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<ItemProgress[]>(key)
      const list = previous ?? []
      const current = list.find((entry) => entry.item_id === item.id)
      queryClient.setQueryData(
        key,
        replaceProgress(list, item.id, applyStep(item, current, step.id, count)),
      )
      return { previous }
    },
    onError: (_error, _change, context) => {
      queryClient.setQueryData(key, context?.previous)
    },
    onSettled: async () => {
      // Com várias marcações seguidas, só a última busca o estado real (evita "piscar").
      if (queryClient.isMutating({ mutationKey }) === 1) {
        await queryClient.invalidateQueries({ queryKey: key })
      }
      await queryClient.invalidateQueries({ queryKey: keys.summary })
    },
  })
}

export function useExportData() {
  const api = useApi()
  return useMutation({ mutationFn: () => unwrap(api.GET('/me/export')) })
}

export function useDeleteData() {
  const api = useApi()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => unwrap(api.DELETE('/me')),
    onSuccess: () => {
      USER_KEYS.forEach((queryKey) => {
        queryClient.removeQueries({ queryKey })
      })
    },
  })
}
