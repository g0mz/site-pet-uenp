// Turma do Sítio que gira em volta da logo na hero. Arquivos em public/personagens/
// (estilo do desenho animado de 2012; origem de cada imagem em material/personagens/README.md).

// As imagens já vêm com a borda branca de figurinha e a sombra desenhadas
// (script: material/personagens/figurinhas.py; ele imprime o valor de `pe` de cada um).
export interface Personagem {
  id: string
  nome: string
  src: string
  // Pequena (300 px de altura, `-p.webp`) e a grande; o navegador escolhe pelo `sizes` da hero.
  srcSet: string
  // Altura do pé (base da borda branca) em fração da imagem: é o ponto que pisa no tracejado.
  pe: number
  // As imagens de Dona Benta e Tia Nastácia são pequenas: aparecem um pouco menores para não borrar.
  menor?: boolean
}

// Larguras reais dos arquivos (a altura é 400 na pequena e 694 ou 412 na grande). A pequena
// já cobre celular com tela de alta densidade; a grande fica para telas grandes e retina.
const LARGURAS: Record<string, [number, number]> = {
  emilia: [262, 454],
  narizinho: [238, 413],
  pedrinho: [190, 330],
  visconde: [220, 382],
  cuca: [255, 443],
  'dona-benta': [228, 235],
  'tia-nastacia': [241, 249],
}

const personagem = (id: string, nome: string, pe: number, menor = false): Personagem => {
  const base = `${import.meta.env.BASE_URL}personagens/${id}`
  const [p, g] = LARGURAS[id]
  return { id, nome, src: `${base}.webp`, srcSet: `${base}-p.webp ${p}w, ${base}.webp ${g}w`, pe, menor }
}

export const personagens: Personagem[] = [
  personagem('emilia', 'Emília', 0.96),
  personagem('narizinho', 'Narizinho', 0.96),
  personagem('pedrinho', 'Pedrinho', 0.96),
  personagem('visconde', 'Visconde de Sabugosa', 0.934),
  personagem('cuca', 'Cuca', 0.96),
  personagem('dona-benta', 'Dona Benta', 0.947, true),
  personagem('tia-nastacia', 'Tia Nastácia', 0.947, true),
]

export const logoEvento = `${import.meta.env.BASE_URL}logo-quintas.webp`
export const logoEventoPequena = `${import.meta.env.BASE_URL}logo-quintas-p.webp`
export const logoEventoSrcSet = `${logoEventoPequena} 440w, ${logoEvento} 720w`
