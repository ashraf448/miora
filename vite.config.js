
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// Preload the above-the-fold Almarai files so they download alongside the CSS instead of after it.
const preloadFonts = () => ({
  name: 'preload-fonts',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      if (!ctx.bundle) return html
      const tags = Object.keys(ctx.bundle)
        .filter((f) => /almarai-(arabic-(400|700|800)|latin-(400|700))-normal-.*\.woff2$/.test(f))
        .map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/${f}">`)
      return html.replace('</head>', `${tags.join('')}</head>`)
    },
  },
})

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss(), preloadFonts()],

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