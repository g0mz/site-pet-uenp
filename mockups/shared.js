// Mockups descartáveis da hero. Fontes, Lenis e GSAP vêm das dependências do projeto.
import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const lenis = new Lenis({ autoRaf: false })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((t) => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)

export { gsap, ScrollTrigger }

const base = import.meta.env.BASE_URL
export const personagens = [
  { id: 'emilia', nome: 'Emília' },
  { id: 'narizinho', nome: 'Narizinho' },
  { id: 'pedrinho', nome: 'Pedrinho' },
  { id: 'visconde', nome: 'Visconde' },
  { id: 'cuca', nome: 'Cuca' },
  { id: 'dona-benta', nome: 'Dona Benta' },
  { id: 'tia-nastacia', nome: 'Tia Nastácia' },
].map((p) => ({ ...p, src: `${base}material/personagens/${p.id}.png` }))

export const logo = `${base}mockups/img/logo-recortada.png`

// Ícones simples dos Sítios Científicos (traço tinta, preenchimento chapado).
const T = 'stroke="#14213d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'
export const icones = {
  lupa: `<svg viewBox="0 0 48 48"><circle cx="20" cy="20" r="12" fill="#e3f3fc" ${T}/><path d="M29 29l12 12" ${T} stroke-width="6"/></svg>`,
  folha: `<svg viewBox="0 0 48 48"><path d="M8 40C8 18 22 8 42 8c0 22-12 32-34 32z" fill="#2fae5b" ${T}/><path d="M8 40L30 18" ${T}/></svg>`,
  osso: `<svg viewBox="0 0 48 48"><path d="M14 10a5 5 0 1 0-4 8l20 20a5 5 0 1 0 8 4 5 5 0 1 0-4-8L14 14a5 5 0 0 0 0-4z" fill="#fff6dc" ${T}/></svg>`,
  cranio: `<svg viewBox="0 0 48 48"><path d="M24 6C13 6 7 14 7 22c0 6 3 9 6 11v7h22v-7c3-2 6-5 6-11 0-8-6-16-17-16z" fill="#fff6dc" ${T}/><circle cx="17" cy="23" r="4" fill="#14213d"/><circle cx="31" cy="23" r="4" fill="#14213d"/><path d="M20 40v-5M28 40v-5M24 40v-5" ${T}/></svg>`,
  dna: `<svg viewBox="0 0 48 48"><path d="M14 4c0 14 20 14 20 20s-20 6-20 20" fill="none" ${T} stroke="#8b7cf6" stroke-width="4"/><path d="M34 4c0 14-20 14-20 20s20 6 20 20" fill="none" ${T} stroke="#e8423f" stroke-width="4"/><path d="M18 12h12M18 36h12M20 24h8" ${T}/></svg>`,
  planeta: `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="12" fill="#ffcf33" ${T}/><ellipse cx="24" cy="26" rx="21" ry="6" fill="none" ${T} transform="rotate(-15 24 26)"/></svg>`,
}

export const sitios = [
  { nome: 'Biodiversidade', icone: 'lupa' },
  { nome: 'Adaptação e Seleção Natural', icone: 'dna' },
  { nome: 'Paleontologia', icone: 'osso' },
  { nome: 'Educação Ambiental', icone: 'folha' },
  { nome: 'Evolução Humana', icone: 'cranio' },
]

export function img(p, cls = '') {
  return `<img src="${p.src}" alt="${p.nome}" class="figurinha ${cls}" draggable="false">`
}
