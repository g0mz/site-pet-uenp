import { useRef } from 'react'
import { ods, type NumeroOds } from '@/content/ods'
import { outrosSitios, sitios } from '@/content/sitios'
import { cn } from '@/lib/utils'
import { gsap, MOVIMENTO, useGSAP } from '@/motion/gsap'

// Distância entre o topo da tela e o primeiro cartão grudado (abaixo do cabeçalho).
const TOPO_REM = 6
// Cada cartão gruda um pouco mais baixo que o anterior, para a pilha mostrar as bordas.
const DEGRAU_REM = 1.25
// Pilha só a partir de 1280 px de largura (xl) e 700 px de altura: aí o cartão tem a largura máxima
// e o mais alto (478 px) + o topo do último (198 px) cabem em 700 px. Abaixo disso é lista normal.
// A variante `[@media…]` do `li` repete esta condição (com reduced-motion): manter as duas iguais.
const GRUDAR = '(min-width: 1280px) and (min-height: 710px)'

const CLASSE_TEXTO_NA_COR = { papel: 'text-papel', tinta: 'text-tinta' } as const

// Roteiro: o que o visitante vê e faz na parada.
function Roteiro({ itens }: { itens: string[] }) {
  return (
    <div className="mt-4">
      <p className="font-display text-base font-bold tracking-wide uppercase">Roteiro</p>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {itens.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

// Selos dos ODS: quadradinho com o número na cor oficial e o nome ao lado.
function Selos({ numeros }: { numeros: NumeroOds[] }) {
  return (
    <div className="mt-3">
      <p className="font-display text-base font-bold tracking-wide uppercase">ODS</p>
      <ul aria-label="Objetivos de Desenvolvimento Sustentável ligados ao sítio" className="mt-1 flex flex-wrap gap-x-4 gap-y-2">
        {numeros.map((n) => (
          <li key={n} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              style={{ backgroundColor: ods[n].cor }}
              className={cn(
                'grid size-9 shrink-0 place-items-center rounded-md border-2 border-tinta font-display text-lg font-extrabold',
                CLASSE_TEXTO_NA_COR[ods[n].textoNaCor],
              )}
            >
              {n}
            </span>
            <span className="leading-tight">
              <span className="sr-only">ODS {n}: </span>
              {ods[n].nome}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function HowItWorks() {
  const ref = useRef<HTMLElement>(null)

  // Efeito da seção: os sítios são figurinhas que se empilham. Quando a próxima chega,
  // a anterior encolhe e entorta, como se ficasse colada embaixo. Só na condição GRUDAR.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(`${MOVIMENTO} and ${GRUDAR}`, () => {
        const itens = gsap.utils.toArray<HTMLElement>('[data-parada]')
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
        itens.slice(0, -1).forEach((item, i) => {
          const topo = (TOPO_REM + DEGRAU_REM * (i + 1)) * rem
          gsap.to(item.querySelector('[data-cartao]'), {
            scale: 0.9,
            rotation: i % 2 ? 4 : -4,
            transformOrigin: 'center top',
            ease: 'none',
            scrollTrigger: { trigger: itens[i + 1], start: 'top bottom', end: `top ${topo}px`, scrub: true },
          })
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <section ref={ref} id="percurso" aria-labelledby="percurso-titulo" className="scroll-mt-20 bg-grama px-5 py-20 md:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 id="percurso-titulo" className="max-w-3xl text-4xl leading-[1.02] md:text-6xl">
          O percurso pelos Sítios Científicos
        </h2>
        <p className="mt-6 max-w-2xl text-lg md:text-xl">
          A visita é uma caminhada. Cada parada é um sítio com um tema, material para tocar e
          gente do PET para conversar. Em cada uma, os selos mostram os Objetivos de Desenvolvimento
          Sustentável (ODS) da ONU que o sítio toca. Estes foram os sítios da 2ª edição.
        </p>

        <ol className="mt-14 space-y-10 pb-10">
          {sitios.map((s, i) => (
            <li
              key={s.nome}
              data-parada
              className="[@media(min-width:1280px)_and_(min-height:710px)_and_(prefers-reduced-motion:no-preference)]:sticky"
              style={{ top: `${TOPO_REM + DEGRAU_REM * i}rem` }}
            >
              <article
                data-cartao
                className="figurinha mx-auto grid max-w-5xl gap-5 p-4 md:grid-cols-[2fr_3fr] md:items-center md:gap-7 md:p-5"
              >
                <img
                  src={s.foto.src}
                  srcSet={s.foto.srcSet}
                  sizes="(min-width: 1024px) 390px, (min-width: 768px) 38vw, 88vw"
                  alt={s.foto.alt}
                  width={900}
                  height={1200}
                  loading="lazy"
                  className="aspect-[16/10] w-full rounded-xl object-cover md:aspect-[4/3]"
                />
                <div className="px-1 pb-2">
                  <span className="inline-block rotate-[-3deg] rounded-full bg-pena px-4 py-1 font-display text-lg font-bold">
                    Parada {i + 1}
                  </span>
                  <h3 className="mt-3 text-3xl leading-tight md:text-4xl">{s.nome}</h3>
                  <p className="mt-3 text-lg">{s.texto}</p>
                  <Roteiro itens={s.roteiro} />
                  <Selos numeros={s.ods} />
                </div>
              </article>
            </li>
          ))}
        </ol>

        <div className="mx-auto max-w-5xl">
          <h3 className="text-3xl md:text-4xl">Também já fizeram parte do percurso</h3>
          <ul className="mt-8 grid gap-6 md:grid-cols-2">
            {outrosSitios.map((p) => (
              <li key={p.nome}>
                <article className="figurinha h-full p-5 md:p-6">
                  <h4 className="font-display text-2xl leading-tight font-extrabold tracking-tight">{p.nome}</h4>
                  <Roteiro itens={p.roteiro} />
                  <Selos numeros={p.ods} />
                </article>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
