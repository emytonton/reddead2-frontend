/** Preferência "Lembrar de mim" (guardada no aparelho, não na conta). */
const REMEMBER_KEY = 'rdr2-remember'

export function remembers(): boolean {
  return localStorage.getItem(REMEMBER_KEY) !== '0'
}

export function setRemember(remember: boolean): void {
  if (remember) localStorage.removeItem(REMEMBER_KEY)
  else localStorage.setItem(REMEMBER_KEY, '0')
}

/**
 * Onde o Supabase guarda a sessão: no `localStorage` quando a pessoa pede para ser lembrada,
 * senão no `sessionStorage`, que some ao fechar o navegador.
 */
export const sessionStorageAdapter = {
  getItem(key: string): string | null {
    return sessionStorage.getItem(key) ?? localStorage.getItem(key)
  },
  setItem(key: string, value: string): void {
    const [keep, drop] = remembers()
      ? [localStorage, sessionStorage]
      : [sessionStorage, localStorage]
    keep.setItem(key, value)
    drop.removeItem(key)
  },
  removeItem(key: string): void {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  },
}
