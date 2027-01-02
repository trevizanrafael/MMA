"""Onde cada ponto do mapa de textura fica no corpo, para desenhar direto em cima dele."""
import numpy as np
from PIL import Image

from masks import fill, smooth
from rig import NAMES

SIZE = 1024


class Atlas:
    """Coordenadas do corpo por pixel. Cabeça: olho na altura 0 e topo perto de 1,2. Membros: 0 na raiz, 1 no fim do osso."""

    def __init__(self, core, faces, uvs, texco, joints, skin):
        at = {name: joints[NAMES.index(name)] for name in NAMES}
        weight = lambda *bones: skin[:, [NAMES.index(bone) for bone in bones]].sum(1)
        eyes = core[14598:14670].mean(0)
        unit = (core[:13380, 1].max() - eyes[1]) / 1.2
        head = (core - eyes) / unit
        ears = 1 - smooth(0.85, 1.1, np.hypot((head[:, 2] + 0.9 - 0.12 * head[:, 1]) / 0.2, (head[:, 1] + 0.23) / 0.4)) 
        layers = {'x': core[:, 0], 'y': core[:, 1], 'z': core[:, 2], 'hx': core[:, 0] / unit, 'hy': head[:, 1], 'hz': head[:, 2],
                  'ear': ears, 'head': (core[:, 1] > at['neck'][1]).astype(float)}
        for side in 'lr':
            for limb, (start, end, bones) in {
                'upper': (f'upperarm_{side}', f'forearm_{side}', (f'upperarm_{side}', f'clavicle_{side}')),
                'fore': (f'forearm_{side}', f'hand_{side}', (f'forearm_{side}', f'hand_{side}')),
                'thigh': (f'thigh_{side}', f'calf_{side}', (f'thigh_{side}',)),
                'calf': (f'calf_{side}', f'foot_{side}', (f'calf_{side}',)),
            }.items():
                along, sine, cosine = around(core, at[start], at[end], 1 if side == 'l' else -1)
                name = f'{limb}_{side}'
                layers |= {f'{name}.v': along, f'{name}.s': sine, f'{name}.c': cosine, f'{name}.w': weight(*bones)}
        names = list(layers)
        table = np.stack([layers[name] for name in names], 1)
        image = np.full((SIZE, SIZE, len(names)), np.nan)
        for quad, corner in zip(faces, uvs):
            spot = texco[corner] * [SIZE, -SIZE] + [0, SIZE]
            for pick in ((0, 1, 2), (0, 2, 3)):
                fill(image, spot[list(pick)], table[quad[list(pick)]])
        self.inside = ~np.isnan(image[:, :, 0])
        self.layers = dict(zip(names, np.nan_to_num(image, nan=-99).transpose(2, 0, 1)))
        self.at = at
        soft = Image.fromarray(np.random.default_rng(5).normal(0, 60, (SIZE // 2, SIZE // 2)).clip(-127, 127).astype(np.int8).view(np.uint8) ^ 128)
        grain = np.asarray(soft.resize((SIZE, SIZE), Image.BICUBIC)).astype(float) - 128
        self.grain = grain / grain.std()

    def __getitem__(self, name):
        return self.layers[name]

    def limb(self, name):
        """Posição em volta do membro (0 fora, 0,25 na frente, 0,5 dentro e 0,75 atrás) e ao longo dele."""
        turn = np.arctan2(self[f'{name}.s'], self[f'{name}.c']) / (2 * np.pi)
        return turn % 1, self[f'{name}.v'], self.inside & (self[f'{name}.w'] > 0.35)


def around(points, start, end, side):
    bone = end - start
    size = np.linalg.norm(bone)
    bone = bone / size
    away = points - start
    along = away @ bone
    flat = away - along[:, None] * bone
    outside = np.array([side, 0.0, 0.0])
    outside = outside - bone * (outside @ bone)
    outside /= np.linalg.norm(outside)
    front = np.cross(bone, outside) * side
    return along / size, flat @ front, flat @ outside


def band(low, high, soft, value):
    return smooth(low - soft, low + soft, value) * (1 - smooth(high - soft, high + soft, value))
