import { setupServer } from 'msw/node'

/** API falsa dos testes. Cada teste registra as rotas que usa com `server.use(...)`. */
export const server = setupServer()
