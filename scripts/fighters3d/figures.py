"""Tatuagens com figura: bichos, flores, símbolos e rostos inventados."""
import numpy as np

from strokes import canvas


def lion(seed):
    """Cabeça de leão de frente, juba em mechas."""
    def paint(draw, size):
        random, c = np.random.default_rng(seed), size / 2
        for ring, tint in ((0.48, 150), (0.4, 190), (0.32, 120)):
            for turn in np.linspace(0, 2 * np.pi, 46, endpoint=False):
                turn += random.uniform(-0.05, 0.05)
                far, bend = size * ring * random.uniform(0.85, 1.05), random.uniform(-0.16, 0.16)
                path = [(c + np.sin(turn + bend * t) * (size * 0.15 + (far - size * 0.15) * t), c - np.cos(turn + bend * t) * (size * 0.17 + (far - size * 0.17) * t)) for t in np.linspace(0, 1, 7)]
                draw.line(path, fill=int(tint + random.uniform(-25, 25)), width=int(random.uniform(6, 13)))
        draw.polygon([(c - 150, c - 150), (c + 150, c - 150), (c + 120, c + 60), (c + 70, c + 190), (c - 70, c + 190), (c - 120, c + 60)], fill=45)
        for s in (-1, 1):
            draw.polygon([(c + s * 30, c - 30), (c + s * 110, c - 66), (c + s * 104, c - 22), (c + s * 46, c - 6)], fill=245)
            draw.line([(c + s * 34, c - 40), (c + s * 60, c - 120), (c + s * 130, c - 130)], fill=200, width=10)
            draw.line([(c + s * 32, c - 10), (c + s * 46, c + 80)], fill=170, width=14)
            draw.arc([c - (150 if s < 0 else -4), c + 84, c + (150 if s > 0 else 4), c + 168], 0, 180, fill=235, width=10)
        draw.polygon([(c - 52, c + 70), (c + 52, c + 70), (c, c + 112)], fill=250)
        draw.ellipse([c - 50, c + 176, c + 50, c + 250], fill=190)
    return canvas(paint)


def beast(seed):
    """Dragão ou serpente: corpo ondulado com escamas, crista e cabeça."""
    def paint(draw, size):
        random = np.random.default_rng(seed)
        t = np.linspace(0, 1, 90)
        phase = random.uniform(0, 6)
        xs = size * (0.5 + 0.33 * np.sin(t * 7.5 + phase) * (1 - 0.25 * t))
        ys = size * (0.14 + 0.76 * t)
        for x, y, along in zip(xs, ys, t):
            r = size * 0.06 * np.sin(np.pi * (0.25 + 0.72 * along)) + 8
            draw.ellipse([x - r, y - r, x + r, y + r], fill=130, outline=245, width=6)
            draw.line([(x + r, y), (x + r * 1.55, y - r * 0.5)], fill=235, width=8)
        x, y = xs[0], ys[0]
        draw.polygon([(x - 90, y + 20), (x - 60, y - 60), (x + 40, y - 80), (x + 130, y - 10), (x + 50, y + 20), (x + 110, y + 50), (x, y + 74)], fill=170, outline=250)
        draw.ellipse([x + 8, y - 44, x + 36, y - 18], fill=255)
        for s in range(4):
            draw.line([(x - 50, y - 40 + s * 22), (x - 170, y - 90 + s * 48)], fill=230, width=9)
    return canvas(paint)


def wings(seed):
    """Asas abertas com emblema no centro."""
    def paint(draw, size):
        c = size / 2
        for s in (-1, 1):
            for feather in range(11):
                far = 0.47 - feather * 0.026
                y = c - 130 + feather * 30
                draw.polygon([(c + s * 50, y), (c + s * size * far, y - 150 + feather * 24), (c + s * size * (far - 0.05), y - 100 + feather * 24), (c + s * 50, y + 26)], fill=90 + feather % 2 * 60, outline=245)
        draw.polygon([(c, c - 190), (c + 74, c - 90), (c + 46, c + 170), (c, c + 260), (c - 46, c + 170), (c - 74, c - 90)], fill=150, outline=250)
    return canvas(paint)


def skull(seed):
    def paint(draw, size):
        c = size / 2
        draw.ellipse([c - 250, c - 330, c + 250, c + 130], fill=70, outline=245, width=14)
        draw.polygon([(c - 150, c + 70), (c + 150, c + 70), (c + 120, c + 270), (c - 120, c + 270)], fill=80, outline=245)
        for s in (-1, 1):
            draw.ellipse([c + s * 110 - 74, c - 110, c + s * 110 + 74, c + 30], fill=250)
        draw.polygon([(c, c + 20), (c - 40, c + 100), (c + 40, c + 100)], fill=250)
        for x in range(-100, 101, 40):
            draw.line([(c + x, c + 150), (c + x, c + 262)], fill=240, width=9)
    return canvas(paint)


def rose(seed):
    def paint(draw, size):
        random, c = np.random.default_rng(seed), size / 2
        for ring in range(7, 0, -1):
            for turn in np.linspace(0, 2 * np.pi, 5, endpoint=False) + ring * 0.7:
                r, far = ring * 34, ring * 30
                x, y = c + np.cos(turn) * far, c + np.sin(turn) * far
                draw.ellipse([x - r, y - r, x + r, y + r], fill=int(60 + random.uniform(0, 110)), outline=245, width=8)
        for turn in (0.5, 2.4, 4.4):
            x, y = c + np.cos(turn) * 380, c + np.sin(turn) * 380
            draw.polygon([(c + np.cos(turn) * 240, c + np.sin(turn) * 240), (x - 70, y + 20), (x + np.cos(turn) * 90, y + np.sin(turn) * 90), (x + 50, y - 60)], fill=150, outline=245)
    return canvas(paint)


