import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { LiquidGlass } from './LiquidGlass'

interface ItemVidroProps {
  href: string
  children: ReactNode
  className?: string
  // Vidro cheio o tempo todo (botão de destaque) em vez de só ao passar o mouse.
  sempreCheio?: boolean
  // Cor do vidro cheio.
  tom?: string
}

// Guarda a posição do mouse no próprio item, em px, para a luz seguir o cursor.
function moveLuz(e: PointerEvent<HTMLAnchorElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

// Anel fino na borda do item: a máscara deixa só a borda, que acende perto do cursor.
const anelDeLuz: CSSProperties = {
  border: '1.5px solid transparent',
  backgroundOrigin: 'border-box',
  backgroundImage: 'radial-gradient(circle 46px at var(--mx, 50%) var(--my, 50%), rgb(255 255 255 / 0.95), rgb(255 255 255 / 0) 70%)',
  mask: 'linear-gradient(#000 0 0) padding-box exclude, linear-gradient(#000 0 0) border-box',
  WebkitMask: 'linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0) border-box',
  WebkitMaskComposite: 'xor',
}

// Item de barra no estilo da Apple: borda de vidro sempre visível; ao passar o mouse (ou
// focar pelo teclado), o vidro líquido aparece e a luz segue o cursor pela borda e por dentro.
export function ItemVidro({ href, children, className, sempreCheio = false, tom = 'rgb(255 255 255 / 0.1)' }: ItemVidroProps) {
  const revela = 'transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100'
  // O filtro de refração só liga com o mouse em cima ou com foco (desligado, o vidro some
  // e não custa nada). Ao sair, espera o fade de 300 ms acabar antes de desligar.
  const [ativo, setAtivo] = useState(sempreCheio)
  const desliga = useRef(0)
  const liga = () => {
    window.clearTimeout(desliga.current)
    setAtivo(true)
  }
  const solta = () => {
    if (sempreCheio) return
    window.clearTimeout(desliga.current)
    desliga.current = window.setTimeout(() => setAtivo(false), 320)
  }
  useEffect(() => () => window.clearTimeout(desliga.current), [])

  return (
    <a
      href={href}
      onPointerMove={moveLuz}
      onPointerEnter={liga}
      onPointerLeave={solta}
      onFocus={liga}
      onBlur={solta}
      className={cn(
        'group relative isolate inline-flex items-center rounded-full px-4 py-2 outline-none transition-transform duration-200 active:scale-95',
        className,
      )}
    >
      {/* Vidro líquido (refração no Chrome): cheio no destaque, só no hover nos demais. */}
      <LiquidGlass tom={tom} bisel={10} refracao={12} ativo={ativo} className={sempreCheio ? undefined : cn('opacity-0', revela)} />
      {/* Borda de vidro sempre visível: contorno claro e reflexo de cima. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-full shadow-[inset_0_0_0_1px_rgb(255_255_255/0.28),inset_0_1px_0_rgb(255_255_255/0.45),0_0_0_0.5px_rgb(20_33_61/0.08)]"
      />
      {/* Luz que segue o mouse: borda acesa perto do cursor e brilho suave por dentro. */}
      <span aria-hidden="true" className={cn('pointer-events-none absolute inset-0 rounded-full opacity-0', revela)} style={anelDeLuz} />
      <span
        aria-hidden="true"
        className={cn('pointer-events-none absolute inset-0 rounded-full opacity-0 mix-blend-screen', revela)}
        style={{ background: 'radial-gradient(circle 38px at var(--mx, 50%) var(--my, 50%), rgb(255 255 255 / 0.32), transparent 75%)' }}
      />
      <span className="relative flex items-center gap-2 whitespace-nowrap">{children}</span>
    </a>
  )
}
