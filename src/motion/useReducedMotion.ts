import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void): () => void {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}

export function useReducedMotion(): boolean {
  // No pré-render (servidor) não há preferência: assume movimento, como a maioria dos visitantes.
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
}
