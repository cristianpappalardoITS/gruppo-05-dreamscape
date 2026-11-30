import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Il backend a cui passare le chiamate in sviluppo: BACKEND_URL dal terminale o dal file .env.local
  // (es. http://localhost:8000 con i container), altrimenti quello avviato con bootRun
  const backend = loadEnv(mode, process.cwd(), 'BACKEND_URL').BACKEND_URL || 'http://localhost:8080'

  return {
    plugins: [react()],
    server: {
      // Porta diversa da sviluppo/frontend (5173), per tenerli accesi insieme
      port: 5174,
      strictPort: true,
      proxy: {
        '/api': backend,
        '/images': backend,
      },
    },
  }
})
