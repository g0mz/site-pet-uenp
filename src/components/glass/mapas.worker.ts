/// <reference lib="webworker" />
// Calcula os mapas do vidro líquido fora da thread principal e devolve PNGs prontos.
import { calculaMapas } from './mapas'

interface Pedido {
  id: number
  largura: number
  alturaPx: number
  raio: number
  bisel: number
}

const png = (dados: Uint8ClampedArray<ArrayBuffer>, w: number, h: number): Promise<Blob> => {
  const tela = new OffscreenCanvas(w, h)
  tela.getContext('2d')!.putImageData(new ImageData(dados, w, h), 0, 0)
  return tela.convertToBlob({ type: 'image/png' })
}

self.onmessage = async (e: MessageEvent<Pedido>) => {
  const { id, largura, alturaPx, raio, bisel } = e.data
  const m = calculaMapas(largura, alturaPx, raio, bisel)
  const [deslocamento, brilho] = await Promise.all([png(m.deslocamento as Uint8ClampedArray<ArrayBuffer>, m.w, m.h), png(m.brilho as Uint8ClampedArray<ArrayBuffer>, m.w, m.h)])
  self.postMessage({ id, deslocamento, brilho })
}
