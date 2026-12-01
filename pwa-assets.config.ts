import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// Gera os ícones do app instalável a partir do favicon: `npm run pwa:assets`.
export default defineConfig({
  preset: minimal2023Preset,
  images: ['public/favicon.svg'],
})
