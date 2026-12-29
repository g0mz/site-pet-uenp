// Objetivos de Desenvolvimento Sustentável (ODS) da ONU, só os que aparecem nos sítios.
// Nome curto oficial em português e cor oficial. `textoNaCor` é a cor do número no selo:
// a que tem mais contraste (WCAG) entre papel e tinta. Razões calculadas: ODS 5 fica em 4,47:1
// com tinta, abaixo de 4,5:1, mas o número é texto grande e pede 3:1.
export type NumeroOds = 4 | 5 | 9 | 11 | 12 | 13 | 14 | 15

export interface Ods {
  nome: string
  cor: string
  textoNaCor: 'papel' | 'tinta'
}

export const ods: Record<NumeroOds, Ods> = {
  4: { nome: 'Educação de qualidade', cor: '#C5192D', textoNaCor: 'papel' },
  5: { nome: 'Igualdade de gênero', cor: '#FF3A21', textoNaCor: 'tinta' },
  9: { nome: 'Indústria, inovação e infraestrutura', cor: '#FD6925', textoNaCor: 'tinta' },
  11: { nome: 'Cidades e comunidades sustentáveis', cor: '#FD9D24', textoNaCor: 'tinta' },
  12: { nome: 'Consumo e produção responsáveis', cor: '#BF8B2E', textoNaCor: 'tinta' },
  13: { nome: 'Ação contra a mudança global do clima', cor: '#3F7E44', textoNaCor: 'papel' },
  14: { nome: 'Vida na água', cor: '#0A97D9', textoNaCor: 'tinta' },
  15: { nome: 'Vida terrestre', cor: '#56C02B', textoNaCor: 'tinta' },
}
