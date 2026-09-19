import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      tailwindcss()
    ],
    server: {
      port: 3000,
      host: true,
      // Only used in `npm run dev`. In production the frontend talks to the
      // backend origin directly via VITE_API_URL (see src/services/api.js).
      // Sample leaf images are served from public/samples, so they need no proxy.
      proxy: {
        '/api': {
          target: env.VITE_DEV_API_PROXY || 'http://127.0.0.1:8000',
          changeOrigin: true
        }
      }
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      // The lazily-loaded Spline runtime is legitimately ~2 MB and is only
      // fetched on the landing page, so the default 500 kB warning is noise.
      chunkSizeWarningLimit: 2500
    }
  }
})
