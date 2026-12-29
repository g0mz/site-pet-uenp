import { useEffect, useState } from 'react'
import { ItemVidro } from '@/components/glass/ItemVidro'
import { LiquidGlass } from '@/components/glass/LiquidGlass'
import { logoEventoPequena } from '@/content/personagens'
import { logos } from '@/content/logos'
import { cn } from '@/lib/utils'
import { ScrollTrigger } from '@/motion/gsap'

const nav = [
  { href: '#sobre', label: 'O que é' },
  { href: '#percurso', label: 'Percurso' },
  { href: '#edicoes', label: 'Edições' },
  { href: '#equipe', label: 'Quem faz' },
]

// Faixa do topo da tela coberta pela barra (px): é ali que se decide se o fundo é escuro.
const FAIXA_DA_BARRA = 80

// Verdadeiro enquanto a hero (céu escuro) estiver passando por baixo da barra. A hero fica
// presa (pin) durante o scroll, então quem marca o fim dela é o topo da seção seguinte.
function useSobreAHero(): boolean {
  const [sobre, setSobre] = useState(true)
  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: '#sobre',
      start: `top top+=${FAIXA_DA_BARRA}`,
      refreshPriority: -1, // calcula depois do pin da hero, que empurra o resto da página
      onEnter: () => setSobre(false),
      onLeaveBack: () => setSobre(true),
      onRefresh: (s) => setSobre(s.scroll() < s.start),
    })
    return () => st.kill()
  }, [])
  return sobre
}

// Barra flutuante de vidro líquido. Como no iOS, o texto troca de cor conforme o que passa por trás.
export function Cabecalho() {
  const escuro = useSobreAHero()
  const [uenp, pet] = logos

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3">
      {/* Cápsula do tamanho do conteúdo: na hero, que já mostra o nome em destaque, só os links;
          depois dela, a marca entra pela esquerda e a cápsula cresce junto. */}
      <nav
        aria-label="Seções"
        className={cn(
          'relative isolate mx-auto flex w-fit max-w-6xl items-center rounded-full p-2 transition-colors duration-300',
          escuro ? 'text-papel' : 'text-tinta',
        )}
      >
        <LiquidGlass tom={escuro ? 'rgb(255 255 255 / 0.06)' : 'rgb(255 255 255 / 0.5)'} bisel={14} refracao={18} />
        {/* UENP e PET numa pílula branca, porque o azul da UENP some no céu escuro. Recolhem onde a
            cápsula não cabe na tela: tablet (com os links) e, depois da hero, celular (com a marca). */}
        <div
          className={cn(
            'grid grid-cols-[1fr] transition-[grid-template-columns,opacity,visibility] duration-500 ease-out',
            escuro
              ? 'md:max-lg:invisible md:max-lg:grid-cols-[0fr] md:max-lg:opacity-0'
              : 'max-lg:invisible max-lg:grid-cols-[0fr] max-lg:opacity-0',
          )}
        >
          <div className="min-w-0 overflow-hidden">
            <div className="mr-3 flex items-center gap-2.5 rounded-full bg-papel px-2.5 py-1.5 ring-1 ring-tinta/10">
              <img src={uenp.src} alt={uenp.nome} width={uenp.largura} height={uenp.altura} className="h-3.5 w-auto" />
              <img src={pet.src} alt={pet.nome} width={pet.largura} height={pet.altura} className="h-4 w-auto" />
            </div>
          </div>
        </div>
        <div
          inert={escuro}
          className={cn(
            'grid transition-[grid-template-columns,opacity,translate] duration-500 ease-out',
            escuro ? 'grid-cols-[0fr] -translate-x-2 opacity-0' : 'grid-cols-[1fr] opacity-100',
          )}
        >
          <div className="min-w-0 overflow-hidden">
            <ItemVidro
              href="#inicio"
              className="mr-1 py-1.5 pl-1.5 font-display text-sm font-extrabold tracking-tight md:mr-3 lg:text-base xl:mr-6 xl:text-lg"
            >
              <img src={logoEventoPequena} alt="" width={32} height={32} loading="lazy" className="size-8 rounded-full" />
              {/* Só a logo onde o nome não cabe inteiro (o leitor de tela continua lendo). */}
              <span className="max-[359px]:sr-only md:max-lg:sr-only">Quintas da Ciência</span>
            </ItemVidro>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ul className="hidden gap-1.5 font-bold md:flex">
            {nav.map((n) => (
              <li key={n.href}>
                <ItemVidro href={n.href}>{n.label}</ItemVidro>
              </li>
            ))}
          </ul>
          <ItemVidro href="#participar" sempreCheio tom="rgb(255 207 51 / 0.85)" className="px-5 py-2.5 font-bold text-tinta">
            Participar
          </ItemVidro>
        </div>
      </nav>
    </header>
  )
}
