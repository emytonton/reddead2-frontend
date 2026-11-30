import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'

import { server } from './server'

beforeAll(() => {
  // Qualquer chamada sem rota registrada falha o teste, em vez de ir para a rede.
  server.listen({ onUnhandledFrame: 'error' })
})
afterEach(() => {
  cleanup()
  server.resetHandlers()
  localStorage.clear()
})
afterAll(() => {
  server.close()
})
