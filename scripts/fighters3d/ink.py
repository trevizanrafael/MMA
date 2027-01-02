"""Tatuagens: cada desenho é projetado no peito, nas costas, no pescoço ou enrolado num membro."""
import numpy as np

from atlas import band
from masks import smooth
from motifs import MOTIFS

BLACK = (38, 46, 50)


def paint_ink(atlas, tattoos):
    """Imagem que multiplica a pele: branco onde não há tinta."""
    skin = np.ones((*atlas.inside.shape, 3))
    for order, tattoo in enumerate(tattoos):
        amount = place(atlas, tattoo, order * 17 + 3)
        color = np.array(tattoo.get('color', BLACK)) / 255
        skin *= 1 - amount[:, :, None] * (1 - color)
    return (skin * 255).clip(0, 255).astype(np.uint8)


def place(atlas, tattoo, seed):
    """`at`: onde. `box`: esquerda, topo, direita e fundo do desenho, na medida da região."""
    left, top, right, bottom = tattoo['box']
    zone = tattoo['at']
    if zone in ('front', 'back'):
        # Medida em decímetros a partir da base do pescoço; x positivo é o lado esquerdo do atleta.
        u, v = atlas['x'], atlas.at['neck'][1] - atlas['y']
        arms = np.maximum(atlas['fore_l.w'], atlas['fore_r.w']) + np.maximum(atlas['upper_l.w'] * smooth(0.28, 0.42, atlas['upper_l.v']), atlas['upper_r.w'] * smooth(0.28, 0.42, atlas['upper_r.v']))
        depth = atlas['z'] - atlas.at['neck'][2]
        valid = atlas.inside * (1 - np.clip(arms * 1.5, 0, 1)) * smooth(-0.15, 0.15, depth - 0.1 if zone == 'front' else -depth)
        if zone == 'back':
            u, left, right = -u, -right, -left
    elif zone in ('neck', 'face'):
        u, v = atlas['hx'], -atlas['hy']
        valid = atlas.inside * (atlas['hz'] > (-0.9 if zone == 'neck' else -0.6)) * (np.abs(atlas['hx']) < 1.2) * (1 - np.clip(atlas['ear'] * 1.6, 0, 1))
    else:
        u, v, inside = atlas.limb(zone)
        valid = inside * 1.0
        if right > 1:
            u = np.where(u < left, u + 1, u)
    art = MOTIFS[tattoo['art']](tattoo.get('seed', seed))
    repeat_x, repeat_y = tattoo.get('repeat', (1, 1))
    across, along = (u - left) / (right - left), (v - top) / (bottom - top)
    columns = ((across * repeat_x) % 1 * (art.shape[1] - 1)).clip(0, art.shape[1] - 1)
    rows = ((along * repeat_y) % 1 * (art.shape[0] - 1)).clip(0, art.shape[0] - 1)
    edge = tattoo.get('edge', 0.015)
    wraps = zone not in ('front', 'back', 'neck', 'face') and right - left >= 1
    window = band(0, 1, edge, along) * (1 if wraps else band(0, 1, edge, across))
    if tattoo.get('round'):
        window = window * (1 - smooth(0.42, 0.5, np.hypot(across - 0.5, along - 0.5)))
    return art[rows.astype(int), columns.astype(int)] * window * valid * tattoo.get('ink', 0.94)
