import { useEffect, useState, type RefObject } from 'react'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { galeria, tamanhoNaGrade } from '@/content/fotos'

interface GaleriaCompletaProps {
  aberta: boolean
  onAbertaChange: (aberta: boolean) => void
  // Botão que abriu a galeria: o foco volta para ele ao fechar.
  gatilho: RefObject<HTMLButtonElement | null>
}

// Galeria de todas as fotos, num drawer (Vaul). Fica num pedaço separado do JavaScript:
// só é baixada quando alguém vai abrir (ver Editions).
export default function GaleriaCompleta({ aberta, onAbertaChange, gatilho }: GaleriaCompletaProps) {
  // Monta fechado e abre no quadro seguinte, para a animação de entrada do drawer acontecer.
  const [montada, setMontada] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setMontada(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <Drawer open={montada && aberta} onOpenChange={onAbertaChange}>
      <DrawerContent
        className="max-h-[92svh]"
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          gatilho.current?.focus()
        }}
      >
        <DrawerHeader>
          <DrawerTitle className="font-display text-3xl font-extrabold">Fotos das edições</DrawerTitle>
          <DrawerDescription>Novembro de 2025 e junho de 2026.</DrawerDescription>
        </DrawerHeader>
        <div className="overflow-y-auto px-4 pb-8" data-lenis-prevent>
          <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-3 md:grid-cols-4">
            {galeria.map((f) => (
              <li key={f.src} className={f.paisagem ? 'col-span-2' : ''}>
                <img
                  src={f.src}
                  srcSet={f.srcSet}
                  sizes={tamanhoNaGrade(f)}
                  alt={f.alt}
                  loading="lazy"
                  className={`w-full rounded-xl object-cover ${f.paisagem ? 'aspect-[4/3]' : 'aspect-[3/4]'}`}
                />
              </li>
            ))}
          </ul>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
