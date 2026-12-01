import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  redirect,
  type RouterHistory,
} from '@tanstack/react-router'
import { z } from 'zod'

import type { AuthState } from '@/auth/context'
import { type Category, CATEGORIES } from '@/i18n/messages'
import { useI18n } from '@/i18n/useI18n'
import { CategoryPage } from '@/pages/CategoryPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { filtersSchema } from '@/pages/filters'
import { ItemPage } from '@/pages/ItemPage'
import { LegalPage } from '@/pages/LegalPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ResetPasswordPage } from '@/pages/ResetPasswordPage'
import { SettingsPage } from '@/pages/SettingsPage'

import { AppLayout, RootLayout, RouteError } from './layout'

export interface RouterContext {
  auth: AuthState
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: () => <NotFoundPage />,
  errorComponent: RouteError,
})

/** Só caminhos internos ("/algo"), para o login não virar redirecionamento aberto. */
const loginSearch = z.object({
  redirect: z
    .string()
    .regex(/^\/(?![/\\])/)
    .optional()
    .catch(undefined),
})

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  validateSearch: loginSearch,
  beforeLoad: ({ context, search }) => {
    if (context.auth.session) throw redirect({ href: search.redirect ?? '/' })
  },
  component: LoginPage,
})

/** Destino do e-mail de redefinição de senha (o Supabase abre a sessão de recuperação). */
const resetPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reset-password',
  component: ResetPasswordPage,
})

const termsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/terms',
  component: () => <LegalPage document="terms" />,
})

const privacyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/privacy',
  component: () => <LegalPage document="privacy" />,
})

/** O app é aberto para visitantes; só o que é da conta pede login. */
const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'app',
  component: AppLayout,
})

const dashboardRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/',
  component: DashboardPage,
})

function isCategory(value: string): value is Category {
  return (CATEGORIES as string[]).includes(value)
}

const categoryRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/c/$category',
  validateSearch: filtersSchema,
  component: function CategoryRoute() {
    const { t } = useI18n()
    const { category } = categoryRoute.useParams()
    const filters = categoryRoute.useSearch()
    const navigate = categoryRoute.useNavigate()
    if (!isCategory(category)) return <NotFoundPage message={t.category.notFound} />
    return (
      <CategoryPage
        key={category}
        category={category}
        filters={filters}
        onFiltersChange={(next) => void navigate({ search: next, replace: true })}
      />
    )
  },
})

const itemRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/item/$itemId',
  component: function ItemRoute() {
    const { t } = useI18n()
    const { itemId } = itemRoute.useParams()
    const id = Number(itemId)
    if (!Number.isSafeInteger(id) || id < 1) return <NotFoundPage message={t.item.notFound} />
    return <ItemPage key={id} itemId={id} />
  },
})

const settingsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/settings',
  beforeLoad: ({ context, location }) => {
    if (!context.auth.session) {
      throw redirect({ to: '/login', search: { redirect: location.href } })
    }
  },
  component: SettingsPage,
})

const routeTree = rootRoute.addChildren([
  loginRoute,
  resetPasswordRoute,
  termsRoute,
  privacyRoute,
  appRoute.addChildren([dashboardRoute, categoryRoute, itemRoute, settingsRoute]),
])

export function createAppRouter(auth: AuthState, history?: RouterHistory) {
  return createRouter({
    routeTree,
    context: { auth },
    scrollRestoration: true,
    defaultViewTransition: true,
    ...(history ? { history } : {}),
  })
}

export type AppRouter = ReturnType<typeof createAppRouter>

declare module '@tanstack/react-router' {
  interface Register {
    router: AppRouter
  }
}
