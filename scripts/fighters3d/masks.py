"""Preenchimento de triângulos no mapa de textura."""
import numpy as np


def smooth(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def fill(image, points, values):
    low = np.maximum(np.floor(points.min(0)).astype(int) - 1, 0)
    high = np.minimum(np.ceil(points.max(0)).astype(int) + 2, image.shape[0])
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
