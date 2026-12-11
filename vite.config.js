
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss()],

    server: {
      host: 'localhost',

      proxy: {
        "/api": {
          target: "http://13.63.133.150",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },

        "/ai-api": {
          target: "https://therapisto-ai.vercel.app",
          changeOrigin: true,

          headers: {
            Authorization: `Bearer ${(env.API_TOKEN || "").trim()}`,
          },

          rewrite: (path) => path.replace(/^\/ai-api/, ""),
          proxyTimeout: 600000,
          timeout: 600000,
        },
      },
    },
  }
})