import { createClient } from '@supabase/supabase-js'

import { env } from '@/config/env'

/** Só o Auth do Supabase é usado; os dados do app passam pela nossa API. */
export const supabase = createClient(env.supabaseUrl, env.supabaseKey, {
  auth: {
    flowType: 'pkce',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
