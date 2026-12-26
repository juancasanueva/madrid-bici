import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 2500, rollupOptions: { input: ['index.html', 'credits.html', 'limit.html'] } },
  server: { port: 5199, strictPort: true },
})