def sun(seed):
    def paint(draw, size):
        c = size / 2
        for turn in np.linspace(0, 2 * np.pi, 16, endpoint=False):
            far = size * (0.46 if int(round(turn * 8 / np.pi)) % 2 else 0.36)
            side = 0.13
            draw.polygon([(c + np.cos(turn - side) * size * 0.2, c + np.sin(turn - side) * size * 0.2), (c + np.cos(turn) * far, c + np.sin(turn) * far), (c + np.cos(turn + side) * size * 0.2, c + np.sin(turn + side) * size * 0.2)], fill=225)
        for r in (0.18, 0.13, 0.07):
            draw.ellipse([c - size * r, c - size * r, c + size * r, c + size * r], outline=245, width=13)
    return canvas(paint)


def feather(seed):
    def paint(draw, size):
        c = size / 2
        for t in np.linspace(0, 1, 60):
            y, w = size * (0.08 + 0.72 * t), size * 0.2 * np.sin(np.pi * (0.12 + 0.82 * t))
            for s in (-1, 1):
                draw.line([(c, y + 30), (c + s * w, y - 40)], fill=170, width=7)
        draw.line([(c, size * 0.05), (c + 12, size * 0.97)], fill=250, width=12)
    return canvas(paint)


def cross(seed):
    def paint(draw, size):
        c = size / 2
        draw.rectangle([c - 46, size * 0.08, c + 46, size * 0.92], fill=225)
        draw.rectangle([size * 0.2, size * 0.28, size * 0.8, size * 0.28 + 92], fill=225)
    return canvas(paint)


def glyphs(seed):
    """Símbolos inventados com cara de pincel, em coluna."""
    def paint(draw, size):
        random = np.random.default_rng(seed)
        for row in range(3):
            top, tall = size * (0.03 + row / 3), size * 0.28
            left, wide = size * 0.24, size * 0.52
            spot = lambda x, y: (left + wide * x, top + tall * y)
            for y in np.sort(random.choice([0.12, 0.3, 0.48, 0.66], 3, replace=False)):
                draw.line([spot(random.uniform(0, 0.15), y + 0.03), spot(random.uniform(0.85, 1), y)], fill=245, width=34)
            draw.line([spot(0.5, 0), spot(0.5 + random.uniform(-0.06, 0.06), 0.72)], fill=245, width=36)
            draw.line([spot(0.46, 0.5), spot(0.28, 0.8), spot(0.02, 0.98)], fill=245, width=34, joint='curve')
            draw.line([spot(0.54, 0.5), spot(0.74, 0.8), spot(0.98, 0.96)], fill=245, width=38, joint='curve')
    return canvas(paint)


def bird(seed):
    """Andorinha de asas abertas."""
    def paint(draw, size):
        at = lambda *points: [(size * x, size * y) for x, y in points]
        draw.polygon(at((0.5, 0.3), (0.62, 0.45), (0.56, 0.68), (0.44, 0.68), (0.38, 0.45)), fill=200)
        for s in (-1, 1):
            draw.polygon(at((0.5 + s * 0.08, 0.42), (0.5 + s * 0.3, 0.16), (0.5 + s * 0.46, 0.3), (0.5 + s * 0.3, 0.42), (0.5 + s * 0.24, 0.56), (0.5 + s * 0.07, 0.6)), fill=225)
            draw.polygon(at((0.5, 0.62), (0.5 + s * 0.17, 0.95), (0.5 + s * 0.05, 0.78)), fill=225)
    return canvas(paint)


def star(seed):
    def paint(draw, size):
        turn = np.arange(10) * np.pi / 5 - np.pi / 2
        draw.polygon([(size / 2 + np.cos(a) * size * r, size / 2 + np.sin(a) * size * r) for a, r in zip(turn, [0.46, 0.19] * 5)], fill=230)
    return canvas(paint)


def portraits(seed):
    """Três rostos sombreados, inventados."""
    def paint(draw, size):
        for order, c in enumerate((0.18, 0.5, 0.82)):
            x, y = size * c, size * (0.52 - 0.06 * (order == 1))
            draw.ellipse([x - 165, y - 330, x + 165, y + 250], fill=(215, 110, 200)[order])
            draw.ellipse([x - 112, y - 210, x + 112, y + 230], fill=70)
            for s in (-1, 1):
                draw.ellipse([x + s * 46 - 27, y - 62, x + s * 46 + 27, y - 28], fill=235)
                draw.line([(x + s * 20, y - 96), (x + s * 84, y - 100)], fill=215, width=13)
                draw.line([(x + s * 24, y + 62), (x + s * 60, y + 130)], fill=165, width=11)
            draw.line([(x, y - 30), (x + 14, y + 44), (x - 18, y + 48)], fill=190, width=12)
            draw.arc([x - 58, y + 56, x + 58, y + 132], 10, 170, fill=235, width=16)
            if order == 1:
                draw.ellipse([x - 70, y + 120, x + 70, y + 236], fill=170)
    return np.maximum(canvas(paint, 5) * 0.9, canvas(paint, 1) * 0.6)
