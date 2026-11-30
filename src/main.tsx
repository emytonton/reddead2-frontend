import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from '@/app/App'
import { supabase } from '@/auth/supabase'
import { env } from '@/config/env'
import './index.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root não encontrado.')

createRoot(root).render(
  <StrictMode>
    <App authClient={supabase.auth} apiUrl={env.apiUrl} />
  </StrictMode>,
)
