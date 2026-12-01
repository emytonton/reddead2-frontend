import { createMemoryHistory } from '@tanstack/react-router'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { App } from '@/app/App'
import type { Settings } from '@/api/types'

import { API, mockApi, testQueryClient } from './api'
import { fakeAuthClient, fakeSession } from './auth'
import { settings as defaultSettings } from './fixtures'

interface Options {
  /** `null` = sem login. */
  session?: ReturnType<typeof fakeSession> | null
  settings?: Settings
}

/** Renderiza o app inteiro numa rota, com API falsa e login falso. */
export function renderApp(path: string, options: Options = {}) {
  const auth = fakeAuthClient(options.session === undefined ? fakeSession() : options.session)
  mockApi('get', '/me/settings', options.settings ?? defaultSettings)
  const history = createMemoryHistory({ initialEntries: [path] })
  const queryClient = testQueryClient()
  const user = userEvent.setup()
  const view = render(
    <App authClient={auth.asAuthClient} apiUrl={API} history={history} queryClient={queryClient} />,
  )
  return { ...view, auth, history, queryClient, user }
}
