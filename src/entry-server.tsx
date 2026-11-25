import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.tsx'

// Usado só no build (scripts/prerender.mjs): gera o HTML da página para o index.html, assim o
// conteúdo aparece antes do JavaScript carregar e os robôs de busca e de prévia enxergam o texto.
export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
