"""Máscaras pintadas no mapa de textura: couro cabeludo (R), barba (G) e sobrancelha (B)."""
import numpy as np

from rig import NAMES

SIZE = 1024


def smooth(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def paint_masks(coords, faces, uvs, texco, targets, joints):
    count = len(coords)
    ears = np.zeros(count, bool)
    for side in 'lr':
        ears[targets[f'targets/ears/{side}-ear-scale-incr.index']] = True
    eyes = coords[14598:14670].mean(0)
    top = coords[:13380, 1].max()
    unit = (top - eyes[1]) / 1.2  # altura do olho ao topo, para os dois corpos
    x, y, z = np.abs(coords[:, 0]) / unit, (coords[:, 1] - eyes[1]) / unit, (coords[:, 2] - eyes[2]) / unit
    head = coords[:, 1] > joints[NAMES.index('neck')][1]
    # A linha do cabelo desce da testa para as costeletas e para a nuca.
    line = np.interp(z, [-1.9, -1.3, -0.95, -0.72, -0.5, -0.1, 0.1], [-0.72, -0.62, -0.3, -0.1, 0.42, 0.66, 0.72])
    line = line + 0.1 * smooth(0.35, 0.6, x) * smooth(-0.5, -0.1, z)
    scalp = smooth(-0.05, 0.1, y - line) * head * ~ears
    cheek = np.interp(z, [-0.95, -0.6, -0.2, 0.2], [-0.25, -0.5, -0.62, -0.5])
    beard = smooth(-0.04, 0.14, cheek - y) * smooth(-1.05, -0.8, z) * smooth(-1.75, -1.35, y) * head * ~ears
    lips = ((x / 0.27) ** 2 + ((y + 0.77) / 0.105) ** 2 < 1) & (z > -0.1)
    beard = beard * ~lips
    brow_line = 0.19 + 0.05 * smooth(0.2, 0.42, x) - 0.06 * smooth(0.42, 0.62, x)
    brow = (1 - smooth(0.02, 0.065, np.abs(y - brow_line))) * smooth(0.08, 0.16, x) * (1 - smooth(0.5, 0.64, x)) * (z > -0.5) * head
    values = np.stack([scalp, beard, brow], 1) * 255
    image = np.zeros((SIZE, SIZE, 3))
    for quad, corner in zip(faces, uvs):
        if values[quad].max() < 1:
            continue
        spot = texco[corner] * [SIZE, -SIZE] + [0, SIZE]
        for pick in ((0, 1, 2), (0, 2, 3)):
            fill(image, spot[list(pick)], values[quad[list(pick)]])
    return image.clip(0, 255).astype(np.uint8)


def fill(image, points, values):
    low = np.maximum(np.floor(points.min(0)).astype(int) - 1, 0)
    high = np.minimum(np.ceil(points.max(0)).astype(int) + 2, SIZE)
    xs, ys = np.meshgrid(np.arange(low[0], high[0]), np.arange(low[1], high[1]))
    (ax, ay), (bx, by), (cx, cy) = points
    area = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
    if abs(area) < 1e-9:
        return
    u = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / area
    v = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / area
    w = 1 - u - v
    inside = (u > -0.08) & (v > -0.08) & (w > -0.08)
    image[ys[inside], xs[inside]] = u[inside, None] * values[0] + v[inside, None] * values[1] + w[inside, None] * values[2]
