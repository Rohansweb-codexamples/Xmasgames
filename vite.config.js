import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative asset paths so the built site works from any subfolder,
  // including GitHub Pages project sites (<user>.github.io/<repo>/).
  base: './',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: true,
    watch: { usePolling: true, interval: 300 },
  },
})
