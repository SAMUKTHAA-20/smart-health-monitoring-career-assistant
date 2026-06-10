import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,jsx}']
      },
      manifest: {
        name: 'Smart Health Assistant',
        short_name: 'HealthAI',
        description: 'Offline capable health monitoring dashboard',
        theme_color: '#ffffff',
        icons: []
      }
    })
  ],
})
