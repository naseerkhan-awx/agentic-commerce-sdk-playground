import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendUrl = env.VITE_BACKEND_URL?.trim() || 'http://localhost:3000'

  return {
    plugins: [react()],
    build: {
      // Build straight into the folder the backend serves as static assets.
      outDir: fileURLToPath(new URL('../backend/public', import.meta.url)),
      emptyOutDir: true,
    },
    server: {
      port: 5173,
      proxy: {
        '/api': backendUrl,
        '/chat': backendUrl,
      },
    },
  }
})
