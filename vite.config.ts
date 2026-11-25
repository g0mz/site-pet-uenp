import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// Fontes que a primeira tela usa: título (Bricolage) e texto (Atkinson 400 e 700), só latim.
const FONTES_CRITICAS = [
  /bricolage-grotesque-latin-standard-normal-.*\.woff2$/,
  /atkinson-hyperlegible-latin-400-normal-.*\.woff2$/,
  /atkinson-hyperlegible-latin-700-normal-.*\.woff2$/,
]

// Pré-carrega as fontes críticas. Sem isso o navegador só descobre as fontes depois de baixar
// o CSS, e o título troca de fonte tarde (cadeia longa no 4G).
function preloadFontes(base: string): Plugin {
  return {
    name: 'preload-fontes-criticas',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const arquivos = Object.keys(ctx.bundle ?? {}).filter((f) => FONTES_CRITICAS.some((r) => r.test(f)))
        return arquivos.map((f) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `${base}${f}`, crossorigin: '' },
          injectTo: 'head-prepend' as const,
        }))
      },
    },
  }
}

// A URL pública do site fica só em .env (VITE_SITE_URL).
// Dela saem o `base` do Vite e as URLs absolutas das tags OG no index.html.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const base = new URL(env.VITE_SITE_URL).pathname

  return {
    base,
    plugins: [react(), tailwindcss(), preloadFontes(base)],
    resolve: {
      alias: { '@': path.resolve(import.meta.dirname, 'src') },
    },
  }
})
