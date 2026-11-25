"""Gera as figurinhas da hero: limpa o contorno, desenha borda branca e sombra dura.

Uso (na raiz do projeto): python -I material/personagens/figurinhas.py material/personagens public/personagens
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

origem, destino = sys.argv[1], sys.argv[2]

# (id, altura alvo em px). Dona Benta e Tia Nastácia ficam no tamanho nativo (são pequenas).
ALVOS = [('emilia', 640), ('narizinho', 640), ('pedrinho', 640), ('visconde', 640), ('cuca', 640),
         ('dona-benta', None), ('tia-nastacia', None)]
TINTA = (20, 33, 61)


def limpa(alpha: np.ndarray) -> np.ndarray:
    """Mantém só a silhueta principal e apaga a sujeira semitransparente em volta."""
    nucleo = alpha > 110
    rotulos, n = ndimage.label(nucleo, structure=np.ones((3, 3)))
    if n == 0:
        return alpha
    tamanhos = ndimage.sum(nucleo, rotulos, range(1, n + 1))
    principal = rotulos == (int(np.argmax(tamanhos)) + 1)
    # Partes grandes soltas (um braço separado por 1px, por exemplo) também ficam.
    for i, t in enumerate(tamanhos, start=1):
        if t > 0.02 * tamanhos.max():
            principal |= rotulos == i
    perto = ndimage.binary_dilation(principal, iterations=2)
    limpo = alpha.astype(np.float32) * perto
    limpo[limpo < 24] = 0
    return limpo.astype(np.uint8)


resultado = {}
for pid, altura in ALVOS:
    im = Image.open(os.path.join(origem, f'{pid}.png')).convert('RGBA')
    if altura and im.height > altura:
        im = im.resize((round(im.width * altura / im.height), altura), Image.LANCZOS)
    rgba = np.array(im)
    rgba[:, :, 3] = limpa(rgba[:, :, 3])

    h, w = rgba.shape[:2]
    # Borda e sombra proporcionais ao tamanho em que a imagem aparece na tela (~3px e ~6px).
    borda = 12 if h >= 600 else 9
    sombra = borda * 2
    pad = borda + 3
    H, W = h + 2 * pad + sombra, w + 2 * pad

    personagem = np.zeros((H, W, 4), np.uint8)
    personagem[pad:pad + h, pad:pad + w] = rgba
    silhueta = personagem[:, :, 3] > 40
    dist = ndimage.distance_transform_edt(~silhueta)
    a_borda = np.clip(borda + 0.5 - dist, 0, 1)  # borda com antisserrilhado

    branco = np.zeros((H, W, 4), np.float32)
    branco[:, :, :3] = 255
    branco[:, :, 3] = a_borda * 255
    sombra_img = np.zeros((H, W, 4), np.float32)
    sombra_img[:, :, :3] = TINTA
    sombra_img[sombra:, :, 3] = a_borda[:-sombra] * 255 * 0.25

    tela = Image.fromarray(sombra_img.astype(np.uint8), 'RGBA')
    tela.alpha_composite(Image.fromarray(branco.astype(np.uint8), 'RGBA'))
    tela.alpha_composite(Image.fromarray(personagem, 'RGBA'))

    linhas = np.where(a_borda.max(axis=1) > 0.5)[0]
    pe = (linhas.max() + 1) / H  # onde o pé (base da borda branca) encosta no tracejado
    tela.save(os.path.join(destino, f'{pid}.webp'), 'WEBP', quality=90, method=6)
    resultado[pid] = {'altura': H, 'largura': W, 'pe': round(float(pe), 4), 'kb': os.path.getsize(os.path.join(destino, f'{pid}.webp')) // 1024}

print(json.dumps(resultado, indent=1))
