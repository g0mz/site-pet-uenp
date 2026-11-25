// Fundo da hero: céu da noite para o dia com elementos mínimos, todos decorativos.

const brilho = 'M12 0Q13.5 10.5 24 12 13.5 13.5 12 24 10.5 13.5 0 12 10.5 10.5 12 0Z'

export function HeroCeu() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      {/* Estrelinhas em padrão repetido, sumindo de cima para baixo. */}
      <div className="absolute inset-x-0 top-0 bottom-[35%] [background:radial-gradient(circle,rgb(255_255_255/0.9)_0_1.2px,transparent_1.8px)_0_0/52px_52px,radial-gradient(circle,rgb(255_255_255/0.6)_0_0.9px,transparent_1.4px)_26px_19px/67px_59px] [mask-image:linear-gradient(#000_20%,transparent)]" />
      <div data-cadente className="absolute top-[12%] left-[30%] h-0.5 w-30 -rotate-[18deg] bg-linear-to-r from-transparent to-papel opacity-0" />

      {/* Constelações */}
      <svg className="absolute top-[6%] left-[6%] hidden w-48 md:block" viewBox="0 0 190 80" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5">
        <path d="M8 60L48 30 92 42 132 12 180 26" />
        <g fill="#fff" stroke="none">
          <circle cx="8" cy="60" r="3" /><circle cx="48" cy="30" r="2.5" /><circle cx="92" cy="42" r="3.5" /><circle cx="132" cy="12" r="2.5" /><circle cx="180" cy="26" r="3" />
        </g>
      </svg>
      <svg className="absolute top-[5%] right-[8%] w-28" viewBox="0 0 120 90" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5">
        <path d="M10 80L36 44 70 52 92 14M36 44L50 10" />
        <g fill="#fff" stroke="none">
          <circle cx="10" cy="80" r="2.5" /><circle cx="36" cy="44" r="3" /><circle cx="70" cy="52" r="2.5" /><circle cx="92" cy="14" r="3.5" /><circle cx="50" cy="10" r="2" />
        </g>
      </svg>

      {/* Planeta com anel e lua crescente, só no traço */}
      <svg className="absolute top-[9%] left-[40%] size-14" viewBox="0 0 48 48" fill="none" stroke="var(--pena)" strokeWidth="2" strokeLinecap="round">
        <circle cx="24" cy="24" r="9" />
        <ellipse cx="24" cy="25" rx="19" ry="5" transform="rotate(-15 24 25)" />
      </svg>
      <svg className="absolute top-[30%] right-[4%] size-10" viewBox="0 0 48 48" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2">
        <path d="M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6z" />
      </svg>

      {/* Brilhos de quatro pontas */}
      <svg className="absolute top-[30%] left-[28%] size-4 fill-pena" viewBox="0 0 24 24"><path d={brilho} /></svg>
      <svg className="absolute top-[22%] left-[56%] size-3 fill-papel" viewBox="0 0 24 24"><path d={brilho} /></svg>
      <svg className="absolute top-[44%] left-[4%] size-3 fill-papel" viewBox="0 0 24 24"><path d={brilho} /></svg>
    </div>
  )
}
