import { useRef } from 'react'
import { nextEvent } from '@/content/next-event'
import { logoEvento, logoEventoSrcSet, personagens } from '@/content/personagens'
import { gsap, MOVIMENTO, ScrollTrigger, useGSAP } from '@/motion/gsap'
import { HeroCeu } from './HeroCeu'
import { NextEventBlock } from './NextEventBlock'

// Órbita: elipse inclinada em volta da logo. Raios em fração da largura do palco.
const ORBITA = {
  rx: 0.47,
  ry: 0.21,
  abreRx: 0.12, // quanto a órbita abre no fim do scroll
  abreRy: 0.06,
  inclinacao: (-8 * Math.PI) / 180,
  giroPorSegundo: 0.22, // radianos
  aceleracaoNoScroll: 2.2,
}

const descricaoOrbita = `Logo do Quintas da Ciência com a turma do Sítio do Picapau Amarelo girando em volta: ${personagens.map((p) => p.nome).join(', ')}`

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const palcoRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const palco = palcoRef.current
      if (!palco) return
      const figuras = gsap.utils.toArray<HTMLElement>('[data-personagem]')
      const trilhas = gsap.utils.toArray<SVGEllipseElement>('[data-trilha]')
      const tracejado = trilhas[trilhas.length - 1]

      // Estado que o GSAP anima. entrada: 0 = turma recolhida atrás da logo, 1 = na órbita.
      const e = { giro: 0, abre: 0, entrada: 1, velocidade: 1 }
      let largura = palco.clientWidth

      // O mesmo cálculo desenha o tracejado e coloca o pé de cada personagem nele.
      const posiciona = () => {
        const c = largura / 2
        const rx = largura * (ORBITA.rx + e.abre * ORBITA.abreRx) * e.entrada
        const ry = largura * (ORBITA.ry + e.abre * ORBITA.abreRy) * e.entrada
        const graus = (ORBITA.inclinacao * 180) / Math.PI
        for (const t of trilhas) {
          t.setAttribute('cx', String(c))
          t.setAttribute('cy', String(c))
          t.setAttribute('rx', String(rx))
          t.setAttribute('ry', String(ry))
          t.setAttribute('transform', `rotate(${graus} ${c} ${c})`)
        }
        // O tracejado anda junto com a turma (perímetro da elipse pela aproximação de Ramanujan).
        const perimetro = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)))
        tracejado.setAttribute('stroke-dashoffset', String((-e.giro / (Math.PI * 2)) * perimetro))

        const cos = Math.cos(ORBITA.inclinacao)
        const sen = Math.sin(ORBITA.inclinacao)
        figuras.forEach((el, i) => {
          const pe = personagens[i].pe * 100
          const a = e.giro + (i / figuras.length) * Math.PI * 2
          const ox = Math.cos(a) * rx
          const oy = Math.sin(a) * ry
          const frente = Math.sin(a) // -1 atrás da logo, 1 na frente
          const escala = (0.78 + (0.24 * (frente + 1)) / 2) * Math.min(1, e.entrada * 1.2)
          // Só transform em 3D: camada própria na GPU, sem layout nem arredondamento de pixel.
          el.style.transform = `translate3d(${c + ox * cos - oy * sen}px, ${c + ox * sen + oy * cos}px, 0) translate(-50%, -${pe}%) scale(${escala})`
          el.style.zIndex = frente > 0 ? '30' : '10'
        })
      }

      const observador = new ResizeObserver(() => {
        largura = palco.clientWidth
        posiciona()
      })
      observador.observe(palco)
      posiciona()
      // No HTML pré-renderizado a turma vem invisível (sem JS estaria empilhada num canto).
      for (const el of figuras) el.style.opacity = '1'

      const mm = gsap.matchMedia()

      mm.add(MOVIMENTO, () => {
        // A turma gira sem parar enquanto a hero estiver na tela.
        const gira = (_: number, dt: number) => {
          e.giro += (dt / 1000) * ORBITA.giroPorSegundo * e.velocidade
          posiciona()
        }
        ScrollTrigger.create({
          trigger: ref.current,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (s) => (s.isActive ? gsap.ticker.add(gira) : gsap.ticker.remove(gira)),
        })

        // Entrada: logo gira para o lugar e a turma sai de trás dela. O texto já vem pronto no
        // HTML pré-renderizado e não é escondido: é o que aparece primeiro (LCP).
        gsap.from('[data-logo]', { scale: 0, rotate: -180, duration: 1, ease: 'back.out(1.6)' })
        gsap.fromTo(e, { entrada: 0 }, { entrada: 1, duration: 1.4, delay: 0.4, ease: 'back.out(1.2)', onUpdate: posiciona })

        // Estrela cadente discreta a cada poucos segundos.
        gsap
          .timeline({ repeat: -1, repeatDelay: 5, delay: 2 })
          .fromTo('[data-cadente]', { x: 0, y: 0, opacity: 0 }, { x: 260, y: 90, opacity: 1, duration: 0.35, ease: 'power1.in' })
          .to('[data-cadente]', { x: 420, y: 140, opacity: 0, duration: 0.35, ease: 'power1.out' })

        return () => gsap.ticker.remove(gira)
      })

      // Scroll no desktop: a hero fica presa, a turma acelera e a órbita abre um pouco.
      // A logo dá exatamente uma volta e para na posição em que começou.
      mm.add(`${MOVIMENTO} and (min-width: 768px)`, () => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: ref.current,
              start: 'top top',
              end: '+=140%',
              pin: true,
              scrub: 1,
            },
          })
          .to(e, { velocidade: ORBITA.aceleracaoNoScroll, abre: 1, ease: 'sine.inOut', duration: 1 }, 0)
          .fromTo('[data-logo-giro]', { rotate: 0 }, { rotate: 360, ease: 'none', duration: 1 }, 0)
          .to('[data-texto]', { y: -80, opacity: 0, duration: 0.5 }, 0.5)
      })

      // No celular a hero é mais alta que a tela, então não prende: a logo gira enquanto ela sai.
      mm.add(`${MOVIMENTO} and (max-width: 767px)`, () => {
        gsap.fromTo(
          '[data-logo-giro]',
          { rotate: 0 },
          { rotate: 360, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: 1 } },
        )
      })

      return () => {
        mm.revert()
        observador.disconnect()
      }
    },
    { scope: ref },
  )

  return (
    <section
      ref={ref}
      id="inicio"
      aria-labelledby="inicio-titulo"
      className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#16234d_0%,#24397a_30%,#2f5aa8_62%,#5ea8e6_85%,#a8dbfb_100%)] md:h-svh"
    >
      <HeroCeu />

      {/* A barra de vidro flutua por cima da hero: o espaço de cima é para ela. */}
      <div className="mx-auto grid h-full max-w-6xl items-center gap-4 px-5 md:gap-16 pt-28 pb-16 md:grid-cols-[1fr_1.15fr] md:pt-20 md:pb-0">
        <div data-texto className="relative z-40">
          <h1
            id="inicio-titulo"
            className="text-[clamp(3.5rem,7.4vw,7rem)] leading-[0.92] whitespace-nowrap text-papel [paint-order:stroke_fill] [text-shadow:0_0.08em_0_var(--tinta)] [-webkit-text-stroke:0.07em_var(--tinta)]"
          >
            <span className="block">Quintas</span>{' '}
            <span className="block">da Ciência</span>{' '}
            {/* Linha menor. Contorno e sombra são redeclarados: herdados do h1 ficariam grossos demais aqui (em valor absoluto). */}
            <span className="block text-[0.6em] text-pena [text-shadow:0_0.08em_0_var(--tinta)] [-webkit-text-stroke:0.07em_var(--tinta)]">
              da UENP
            </span>
          </h1>
          {/* Texto branco aqui porque o céu é escuro onde ele fica (contraste acima de 4,5:1). */}
          <p className="mt-6 max-w-md font-display text-xl font-bold text-papel [text-shadow:0_2px_0_var(--tinta)] md:text-2xl">
            Feira de ciências do PET Biologia, em Bandeirantes
          </p>
          <p className="mt-3 max-w-md text-lg text-papel [text-shadow:0_1px_0_var(--tinta)] md:text-xl">
            Escolas e comunidade fazem um percurso pelos Sítios Científicos, cada um apadrinhado
            por um personagem do Sítio do Picapau Amarelo.
          </p>
          <div className="mt-8">
            <NextEventBlock event={nextEvent} />
          </div>
        </div>

        <div ref={palcoRef} role="img" aria-label={descricaoOrbita} className="relative aspect-square w-full max-w-[76svh] justify-self-center">
          <svg aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
            <ellipse data-trilha fill="none" stroke="rgb(20 33 61 / 0.25)" strokeWidth={10} />
            <ellipse data-trilha fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="14 12" strokeLinecap="round" />
          </svg>
          {/* A borda e a sombra ficam no círculo de fora, que não gira; só a logo dentro dele gira. */}
          <div className="absolute top-[27%] left-[32%] z-20 w-[36%] rounded-full shadow-[0_0_0_6px_#fff,0_12px_0_6px_var(--tinta)]">
            <div data-logo-giro>
              <img
                data-logo
                src={logoEvento}
                srcSet={logoEventoSrcSet}
                sizes="(min-width: 768px) 16vw, 34vw"
                fetchPriority="high"
                alt=""
                width={720}
                height={720}
                className="block w-full rounded-full"
              />
            </div>
          </div>
          {personagens.map((p) => (
            <img
              key={p.id}
              data-personagem
              src={p.src}
              srcSet={p.srcSet}
              // Largura aproximada de um personagem na órbita.
              sizes="(min-width: 768px) 8vw, 17vw"
              alt=""
              draggable={false}
              decoding="async"
              style={{ transformOrigin: `50% ${p.pe * 100}%` }}
              className={`absolute top-0 left-0 w-auto opacity-0 will-change-transform ${p.menor ? 'h-[23%]' : 'h-[29%]'}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
