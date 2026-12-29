import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  define: {
    'import.meta.env.NUXT_PUBLIC_AUTO_FILL_ENABLED': JSON.stringify(
      loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'NUXT_PUBLIC_AUTO_FILL_ENABLED')
        .NUXT_PUBLIC_AUTO_FILL_ENABLED === 'true' ? 'true' : 'false'
    ),
  },
  plugins: [
    vue(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}))
