import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = path.resolve(__dirname, 'public')

// Sirve public/<path>/index.html para rutas con trailing slash (decks, guía de Java)
// durante `vite dev`. En producción esto lo hace staticwebapp.config.json.
function servePublicIndexHtml() {
  return {
    name: 'serve-public-index-html',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        try {
          const url = req.url?.split('?')[0] ?? ''
          if (!url.endsWith('/') || url === '/') return next()
          const candidate = path.join(PUBLIC_DIR, url, 'index.html')
          if (!candidate.startsWith(PUBLIC_DIR)) return next()
          if (fs.existsSync(candidate)) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            fs.createReadStream(candidate).pipe(res)
            return
          }
        } catch {
          /* ignore, fall through */
        }
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [servePublicIndexHtml(), react()],
  base: '/',
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
})
