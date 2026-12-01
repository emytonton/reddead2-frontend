import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useAuth } from '@/auth/useAuth'
import { type Category, UNTRACKED } from '@/i18n/messages'

import { unwrap } from './client'
import { useApi } from './context'
import { applyStep, replaceProgress } from './progress'
import type { Item, ItemProgress, ProgressSummary, Settings, Step } from './types'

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

/** Visitante sem login: o progresso é "nada marcado ainda" (chaves separadas das da conta). */
const GUEST = 'guest'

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

export function useCategoryItems(category: Category, enabled = true) {
  const api = useApi()
  return useQuery({
    queryKey: keys.items(category),
    queryFn: async () => {
      const page = await unwrap(
        api.GET('/catalog/items', { params: { query: { category, limit: CATEGORY_PAGE } } }),
      )
      return page.items
    },
    enabled,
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
  const loggedIn = useAuth().session !== null
  return useQuery({
    queryKey: loggedIn ? keys.summary : [GUEST, 'summary'],
    queryFn: loggedIn
      ? () => unwrap(api.GET('/progress/summary'))
      : async (): Promise<ProgressSummary> => {
          const categories = await unwrap(api.GET('/catalog/categories'))
          const tracked = categories.filter((entry) => !UNTRACKED.includes(entry.category))
          return {
            total: tracked.reduce((sum, entry) => sum + entry.total, 0),
            completed: 0,
            percent: 0,
            categories: tracked.map((entry) => ({
              category: entry.category,
              total: entry.total,
              completed: 0,
              percent: 0,
              steps_total: entry.total,
              steps_completed: 0,
            })),
          }
        },
  })
}

/** Primeiros itens que ainda faltam numa categoria (vitrine do diário). */
export function useMissing(category: Category, limit: number) {
  const api = useApi()
  const loggedIn = useAuth().session !== null
  return useQuery({
    queryKey: [loggedIn ? 'progress' : GUEST, 'missing', category, limit],
    queryFn: async () => {
      const page = await unwrap(
        loggedIn
          ? api.GET('/progress/missing', { params: { query: { category, limit } } })
          : api.GET('/catalog/items', { params: { query: { category, limit } } }),
      )
      return page.items
    },
  })
}

export function useCategoryProgress(category: Category | undefined) {
  const api = useApi()
  const loggedIn = useAuth().session !== null
  const fetchProgress = (value: Category) =>
    loggedIn
      ? unwrap(api.GET('/progress/items', { params: { query: { category: value } } }))
      : Promise.resolve<ItemProgress[]>([])
  return useQuery({
    queryKey: loggedIn ? keys.progress(category ?? 'mission') : [GUEST, 'items', category],
    // Sem categoria (item ainda carregando), não busca.
    queryFn: category ? () => fetchProgress(category) : skipToken,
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
