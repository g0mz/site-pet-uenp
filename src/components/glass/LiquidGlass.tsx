import { Fragment, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import { pedeMapas, suportaRefracao, type MapasVidro } from './mapas'

interface LiquidGlassProps {
  // Cor translúcida do vidro (o "tint" da Apple). Quase transparente por padrão.
  tom?: string
  // Raio dos cantos em px. Sem valor, vira cápsula (metade da altura).
  raio?: number
  // Largura da borda curva que refrata, em px.
  bisel?: number
  // Quanto o fundo é puxado na borda, em px.
  refracao?: number
  // Falso enquanto o vidro está invisível (item do cabeçalho sem hover): sem filtro nenhum,
  // porque o navegador calcula o backdrop-filter mesmo com opacidade 0.
  ativo?: boolean
  className?: string
}

// Em desenvolvimento, `?sem-refracao` na URL mostra a versão dos navegadores sem refração.
const forcaReserva = import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).has('sem-refracao')
const refrata = suportaRefracao() && !forcaReserva

// Miolo quase nítido (o modo "clear" da Apple). Sem refração, um pouco mais de desfoque
// ajuda a esconder que a borda não curva o fundo de verdade.
const DESFOQUE = 0.6
const DESFOQUE_RESERVA = 2

// Canais da aberração: [nome, fator do desvio, matriz que isola a cor].
const CANAIS: [string, number, string][] = [
  ['r', 0.86, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'],
  ['g', 1, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
  ['b', 1.16, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'],
]

// Contorno fino de luz por dentro e sombra suave de objeto flutuante.
const SOMBRA = 'inset 0 0 0 1px rgb(255 255 255 / 0.22), inset 0 1px 1px rgb(255 255 255 / 0.35), 0 6px 22px rgb(10 20 45 / 0.22)'

// Vidro líquido no estilo da Apple (iOS 26). Vai dentro de um elemento com `relative isolate`
// e fundo transparente: fica atrás do conteúdo e ocupa o elemento todo.
//
// Chrome e Edge: refração de verdade, com filtro SVG no backdrop-filter (bisel que curva o
// fundo, aberração cromática e reflexo especular; miolo nítido).
// Safari e Firefox não aceitam SVG no backdrop-filter. Neles a mesma aparência é imitada
// em CSS: miolo quase nítido, um anel de lente na borda (mais claro e saturado), um fio
// vermelho/azul sugerindo a aberração e o reflexo de luz feito com sombras internas.
export function LiquidGlass({ tom = 'rgb(255 255 255 / 0.06)', raio, bisel = 16, refracao = 22, ativo = true, className }: LiquidGlassProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const id = `vidro-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`
  const [tamanho, setTamanho] = useState<{ w: number; h: number } | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !refrata) return
    // O mapa é caro (laço por pixel + PNG). Enquanto o tamanho muda (a cápsula do cabeçalho
    // crescendo, por exemplo), espera assentar; o ResizeObserver já entrega o tamanho sem
    // forçar layout.
    let espera = 0
    let tamanhoInicial = false
    const aplica = (w: number, h: number) => setTamanho((t) => (t && t.w === w && t.h === h ? t : { w, h }))
    const obs = new ResizeObserver(([e]) => {
      const caixa = e.borderBoxSize?.[0]
      const w = Math.round(caixa ? caixa.inlineSize : e.contentRect.width)
      const h = Math.round(caixa ? caixa.blockSize : e.contentRect.height)
      window.clearTimeout(espera)
      espera = window.setTimeout(() => aplica(w, h), tamanhoInicial ? 140 : 0)
      tamanhoInicial = true
    })
    obs.observe(el)
    return () => {
      window.clearTimeout(espera)
      obs.disconnect()
    }
  }, [])

  // Os mapas vêm do Web Worker. Enquanto um tamanho novo é calculado, o mapa anterior
  // continua em uso, esticado para o tamanho atual.
  const [mapas, setMapas] = useState<MapasVidro | null>(null)
  useEffect(() => {
    if (!refrata || !tamanho || tamanho.w < 2 || tamanho.h < 2) return
    let vale = true
    void pedeMapas(tamanho.w, tamanho.h, raio ?? tamanho.h / 2, bisel).then((m) => vale && setMapas(m))
    return () => {
      vale = false
    }
  }, [tamanho, raio, bisel])

  const raioCss = raio === undefined ? 9999 : raio
  const comSvg = refrata && tamanho !== null && mapas !== null
  const miolo = `blur(${DESFOQUE_RESERVA}px) saturate(1.8) brightness(1.05)`
  const filtro = !ativo ? 'none' : comSvg ? `url(#${id})` : miolo
  const estilo: CSSProperties = {
    background: tom,
    borderRadius: raioCss,
    backdropFilter: filtro,
    WebkitBackdropFilter: comSvg ? undefined : filtro,
    boxShadow: SOMBRA,
  }

  return (
    <span ref={ref} aria-hidden="true" style={estilo} className={cn('pointer-events-none absolute inset-0 -z-10 overflow-hidden', className)}>
      {comSvg && tamanho && mapas ? (
        <svg width="0" height="0" className="absolute">
          <filter
            id={id}
            x="0"
            y="0"
            width={tamanho.w}
            height={tamanho.h}
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation={DESFOQUE} result="fundo" />
            <feImage href={mapas.deslocamento} x="0" y="0" width={tamanho.w} height={tamanho.h} preserveAspectRatio="none" result="mapa" />
            {/* Aberração cromática: cada cor é desviada um pouco diferente, como numa lente.
                feDisplacementMap desloca até scale/2 para cada lado. */}
            {CANAIS.map(([nome, fator, matriz]) => (
              <Fragment key={nome}>
                <feDisplacementMap in="fundo" in2="mapa" scale={refracao * 2 * fator} xChannelSelector="R" yChannelSelector="G" result={`${nome}d`} />
                <feColorMatrix in={`${nome}d`} type="matrix" values={matriz} result={nome} />
              </Fragment>
            ))}
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b" mode="screen" result="refratado" />
            <feColorMatrix in="refratado" type="saturate" values="1.6" result="vivo" />
            <feImage href={mapas.brilho} x="0" y="0" width={tamanho.w} height={tamanho.h} preserveAspectRatio="none" result="reflexo" />
            <feBlend in="reflexo" in2="vivo" mode="screen" />
          </filter>
        </svg>
      ) : (
        <ReservaSemRefracao raio={raioCss} bisel={bisel} />
      )}
    </span>
  )
}

