// Mapas do vidro líquido, calculados por pixel para um retângulo de cantos arredondados.
//
// Deslocamento: a borda do vidro é um bisel convexo (perfil "squircle"). Para cada pixel do
// bisel, a inclinação da superfície define quanto a luz se curva ao entrar no vidro (lei de
// Snell, índice 1,5). O desvio aponta para o centro e vai em R (x) e G (y), com 128 = parado,
// no formato que o feDisplacementMap do SVG espera.
// Brilho: reflexo especular estreito na borda, mais forte onde a borda encara a luz
// (vindo de cima à esquerda e, mais fraco, do canto oposto).

const INDICE_REFRACAO = 1.5
const AMOSTRAS = 128

// Altura do bisel em x ∈ [0, 1] (0 = borda, 1 = parte plana) e sua derivada.
const altura = (x: number) => Math.pow(1 - Math.pow(1 - x, 4), 0.25)
const inclinacao = (x: number) => {
  const u = Math.max(1 - Math.pow(1 - x, 4), 1e-6)
  return Math.pow(1 - x, 3) * Math.pow(u, -0.75)
}

// Desvio (0..1) ao longo do bisel, normalizado pelo maior valor.
const perfil = (() => {
  const valores = Array.from({ length: AMOSTRAS }, (_, i) => {
    const x = Math.max(i / (AMOSTRAS - 1), 0.002)
    const t1 = Math.atan(inclinacao(x))
    const t2 = Math.asin(Math.sin(t1) / INDICE_REFRACAO)
    return Math.tan(t1 - t2) * (0.35 + altura(x))
  })
  const maior = Math.max(...valores)
  return valores.map((v) => v / maior)
})()

interface Ponto {
  dentro: number // distância até a borda, positiva dentro da forma
  nx: number // normal da borda, apontando para fora
  ny: number
}

// Distância com sinal até um retângulo arredondado centrado na origem.
function borda(px: number, py: number, meiaL: number, meiaA: number, raio: number): Ponto {
  const qx = Math.abs(px) - (meiaL - raio)
  const qy = Math.abs(py) - (meiaA - raio)
  const sx = Math.sign(px) || 1
  const sy = Math.sign(py) || 1
  if (qx > 0 && qy > 0) {
    const d = Math.hypot(qx, qy)
    return { dentro: raio - d, nx: (qx / d) * sx, ny: (qy / d) * sy }
  }
  if (qx > qy) return { dentro: raio - qx, nx: sx, ny: 0 }
  return { dentro: raio - qy, nx: 0, ny: sy }
}

export interface MapasVidro {
  deslocamento: string // URL (blob:) da imagem
  brilho: string
}

export interface PixelsDosMapas {
  w: number
  h: number
  deslocamento: Uint8ClampedArray
  brilho: Uint8ClampedArray
}

// Cálculo puro dos pixels (sem DOM): roda dentro do Web Worker (mapas.worker.ts).
export function calculaMapas(largura: number, alturaPx: number, raio: number, bisel: number): PixelsDosMapas {
  const w = Math.max(1, Math.round(largura))
  const h = Math.max(1, Math.round(alturaPx))
  const r = Math.min(raio, w / 2, h / 2)
  const b = Math.max(1, Math.min(bisel, r || bisel, h / 2))
  const desl = new Uint8ClampedArray(w * h * 4)
  const brilho = new Uint8ClampedArray(w * h * 4)

  // Luz principal de cima à esquerda; a borda oposta recebe um reflexo mais fraco.
  const lx = -Math.SQRT1_2
  const ly = -Math.SQRT1_2
  const faixaBrilho = Math.max(1.2, b * 0.22)

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const p = borda(x + 0.5 - w / 2, y + 0.5 - h / 2, w / 2, h / 2, r)

      let dx = 0
      let dy = 0
      if (p.dentro > 0 && p.dentro < b) {
        const t = p.dentro / b
        const m = perfil[Math.min(AMOSTRAS - 1, Math.round(t * (AMOSTRAS - 1)))]
        dx = -p.nx * m // amostra o fundo mais para dentro: a borda "puxa" a imagem
        dy = -p.ny * m
      }
      desl[i] = Math.round(128 + dx * 127)
      desl[i + 1] = Math.round(128 + dy * 127)
      desl[i + 2] = 128
      desl[i + 3] = 255

      if (p.dentro > 0 && p.dentro < faixaBrilho * 2) {
        const faixa = Math.max(0, 1 - p.dentro / faixaBrilho)
        const encara = p.nx * lx + p.ny * ly
        const luz = encara > 0 ? encara : -encara * 0.45
        const a = Math.pow(faixa, 1.4) * Math.pow(luz, 1.6)
        brilho[i] = brilho[i + 1] = brilho[i + 2] = 255
        brilho[i + 3] = Math.round(Math.min(1, a) * 235)
      }
    }
  }
  return { w, h, deslocamento: desl, brilho }
}

// Um Worker para todos os vidros da página, criado só quando o primeiro mapa é pedido. O
// laço por pixel e a codificação do PNG ficam fora da thread principal (sem travar o scroll).
let worker: Worker | undefined
let proximoId = 0
const pendentes = new Map<number, (m: { deslocamento: Blob; brilho: Blob }) => void>()

// Cache por tamanho: a cápsula do cabeçalho alterna entre dois tamanhos e não recalcula.
const cache = new Map<string, Promise<MapasVidro>>()
const LIMITE_CACHE = 24

export function pedeMapas(largura: number, alturaPx: number, raio: number, bisel: number): Promise<MapasVidro> {
  const chave = [Math.round(largura), Math.round(alturaPx), Math.round(raio), bisel].join('x')
  const pronto = cache.get(chave)
  if (pronto) return pronto

  if (!worker) {
    worker = new Worker(new URL('./mapas.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e: MessageEvent<{ id: number; deslocamento: Blob; brilho: Blob }>) => {
      pendentes.get(e.data.id)?.(e.data)
      pendentes.delete(e.data.id)
    }
  }
  const id = proximoId++
  const promessa = new Promise<MapasVidro>((resolve) => {
    pendentes.set(id, (m) => resolve({ deslocamento: URL.createObjectURL(m.deslocamento), brilho: URL.createObjectURL(m.brilho) }))
  })
  worker.postMessage({ id, largura, alturaPx, raio, bisel })

  cache.set(chave, promessa)
  if (cache.size > LIMITE_CACHE) {
    const [antiga, mapas] = cache.entries().next().value!
    cache.delete(antiga)
    void mapas.then((m) => {
      URL.revokeObjectURL(m.deslocamento)
      URL.revokeObjectURL(m.brilho)
    })
  }
  return promessa
}

// Só os navegadores Chromium aplicam filtro SVG em backdrop-filter. Safari e Firefox (e o
// Chrome do iOS, que é WebKit) ficam com o vidro desfocado, sem refração.
export function suportaRefracao(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  return /Chrome\/|Edg\//.test(ua) && !/CriOS|FxiOS|Firefox/.test(ua)
}
