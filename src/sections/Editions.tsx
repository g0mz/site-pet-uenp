import NumberFlow from '@number-flow/react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { CarrosselFotos } from '@/components/CarrosselFotos'
import { LiquidGlass } from '@/components/glass/LiquidGlass'
import { Section } from '@/components/Section'
import { Button } from '@/components/ui/button'
import { editions, local, municipios } from '@/content/editions'
import { gsap, MOVIMENTO, ScrollTrigger, useGSAP } from '@/motion/gsap'

// A galeria completa (Vaul + Radix) só é baixada quando alguém vai abrir: o download começa
// quando o mouse passa sobre o botão ou ele ganha foco, e ela abre no clique.
const carregaGaleria = () => import('./GaleriaCompleta')
const GaleriaCompleta = lazy(carregaGaleria)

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

export function Editions() {
  const ref = useRef<HTMLElement>(null)
  const botaoGaleria = useRef<HTMLButtonElement>(null)
  const [galeriaPedida, setGaleriaPedida] = useState(false)
  const [galeriaAberta, setGaleriaAberta] = useState(false)

  // Efeito da seção: a linha tracejada da linha do tempo se desenha de cima para baixo conforme a
  // página rola. É clip-path com scrub, então desfaz ao subir e o tracejado não se deforma.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOVIMENTO, () => {
        gsap.fromTo(
          '[data-linha]',
          { clipPath: 'inset(0% 0% 100% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: { trigger: '[data-linha-pai]', start: 'top 75%', end: 'bottom 60%', scrub: true },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <Section ref={ref} id="edicoes" titulo="Duas edições, mais de 1.400 visitantes">
      <div data-linha-pai className="relative">
        <span
          aria-hidden="true"
          data-linha
          className="absolute inset-y-0 left-[7.5px] w-0 border-l-[3px] border-dashed border-tinta md:left-[16.5px]"
        />
        {/* minmax(0,1fr): sem isso a coluna cresce até a largura de todas as fotos do carrossel. */}
        <ol className="grid grid-cols-[minmax(0,1fr)] gap-20 md:gap-24">
          {editions.map((ed, i) => (
            <li key={ed.numero} className="relative pl-7 md:pl-20">
              <span
                aria-hidden="true"
                className="absolute left-0 top-[18px] size-4 rounded-full border-[3px] border-tinta bg-pena md:top-[22.5px] md:size-8"
              />
              <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-6">
                <div>
                  <h3 className="text-5xl leading-none md:text-7xl">{ed.numero}</h3>
                  <time dateTime={ed.inicio} className="mt-3 block text-lg">
                    {ed.datas}
                  </time>
                </div>
                <p
                  className={`flex flex-wrap items-baseline gap-x-3 rounded-2xl border-2 border-tinta px-6 py-3 shadow-[0_6px_0_var(--tinta)] ${i % 2 ? 'rotate-1 bg-ceu-claro' : '-rotate-1 bg-pena'}`}
                >
                  <span className="font-display text-6xl leading-none font-extrabold md:text-7xl">
                    <Contagem valor={ed.participantes} />
                  </span>
                  <span className="text-lg">participantes</span>
                </p>
              </div>
              <div className="mt-8">
                <CarrosselFotos fotos={ed.fotos} edicao={ed.numero} />
              </div>
            </li>
          ))}
        </ol>
      </div>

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
