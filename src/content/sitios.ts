import { fotos, type Foto } from './fotos'
import type { NumeroOds } from './ods'

// Parada do percurso: o que o visitante faz ali e os ODS ligados ao sítio.
export interface Parada {
  nome: string
  roteiro: string[]
  ods: NumeroOds[]
}

// Sítios da 2ª edição (jun/2026), na ordem do material do evento.
export interface Sitio extends Parada {
  texto: string
  foto: Foto
}

// TODO(conteúdo): confirmar com a equipe o texto de cada sítio e o personagem padrinho.
export const sitios: Sitio[] = [
  {
    nome: 'Biodiversidade',
    texto: 'A variedade de seres vivos, vista de perto com lupas, cartas e terrários.',
    // ODS: proposta, sem fonte. TODO(conteúdo): confirmar com a equipe.
    ods: [14, 15],
    roteiro: ['Observar o terrário e os seres vivos com lupa', 'Jogar com as cartas de espécies'],
    foto: fotos.biodiversidade,
  },
  {
    nome: 'Adaptação e Seleção Natural',
    texto: 'Por que cada ser vivo tem o corpo e o jeito que tem, e como isso muda ao longo das gerações.',
    // ODS: proposta, sem fonte (banner ilegível). TODO(conteúdo): confirmar com a equipe.
    ods: [4, 15],
    roteiro: ['Ver de perto como insetos e plantas se adaptam ao ambiente', 'Participar da atividade de seleção na mesa de areia'],
    foto: fotos.adaptacao,
  },
  {
    nome: 'Paleontologia',
    texto: 'Fósseis de verdade, escavação na areia e o mesossauro encontrado aqui perto, na região de Guapirama.',
    // ODS: lidos no banner do Pedrinho, na foto da escavação. TODO(conteúdo): confirmar que é o deste sítio.
    ods: [4, 14, 15],
    roteiro: ['Escavar fósseis na caixa de areia', 'Comparar fósseis e rochas', 'Conhecer o mesossauro da região de Guapirama'],
    foto: fotos.paleontologia,
  },
  {
    nome: 'Educação Ambiental e Sustentabilidade',
    texto: 'Jogos com a Emília sobre como cuidar do lugar onde a gente vive.',
    // ODS: lidos no banner, em baixa resolução. TODO(conteúdo): confirmar com a equipe.
    ods: [4, 13, 15],
    roteiro: ['Jogar a Trilha da Pegada Ecológica com a Emília', 'Conversar sobre hábitos que cuidam do ambiente'],
    foto: fotos.educacaoAmbiental,
  },
  {
    nome: 'Evolução Humana',
    texto: 'Réplicas de crânios de hominídeos para comparar e entender de onde viemos.',
    // ODS: proposta, sem fonte. TODO(conteúdo): confirmar com a equipe.
    ods: [4],
    roteiro: ['Comparar réplicas de crânios de hominídeos', 'Entender o que mudou de uma espécie para outra'],
    foto: fotos.evolucao,
  },
]

// Sítios que aparecem nas fotos, mas não na lista de temas da 2ª edição.
export const outrosSitios: Parada[] = [
  {
    nome: 'Astronomia',
    // ODS e roteiro: lidos no banner.
    roteiro: ['Sistema Solar', 'Estações do ano'],
    ods: [4, 5, 9, 15],
  },
  {
    nome: 'Inovação e Tecnologia',
    // ODS e roteiro: lidos no banner.
    roteiro: ['Formação do petróleo', 'Biorremediação', 'Energias renováveis'],
    ods: [9, 11, 12],
  },
]
