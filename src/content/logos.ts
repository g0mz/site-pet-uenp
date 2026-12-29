// Logos do cabeçalho e da faixa "Realização" do rodapé. Arquivos em public/logos/.

export interface Logo {
  // Nome completo, usado como texto alternativo.
  nome: string
  src: string
  largura: number
  altura: number
}

// TODO(conteúdo): trocar pelos arquivos oficiais em alta (a do PET foi recortada do pôster do evento; a da UENP tem só 256 px)
export const logos: Logo[] = [
  {
    nome: 'UENP, Universidade Estadual do Norte do Paraná',
    src: `${import.meta.env.BASE_URL}logos/uenp.webp`,
    largura: 256,
    altura: 62,
  },
  {
    nome: 'PET, Programa de Educação Tutorial',
    src: `${import.meta.env.BASE_URL}logos/pet.webp`,
    largura: 183,
    altura: 88,
  },
]
