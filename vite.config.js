import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// O middleware das funções /api é adicionado na Fase 6 (Stripe).
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
