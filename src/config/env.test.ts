import { env, parseEnv } from './env'

const valid = {
  VITE_API_URL: 'https://api.example.com/',
  VITE_SUPABASE_URL: 'https://abc.supabase.co',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_abc',
}

describe('parseEnv', () => {
  it('lê as variáveis e tira a barra final da API', () => {
    expect(parseEnv(valid)).toEqual({
      apiUrl: 'https://api.example.com',
      supabaseUrl: 'https://abc.supabase.co',
      supabaseKey: 'sb_publishable_abc',
    })
  })

  it('recusa chave secreta', () => {
    expect(() => parseEnv({ ...valid, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_x' })).toThrow(
      'VITE_SUPABASE_PUBLISHABLE_KEY',
    )
  })

  it('recusa URL ausente ou sem http(s)', () => {
    expect(() => parseEnv({ ...valid, VITE_API_URL: 'javascript:alert(1)' })).toThrow(
      'VITE_API_URL',
    )
    expect(() => parseEnv({})).toThrow(/VITE_API_URL, VITE_SUPABASE_URL/)
  })

  it('usa o ambiente de teste', () => {
    expect(env.apiUrl).toBe('http://api.test')
  })
})
