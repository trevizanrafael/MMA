"""Desenhos originais para as tatuagens, em tinta de 0 a 1. Lembram o estilo de cada uma, sem copiar a arte de ninguém."""
import numpy as np

from figures import beast, bird, cross, feather, glyphs, lion, portraits, rose, skull, star, sun, wings
from strokes import SIDE, canvas, lines, noise, petals


def solid(seed):
    return np.ones((SIDE, SIDE)) * 0.95


def sleeve(seed):
    """Braço fechado: manchas de sombra, contornos e respiros de pele."""
    field = noise(seed, 5) + 0.35 * noise(seed + 1, 14)
    shade = np.clip(0.5 + 1.3 * noise(seed + 2, 7), 0, 1) * 0.55
    dark = np.clip((noise(seed + 3, 6) - 0.28) * 9, 0, 1) * 0.9
    return np.maximum.reduce([shade * (field > -0.25), lines(field, 7, 0.1) * 0.9, dark])


def waves(seed):
    """Ondas e nuvens em camadas, no espírito da tatuagem japonesa."""
    y, x = np.mgrid[0:SIDE, 0:SIDE] / SIDE
    swirl = np.hypot((x * 4 + 0.25 * noise(seed, 4) * 4) % 1 - 0.5, (y * 5 + noise(seed + 1, 4)) % 1 - 0.5)
    rings = lines(swirl, 5, 0.17) * (swirl < 0.52)
    back = np.clip((noise(seed + 2, 5) + 0.12) * 8, 0, 1) * 0.88
    flowers = petals(x * 3 + 0.3, y * 4 + 0.1, 5)
    return np.where(flowers > 0, flowers * 0.5, np.maximum(rings * 0.9, back * (swirl > 0.44)))


def polynesian(seed):
    """Faixas de triângulos, pontas de lança e linhas cheias."""
    def paint(draw, size):
        random = np.random.default_rng(seed)
        y = 0
        while y < size:
            tall = int(random.choice([46, 70, 100, 130]))
            kind, step = random.integers(4), int(random.choice([64, 128]))
            draw.rectangle([0, y, size, y + 10], fill=235)
            for x in range(0, size, step):
                if kind == 0:
                    draw.polygon([(x, y + tall), (x + step / 2, y + 16), (x + step, y + tall)], fill=240)
                elif kind == 1:
                    draw.polygon([(x, y + 18), (x + step, y + 18), (x + step / 2, y + tall - 8)], outline=240, width=9)
                    draw.ellipse([x + step * 0.38, y + tall * 0.3, x + step * 0.62, y + tall * 0.6], fill=230)
                elif kind == 2:
                    draw.rectangle([x, y + 18, x + step * 0.55, y + tall], fill=238)
                else:
                    for row in range(3):
                        draw.line([(x, y + 22 + row * tall / 4), (x + step / 2, y + 40 + row * tall / 4), (x + step, y + 22 + row * tall / 4)], fill=235, width=10)
            y += tall + 8
    return canvas(paint)


def script(seed):
    """Letra corrida ilegível de propósito."""
    def paint(draw, size):
        random = np.random.default_rng(seed)
        for row in range(3):
            base, x = size * (0.28 + 0.25 * row), size * random.uniform(0.06, 0.16)
            points = []
            while x < size * random.uniform(0.84, 0.95):
                tall = random.choice([36, 42, 90, 110])
                for turn in np.linspace(0, 2 * np.pi, 9):
                    points.append((x + 26 * np.sin(turn) + turn * 7, base - tall * (1 - np.cos(turn)) / 2))
                x += 48
            draw.line(points, fill=245, width=11, joint='curve')
    return canvas(paint)


def motto(seed):
    """Lema em letra grande e enfeitada, também ilegível."""
    def paint(draw, size):
        random = np.random.default_rng(seed)
        base, points = size * 0.62, []
        for x in np.linspace(size * 0.07, size * 0.9, 15):
            tall, wide = size * random.choice([0.2, 0.24, 0.42, 0.48]), size * 0.024
            points += [(x + wide * np.sin(turn) + turn * wide * 0.36, base - tall * (1 - np.cos(turn)) / 2) for turn in np.linspace(0, 2 * np.pi, 11)]
        draw.line(points, fill=250, width=17, joint='curve')
        for low, bend in ((0.76, 0.07), (0.84, 0.1)):
            draw.line([(size * t, size * (low + bend * np.sin(t * 2 * np.pi))) for t in np.linspace(0.08, 0.92, 30)], fill=225, width=11, joint='curve')
    return canvas(paint)


