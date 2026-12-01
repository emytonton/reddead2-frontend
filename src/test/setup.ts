import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'

import { server } from './server'

// A primeira tela de um arquivo de teste pode passar de 1 s numa máquina carregada (CI).
configure({ asyncUtilTimeout: 3000 })

// O wiki.json real é grande; os testes usam uma versão pequena e previsível.
vi.mock('@/data/wiki.json', async () => ({ default: (await import('./wiki')).testWiki }))

/** O jsdom não tem IntersectionObserver: aqui tudo "entra na tela" assim que é observado. */
class ImmediateIntersectionObserver {
  constructor(private readonly callback: IntersectionObserverCallback) {}
  observe(target: Element) {
    this.callback(
      [{ isIntersecting: true, target } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    )
  }
  disconnect() {
    return undefined
  }
}
vi.stubGlobal('IntersectionObserver', ImmediateIntersectionObserver)
window.scrollTo = () => undefined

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
