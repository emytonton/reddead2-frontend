import { type Page, test as base } from '@playwright/test'

import { E2E_API, E2E_SUPABASE } from '../playwright.config'

const study = { id: 11, slug: 'study', name_en: 'Study', name_pt: 'Estudar', optional: false }
const skin = { id: 12, slug: 'skin', name_en: 'Skin', name_pt: 'Esfolar', optional: false }

export const wolf = {
  id: 1,
  category: 'animal',
  slug: 'gray-wolf',
  name_en: 'Gray Wolf',
  name_pt: 'Lobo Cinzento',
  description_en: null,
  description_pt: null,
  group: null,
  region: 'Grizzlies',
  chapter: null,
  order: null,
  parts: null,
  target: null,
  tags: [],
  source_url: 'https://reddead.fandom.com/wiki/Gray_Wolf',
  steps: [
    { ...study, required_count: 1 },
    { ...skin, required_count: 1 },
  ],
}

const summary = {
  total: 180,
  completed: 0,
  percent: 0,
  categories: [
    {
      category: 'animal',
      total: 180,
      completed: 0,
      percent: 0,
      steps_total: 347,
      steps_completed: 0,
    },
  ],
}

/** Sessão salva do supabase-js (chave `sb-<subdomínio>-auth-token`), válida por 1 hora. */
export async function signIn(page: Page) {
  const ref = new URL(E2E_SUPABASE).hostname.split('.')[0] ?? ''
  const session = {
    access_token: 'e2e-token',
    refresh_token: 'e2e-refresh',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: 'e2e-user', aud: 'authenticated', email: 'e2e@example.com' },
  }
  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, value)
    },
    [`sb-${ref}-auth-token`, JSON.stringify(session)] as const,
  )
}

/** API falsa: guarda as etapas marcadas como a real. */
async function fakeApi(page: Page) {
  const marked = new Set<number>()
  const json = (body: unknown, status = 200) => ({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  })

  await page.route(`${E2E_SUPABASE}/**`, (route) => route.fulfill(json({})))
  await page.route(`${E2E_API}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    if (method === 'OPTIONS') return route.fulfill({ status: 204 })
    if (url.pathname === '/me/settings')
      return route.fulfill(json({ current_chapter: null, language: 'pt' }))
    if (url.pathname === '/progress/summary') return route.fulfill(json(summary))
    if (url.pathname === '/progress/missing')
      return route.fulfill(json({ items: [wolf], total: 1, limit: 4, offset: 0 }))
    if (url.pathname === '/catalog/categories')
      return route.fulfill(json([{ category: 'animal', total: 1, groups: [] }]))
    if (url.pathname === '/catalog/items')
      return route.fulfill(json({ items: [wolf], total: 1, limit: 500, offset: 0 }))
    if (url.pathname === '/progress/items') {
      const steps = wolf.steps.map((step) => ({
        step_id: step.id,
        slug: step.slug,
        count: marked.has(step.id) ? 1 : 0,
        completed: marked.has(step.id),
      }))
      const any = steps.some((step) => step.count > 0)
      return route.fulfill(
        json(
          any ? [{ item_id: wolf.id, completed: marked.size === 2, steps, updated_at: null }] : [],
        ),
      )
    }
    const step = /^\/progress\/steps\/(\d+)$/.exec(url.pathname)
    if (step) {
      const id = Number(step[1])
      if (method === 'PUT') marked.add(id)
      else marked.delete(id)
      return route.fulfill(method === 'PUT' ? json({}) : { status: 204 })
    }
    return route.fulfill(json({ detail: 'Rota não simulada.' }, 404))
  })
  return { marked }
}

/** Toda página do teste já começa com a API falsa. */
export const test = base.extend<{ api: { marked: Set<number> } }>({
  api: [
    async ({ page }, provide) => {
      await provide(await fakeApi(page))
    },
    { auto: true },
  ],
})

export { expect } from '@playwright/test'
