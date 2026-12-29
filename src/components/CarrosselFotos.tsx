import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from '@/components/ui/button'
import { tamanhoNoCarrossel, type Foto } from '@/content/fotos'

// Quanto o trilho anda a cada clique ou seta, em proporção da largura visível.
const PASSO = 0.8
// Folga em px para considerar que o trilho chegou na ponta.
const FOLGA = 2
const REDUZIDO = '(prefers-reduced-motion: reduce)'

interface CarrosselFotosProps {
  fotos: Foto[]
  // Nome da edição, para os rótulos dos botões e da região.
  edicao: string
}

// Fotos de uma edição numa faixa que rola na horizontal, nativa (scroll-snap, sem biblioteca).
// Os botões e as setas só andam o trilho. A roda vertical segue rolando a página: o Lenis
// deixa a rolagem horizontal para o navegador (data-lenis-prevent-horizontal).
export function CarrosselFotos({ fotos, edicao }: CarrosselFotosProps) {
  const trilho = useRef<HTMLDivElement>(null)
  // Estado inicial igual no servidor e no cliente: as pontas são medidas depois de montar.
  const [noInicio, setNoInicio] = useState(true)
  const [noFim, setNoFim] = useState(false)

  const medePontas = useCallback(() => {
    const el = trilho.current
    if (!el) return
    setNoInicio(el.scrollLeft <= FOLGA)
    setNoFim(el.scrollLeft >= el.scrollWidth - el.clientWidth - FOLGA)
  }, [])

  useEffect(() => {
    medePontas()
    window.addEventListener('resize', medePontas)
    return () => window.removeEventListener('resize', medePontas)
  }, [medePontas])

  function andar(sentido: 1 | -1) {
    const el = trilho.current
    if (!el) return
    // Lido no clique, não no render, para o estado inicial bater no servidor e no cliente.
    const reduzido = window.matchMedia(REDUZIDO).matches
    el.scrollBy({ left: sentido * el.clientWidth * PASSO, behavior: reduzido ? 'auto' : 'smooth' })
  }

  function teclar(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    andar(e.key === 'ArrowRight' ? 1 : -1)
  }

  return (
    <div>
      <div
        ref={trilho}
        role="region"
        aria-label={`Fotos da ${edicao}`}
        tabIndex={0}
        onScroll={medePontas}
        onKeyDown={teclar}
        data-lenis-prevent-horizontal
        className="-mr-5 snap-x snap-mandatory overflow-x-auto pb-3 scroll-px-1 md:mr-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <ul className="flex w-max gap-5 px-1">
          {fotos.map((f) => (
            <li key={f.src} className="h-56 shrink-0 snap-start md:h-80">
              <img
                src={f.src}
                srcSet={f.srcSet}
                sizes={tamanhoNoCarrossel(f)}
                alt={f.alt}
                loading="lazy"
                className={`figurinha h-full w-auto object-cover ${f.paisagem ? 'aspect-[4/3]' : 'aspect-[3/4]'}`}
              />
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={`Foto anterior, ${edicao}`}
          disabled={noInicio}
          onClick={() => andar(-1)}
          className="size-11 rounded-full border-2 border-tinta bg-papel text-tinta shadow-[0_4px_0_var(--tinta)] hover:bg-pena disabled:shadow-none"
        >
          <ChevronLeft />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={`Próxima foto, ${edicao}`}
          disabled={noFim}
          onClick={() => andar(1)}
          className="size-11 rounded-full border-2 border-tinta bg-papel text-tinta shadow-[0_4px_0_var(--tinta)] hover:bg-pena disabled:shadow-none"
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  )
}
