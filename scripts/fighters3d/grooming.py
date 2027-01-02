"""Cabelo, barba e sobrancelha de cada atleta, desenhados no mapa de textura da cabeça."""
import numpy as np

from atlas import band
from masks import smooth

HAIR = {'line': 0.62, 'recede': 0.0, 'peak': 0.0, 'fade': -0.2, 'sides': 1.0, 'cover': 1.0, 'nape': -0.72, 'burns': -0.22, 'rows': 0}
BEARD = {'full': 0.0, 'side': None, 'moustache': None, 'goatee': None, 'cheek': 0.0, 'neck': 0.0, 'patch': None, 'width': 0.36}
BROW = {'thick': 1.0, 'cover': 1.0, 'angle': 0.0, 'long': 1.0, 'mono': 0.0}


def paint_grooming(atlas, hair=None, beard=None, brow=None):
    """Imagem RGB: cabelo (R), barba (G) e sobrancelha (B)."""
    hair, beard, brow = HAIR | (hair or {}), BEARD | (beard or {}), BROW | (brow or {})
    x, y, z = np.abs(atlas['hx']), atlas['hy'], atlas['hz']
    head = atlas.inside * (atlas['head'] > 0.5) * (1 - np.clip(atlas['ear'] * 1.6, 0, 1))
    rough = 0.022 * atlas.grain
    front = hair['line'] + 0.07
    # Da nuca para trás da orelha, costeleta na frente dela, têmpora e testa.
    line = np.interp(z, [-1.9, -1.3, -1.12, -0.74, -0.58, -0.51, -0.42, -0.24, 0.1],
                     [hair['nape'], hair['nape'] + 0.17, -0.3, hair['burns'], hair['burns'], 0.15, front - 0.2, front - 0.05, front])
    line = line + hair['recede'] * band(0.3, 0.75, 0.12, x) * smooth(-0.75, -0.2, z) - hair['peak'] * (1 - smooth(0.0, 0.2, x)) * smooth(-0.3, 0, z) + rough
    sides = 0.4 + 0.6 * hair['sides']
    density = sides + (1 - sides) * smooth(hair['fade'] - 0.28, hair['fade'] + 0.16, y)
    scalp = smooth(-0.05, 0.09, y - line) * density * hair['cover']

    if hair['rows']:
        # Tranças rentes: fileiras da testa à nuca, com o couro cabeludo aparecendo entre elas.
        scalp = scalp * (0.35 + 0.65 * smooth(-0.5, 0.1, np.cos(atlas['hx'] * np.pi * hair['rows'])))

    full = beard['full']
    part = lambda name: full if beard[name] is None else beard[name]
    # Sobe da boca para a orelha em diagonal.
    cheek = np.interp(x, [0.3, 0.42, 0.54, 0.63, 0.69, 0.735], [-0.88, -0.86, -0.75, -0.55, -0.25, 0.1]) + beard['cheek'] + rough * 1.4
    floor = np.interp(z, [-1.1, -0.8, -0.45, 0.0], [-0.72, -1.0, -1.42, -1.56]) + beard['neck']
    jaw = smooth(-0.05, 0.11, cheek - y) * smooth(-0.98, -0.84, z) * smooth(-0.1, 0.06, y - floor)
    middle = 1 - smooth(beard['width'] - 0.06, beard['width'] + 0.06, x)
    low = smooth(-0.03, 0.05, -0.86 - y) * smooth(-0.35, -0.15, z)
    above = band(-0.72, -0.575, 0.035, y + 0.3 * x * x) * (1 - smooth(0.3, 0.42, x)) * smooth(-0.15, 0, z)
    around = band(0.29, 0.39, 0.05, x) * band(-1.0, -0.7, 0.06, y) * smooth(-0.2, 0, z)
    face = np.maximum.reduce([
        jaw * (1 - middle * smooth(-0.3, -0.1, z)) * part('side'),
        np.maximum(jaw, smooth(-0.1, 0.06, y - floor) * middle) * middle * low * part('goatee'),
        above * part('moustache'),
        around * np.minimum(part('moustache'), part('goatee')),
        (1 - smooth(0.05, 0.1, x)) * band(-1.0, -0.87, 0.03, y) * smooth(-0.1, 0, z) * part('patch'),
    ])
    lips = (x / 0.29) ** 2 + ((y + 0.775) / 0.1) ** 2
    face = face * smooth(0.9, 1.25, np.where(z > -0.15, lips, 9))

    height = 0.19 + 0.05 * smooth(0.2, 0.42, x) - 0.06 * smooth(0.42, 0.62, x) + brow['angle'] * (x - 0.3)
    half = 0.042 * brow['thick'] * (1 - 0.45 * smooth(0.35, 0.6, x))
    start = 0.13 * (1 - brow['mono'])
    hairs = (1 - smooth(half * 0.55, half * 1.35, np.abs(y - height))) * smooth(start - 0.05, start + 0.05, x) * (1 - smooth(0.52 * brow['long'], 0.62 * brow['long'], x))
    hairs = hairs * (z > -0.5) * brow['cover']
    return (np.stack([scalp, face, hairs], 2) * head[:, :, None] * 255).clip(0, 255).astype(np.uint8)
