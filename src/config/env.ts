import { z } from 'zod'

const schema = z.object({
  VITE_API_URL: z.url({ protocol: /^https?$/ }),
  VITE_SUPABASE_URL: z.url({ protocol: /^https?$/ }),
  VITE_SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(1)
    // Tudo que é VITE_* vai para o bundle público: uma chave secreta aqui vazaria.
    .refine((key) => !key.startsWith('sb_secret_'), 'Use a chave publishable, nunca a secreta.'),
})

export interface Env {
  apiUrl: string
  supabaseUrl: string
  supabaseKey: string
}

export function parseEnv(raw: Record<string, unknown>): Env {
  const result = schema.safeParse(raw)
  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join('.')).join(', ')
    throw new Error(`Variáveis de ambiente inválidas: ${fields}. Veja o .env.example.`)
  }
  return {
    apiUrl: result.data.VITE_API_URL.replace(/\/+$/, ''),
    supabaseUrl: result.data.VITE_SUPABASE_URL,
    supabaseKey: result.data.VITE_SUPABASE_PUBLISHABLE_KEY,
  }
}

export const env = parseEnv(import.meta.env)
