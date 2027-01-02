"""Ferramentas de desenho das tatuagens: ruído que emenda, linhas e traço limpo."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SIDE = 512


def noise(seed, scale, size=SIDE):
    """Ruído suave que emenda nas bordas."""
    random = np.random.default_rng(seed)
    wave = np.fft.fftfreq(size) * size
    power = np.exp(-(wave[:, None] ** 2 + wave[None] ** 2) / (2 * scale ** 2))
    field = np.fft.ifft2(np.fft.fft2(random.normal(size=(size, size))) * power).real
    return field / np.abs(field).max()


def lines(field, count, width):
    return np.clip((width - np.abs((field * count) % 1 - 0.5)) / 0.05 + 0.5, 0, 1)


def canvas(paint, blur=0.8):
    """Desenha com o dobro do tamanho e reduz, para o traço sair limpo."""
    image = Image.new('L', (SIDE * 2, SIDE * 2), 0)
    paint(ImageDraw.Draw(image), SIDE * 2)
    return np.asarray(image.filter(ImageFilter.GaussianBlur(blur)).resize((SIDE, SIDE), Image.LANCZOS)) / 255


def petals(x, y, count):
    u, v = x % 1 - 0.5, y % 1 - 0.5
    radius, turn = np.hypot(u, v), np.arctan2(v, u)
    edge = 0.24 + 0.08 * np.abs(np.cos(turn * count / 2))
    return np.where(radius < edge, 0.25 + 0.75 * (np.abs(radius - edge) < 0.025) + 0.5 * (radius < 0.06), 0).clip(0, 1)
