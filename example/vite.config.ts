import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './', // relative asset paths so the demo works on GitHub Pages project sites
  server: { port: 5173 },
})
