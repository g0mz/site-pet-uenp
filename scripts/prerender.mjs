// Pré-renderização: coloca o HTML da página dentro do <div id="root"> do dist/index.html e
// embute o CSS no próprio HTML (sem o pedido extra que bloqueia a primeira pintura).
// Roda no fim do `pnpm build`, depois do build do cliente e do build SSR (dist-ssr/).
import { readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const arquivoHtml = `${raiz}dist/index.html`
const { render } = await import(pathToFileURL(`${raiz}dist-ssr/entry-server.js`).href)

let html = await readFile(arquivoHtml, 'utf8')
const marcador = '<div id="root"></div>'
if (!html.includes(marcador)) throw new Error(`prerender: não achei ${marcador} em dist/index.html`)
html = html.replace(marcador, `<div id="root">${render()}</div>`)

// O CSS inteiro tem ~10 kB comprimido: vale mais embutir que esperar outra ida ao servidor.
// As URLs dentro dele (fontes) já são absolutas, com o base do site.
const link = html.match(/<link rel="stylesheet" crossorigin href="([^"]+\.css)">/)
if (!link) throw new Error('prerender: não achei o <link> do CSS em dist/index.html')
const base = new URL(link[1], 'http://x').pathname.replace(/assets\/[^/]+$/, '')
const css = await readFile(`${raiz}dist/${link[1].slice(base.length)}`, 'utf8')
html = html.replace(link[0], () => `<style>${css}</style>`)

await writeFile(arquivoHtml, html)
await rm(`${raiz}dist-ssr`, { recursive: true, force: true })
console.log(`prerender: HTML da página e ${Math.round(css.length / 1024)} kB de CSS embutidos em dist/index.html`)