def letters(seed):
    """Letreiro alto e estreito em duas linhas, sem palavra nenhuma."""
    def paint(draw, size):
        random = np.random.default_rng(seed)
        for row in range(2):
            x, top, tall = size * 0.03, size * (0.06 + 0.48 * row), size * 0.38
            while x < size * 0.95:
                wide = size * random.uniform(0.035, 0.055)
                draw.line([(x, top), (x, top + tall)], fill=240, width=15)
                kind = random.integers(5)
                if kind < 3:
                    draw.line([(x + wide, top), (x + wide, top + tall)], fill=240, width=15)
                if kind != 2:
                    draw.line([(x, top + tall * (kind * 0.25)), (x + wide, top + tall * (0.1 + kind * 0.2))], fill=240, width=15)
                draw.line([(x, top + tall * 0.95), (x + wide, top + tall * (0.5 if kind == 4 else 0.95))], fill=240, width=13)
                x += wide + size * 0.032
    return canvas(paint)


def scene(seed):
    """Paisagem ou retrato em sombreado, que de longe vira mancha com detalhe."""
    tone = np.clip(0.42 + 0.9 * noise(seed, 6) + 0.5 * noise(seed + 1, 18), 0, 1) * 0.72
    return np.maximum(tone, lines(noise(seed + 2, 9), 5, 0.06) * 0.8)


def fuzz(seed):
    """Pelos do corpo: riscos finos e espaçados."""
    def paint(draw, size):
        random = np.random.default_rng(seed)
        for _ in range(2600):
            x, y = random.uniform(0, size, 2)
            lean = random.normal(0, 9) + (size / 2 - x) * 0.02
            draw.line([(x, y), (x + lean, y + random.uniform(12, 30))], fill=int(random.uniform(90, 200)), width=3)
    return canvas(paint, 0.5)


def abdomen(seed):
    """Linhas da barriga definida: centro, gomos, borda do reto e serrátil."""
    def paint(draw, size):
        c = size / 2
        draw.line([(c, size * 0.04), (c, size * 0.86)], fill=210, width=16)
        for s in (-1, 1):
            edge = [(c + s * size * x, size * y) for x, y in ((0.2, 0.02), (0.25, 0.2), (0.25, 0.5), (0.21, 0.75), (0.12, 0.98))]
            draw.line(edge, fill=190, width=22, joint='curve')
            for y, lean in ((0.17, -0.03), (0.34, -0.015), (0.52, 0.0)):
                draw.line([(c + s * 12, size * y), (c + s * size * 0.13, size * (y + lean)), (c + s * size * 0.235, size * (y + lean + 0.02))], fill=200, width=18, joint='curve')
            for step in range(4):
                x, y = 0.3 + 0.035 * step, 0.2 - 0.055 * step + 0.02
                draw.line([(c + s * size * x, size * (y + 0.02)), (c + s * size * (x + 0.08), size * (y - 0.045)), (c + s * size * (x + 0.12), size * (y - 0.02))], fill=150, width=16, joint='curve')
            draw.line([(c + s * size * 0.36, size * 0.72), (c + s * size * 0.24, size * 0.84), (c + s * size * 0.12, size * 0.99)], fill=190, width=22, joint='curve')
    soft = canvas(paint, 13)
    # Sulco irregular: desenho reto demais parece riscado na pele.
    return soft * np.clip(0.75 + 0.9 * noise(seed, 9), 0.25, 1)


MOTIFS = {item.__name__: item for item in (
    solid, sleeve, waves, polynesian, script, motto, letters, scene, fuzz, abdomen,
    lion, beast, wings, skull, rose, sun, feather, cross, glyphs, bird, star, portraits,
)}