// Imitação da refração para Safari e Firefox, só com CSS.
function ReservaSemRefracao({ raio, bisel }: { raio: number; bisel: number }) {
  const lente = 'blur(1.5px) saturate(2.3) brightness(1.18) contrast(1.08)'
  // Anel na largura do bisel: borda transparente + máscara que recorta só a borda.
  // A máscara segue o arredondamento, então o anel acompanha a cápsula.
  const anel: CSSProperties = {
    borderRadius: raio,
    border: `${bisel * 0.75}px solid transparent`,
    backdropFilter: lente,
    WebkitBackdropFilter: lente,
    mask: 'linear-gradient(#000 0 0) padding-box exclude, linear-gradient(#000 0 0) border-box',
    WebkitMask: 'linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0) border-box',
    WebkitMaskComposite: 'xor',
  }
  return (
    <>
      <span className="absolute inset-0" style={anel} />
      {/* Brilho da lente: mais claro bem na borda e sumindo para dentro. */}
      <span
        className="absolute inset-0"
        style={{ borderRadius: raio, boxShadow: `inset 0 0 ${bisel * 0.9}px rgb(255 255 255 / 0.28)` }}
      />
      {/* Aberração sugerida: fio avermelhado de um lado e azulado do outro, por dentro da borda. */}
      <span
        className="absolute inset-0 shadow-[inset_1.5px_0_1px_-0.5px_rgb(255_60_90/0.35),inset_-1.5px_0_1px_-0.5px_rgb(40_150_255/0.4)]"
        style={{ borderRadius: raio }}
      />
      {/* Reflexo especular: luz forte de cima à esquerda, reflexo fraco no canto oposto. */}
      <span
        className="absolute inset-0 shadow-[inset_2px_2px_1px_-1px_rgb(255_255_255/0.95),inset_-1.5px_-1.5px_1px_-1px_rgb(255_255_255/0.55)]"
        style={{ borderRadius: raio }}
      />
    </>
  )
}
