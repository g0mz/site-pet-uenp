import { fotos, type Foto } from './fotos'

export interface Edition {
  numero: string
  datas: string
  // Data de início em ISO, para o atributo `dateTime` do <time>.
  inicio: string
  participantes: number
  fotos: Foto[]
}

// Fonte: material/Evento Quintas da Ciência da UENP.md
// As fotos de cada edição são uma divisão provisória, deduzida dos sítios que aparecem em cada uma.
export const editions: Edition[] = [
  {
    numero: '1ª edição',
    datas: '12 e 13 de novembro de 2025',
    inicio: '2025-11-12',
    participantes: 721,
    // TODO(conteúdo): confirmar com a equipe de que edição é cada foto
    fotos: [fotos.astronomia, fotos.realidadeVirtual, fotos.donaBentaProjecao, fotos.turmaAuditorio],
  },
  {
    numero: '2ª edição',
    datas: '17 e 18 de junho de 2026',
    inicio: '2026-06-17',
    participantes: 730,
    // TODO(conteúdo): confirmar com a equipe de que edição é cada foto
    fotos: [
      fotos.escavacaoAreia,
      fotos.paleontologia,
      fotos.biodiversidade,
      fotos.educacaoAmbiental,
      fotos.evolucao,
      fotos.adaptacao,
      fotos.mesaAreiaFosseis,
      fotos.realidadeVirtualComunidade,
      fotos.fosseisQuadro,
      fotos.inovacaoTecnologia,
      fotos.arvoreRecados,
      fotos.equipeMontagem,
    ],
  },
]

export const local = 'Auditório Thomaz Nicoletti, Campus Luiz Meneghel, Bandeirantes'

export const municipios = ['Bandeirantes', 'Itambaracá', 'Barra do Jacaré', 'Andirá', 'Cornélio Procópio']
