import { logos } from '@/content/logos'

// Rodapé: texto do projeto e a faixa "Realização", com as logos numa placa de figurinha
// (as logos não leem sobre o fundo escuro).
export function Rodape() {
  const [uenp, pet] = logos

  return (
    <footer className="bg-tinta px-5 py-10 text-papel">
      <div className="mx-auto max-w-6xl">
        <p>
          Quintas da Ciência da UENP, um projeto do PET Biologia no Campus Luiz Meneghel, em
          Bandeirantes (PR).
        </p>
        <section aria-labelledby="realizacao-titulo" className="mt-8">
          <h2 id="realizacao-titulo" className="text-2xl md:text-3xl">
            Realização
          </h2>
          <div className="figurinha mt-4 flex w-fit max-w-full flex-wrap items-center justify-center gap-x-8 gap-y-5 p-5 text-tinta">
            <img
              src={uenp.src}
              alt={uenp.nome}
              width={uenp.largura}
              height={uenp.altura}
              loading="lazy"
              className="h-auto w-[180px] max-w-full"
            />
            <div className="flex w-40 max-w-full flex-col items-center gap-2 text-center">
              <img
                src={pet.src}
                alt={pet.nome}
                width={pet.largura}
                height={pet.altura}
                loading="lazy"
                className="h-auto w-[110px] max-w-full"
              />
              {/* Já está no alt da logo: escondido para o leitor de tela não repetir. */}
              <p aria-hidden="true" className="text-sm">
                Programa de Educação Tutorial
              </p>
            </div>
          </div>
        </section>
      </div>
    </footer>
  )
}
