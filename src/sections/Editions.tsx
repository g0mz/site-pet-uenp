import NumberFlow from '@number-flow/react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { LiquidGlass } from '@/components/glass/LiquidGlass'
import { Section } from '@/components/Section'
import { Button } from '@/components/ui/button'
import { editions, local, municipios } from '@/content/editions'
import { galeria, tamanhoNaGrade } from '@/content/fotos'

// A galeria completa (Vaul + Radix) só é baixada quando alguém vai abrir: o download começa
// quando o mouse passa sobre o botão ou ele ganha foco, e ela abre no clique.
const carregaGaleria = () => import('./GaleriaCompleta')
const GaleriaCompleta = lazy(carregaGaleria)
import { gsap, MOVIMENTO, ScrollTrigger, useGSAP } from '@/motion/gsap'

// Conta de 0 até o total quando o número aparece na tela. Ao rolar de volta para antes
// dele, volta a 0 (o efeito desfaz) e conta de novo na próxima descida.
function Contagem({ valor }: { valor: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [atual, setAtual] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      onEnter: () => setAtual(valor),
      onLeaveBack: () => setAtual(0),
      // Se a página já abriu com o número passado (link direto, recarga no meio), mostra o total.
      onRefresh: (s) => setAtual(s.progress > 0 ? valor : 0),
    })
    return () => st.kill()
  }, [valor])

  return (
    <span ref={ref}>
      <NumberFlow value={atual} locales="pt-BR" />
    </span>
  )
}

// Fotos da colagem: paisagem ocupa duas colunas. Só as quatro primeiras aparecem no celular.
const colagem = [galeria[0], galeria[2], galeria[4], galeria[3], galeria[5], galeria[6]]
const giros = ['-rotate-2', 'rotate-3', '-rotate-3', 'rotate-2', 'rotate-1', '-rotate-2']

export function Editions() {
  const ref = useRef<HTMLElement>(null)
  const botaoGaleria = useRef<HTMLButtonElement>(null)
  const [galeriaPedida, setGaleriaPedida] = useState(false)
  const [galeriaAberta, setGaleriaAberta] = useState(false)

  // Efeito da seção: as fotos chegam espalhadas e tortas e se colam no lugar conforme a página rola.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOVIMENTO, () => {
        gsap.from('[data-colagem] > li', {
          x: () => gsap.utils.random(-320, 320),
          y: () => gsap.utils.random(180, 420),
          rotation: () => gsap.utils.random(-40, 40),
          opacity: 0,
          ease: 'power2.out',
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-colagem]', start: 'top 90%', end: 'top 35%', scrub: true },
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <Section ref={ref} id="edicoes" titulo="Duas edições, mais de 1.400 visitantes">
      <dl className="grid gap-6 sm:grid-cols-2 sm:gap-10">
        {editions.map((ed, i) => (
          <div
            key={ed.numero}
            className={`rounded-2xl border-2 border-tinta p-6 shadow-[0_6px_0_var(--tinta)] ${i ? 'rotate-1 bg-ceu-claro' : '-rotate-1 bg-pena'}`}
          >
            <dt className="text-lg">
              <span className="font-bold">{ed.numero}</span>, {ed.datas}
            </dt>
            <dd className="mt-2">
              <span className="font-display text-6xl font-extrabold md:text-7xl">
                <Contagem valor={ed.participantes} />
              </span>
              <span className="mt-1 block text-lg">participantes</span>
            </dd>
          </div>
        ))}
      </dl>

      <ul data-colagem className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {colagem.map((f, i) => (
          <li key={f.src} className={`${f.paisagem ? 'col-span-2' : ''} ${i > 3 ? 'hidden md:block' : ''}`}>
            <img
              src={f.src}
              srcSet={f.srcSet}
              sizes={tamanhoNaGrade(f)}
              alt={f.alt}
              loading="lazy"
              className={`figurinha w-full object-cover ${giros[i]} ${f.paisagem ? 'aspect-[4/3] md:aspect-[16/10]' : 'aspect-[3/4] md:aspect-auto md:h-full'}`}
            />
          </li>
        ))}
      </ul>

      <div className="mt-14 grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
        <p className="max-w-prose text-lg">
          As duas edições aconteceram no {local}. Vieram escolas estaduais e municipais de{' '}
          {municipios.slice(0, -1).join(', ')} e {municipios.at(-1)}, a APAE e moradores da região.
        </p>
        <Button
          ref={botaoGaleria}
          size="lg"
          aria-haspopup="dialog"
          aria-expanded={galeriaAberta}
          onPointerEnter={carregaGaleria}
          onFocus={carregaGaleria}
          onClick={() => {
            setGaleriaPedida(true)
            setGaleriaAberta(true)
          }}
          className="relative isolate h-12 justify-self-start rounded-full bg-transparent px-6 text-base text-papel transition-transform hover:scale-[1.04] hover:bg-transparent active:scale-95"
        >
          <LiquidGlass tom="rgb(20 33 61 / 0.88)" bisel={12} refracao={14} />
          Ver todas as fotos
        </Button>
        {galeriaPedida && (
          <Suspense fallback={null}>
            <GaleriaCompleta aberta={galeriaAberta} onAbertaChange={setGaleriaAberta} gatilho={botaoGaleria} />
          </Suspense>
        )}
      </div>
    </Section>
  )
}
