import { existsSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Cartella del frontend: app.html è il gioco, gli altri .html sono le pagine pubbliche (faq.html si apre con /faq)
const ROOT = import.meta.dirname
const htmlPages = readdirSync(ROOT).filter((file) => file.endsWith('.html')).map((file) => resolve(ROOT, file))

/**
 * In sviluppo fa come nginx nei container: se per un indirizzo non c'è una pagina HTML, si apre il gioco.
 * @returns {object} il plugin di Vite
 */
const pageRouting = () => ({
  name: 'page-routing',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const [path, query] = req.url.split('?')
      const isPage = req.headers.accept?.includes('text/html') && !path.includes('.')
      if (isPage && !path.startsWith('/api/') && !path.startsWith('/images/')) {
        const file = `${path === '/' ? '/index' : path.replace(/\/$/, '')}.html`
        req.url = (existsSync(ROOT + file) ? file : '/app.html') + (query ? `?${query}` : '')
      }
      next()
    })
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Il backend a cui passare le chiamate in sviluppo: BACKEND_URL dal terminale o dal file .env.local
  // (es. http://localhost:8000 con i container), altrimenti quello avviato con bootRun
  const backend = loadEnv(mode, process.cwd(), 'BACKEND_URL').BACKEND_URL || 'http://localhost:8080'

  return {
    plugins: [react(), pageRouting()],
    // Le pagine HTML nuove si aggiungono da sole: basta metterle in questa cartella e riavviare Vite
    build: { rollupOptions: { input: htmlPages } },
    server: {
      proxy: {
        '/api': backend,
        '/images': backend,
      },
    },
  }
})
