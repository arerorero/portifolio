import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// Em dev o Vite serve o site em localhost:5173 e repassa a API e as imagens para o Node.
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    // Permite abrir o site de dev por um túnel do Cloudflare (ex.: abc-123.trycloudflare.com).
    allowedHosts: ['.trycloudflare.com'],
    proxy: {
      '/api': 'http://localhost:3000',
      '/uploads': 'http://localhost:3000',
    },
  },
})
