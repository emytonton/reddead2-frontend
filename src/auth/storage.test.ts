import { remembers, sessionStorageAdapter, setRemember } from './storage'

afterEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe('sessão lembrada ou não', () => {
  it('por padrão lembra e guarda no localStorage', () => {
    expect(remembers()).toBe(true)
    sessionStorageAdapter.setItem('k', 'v')
    expect(localStorage.getItem('k')).toBe('v')
    expect(sessionStorage.getItem('k')).toBeNull()
    expect(sessionStorageAdapter.getItem('k')).toBe('v')
  })

  it('sem lembrar, guarda só no sessionStorage e limpa o antigo', () => {
    localStorage.setItem('k', 'antigo')
    setRemember(false)
    expect(remembers()).toBe(false)
    sessionStorageAdapter.setItem('k', 'v')
    expect(sessionStorage.getItem('k')).toBe('v')
    expect(localStorage.getItem('k')).toBeNull()
    expect(sessionStorageAdapter.getItem('k')).toBe('v')

    setRemember(true)
    expect(remembers()).toBe(true)
  })

  it('remove dos dois lugares', () => {
    localStorage.setItem('k', 'a')
    sessionStorage.setItem('k', 'b')
    sessionStorageAdapter.removeItem('k')
    expect(sessionStorageAdapter.getItem('k')).toBeNull()
  })
})
