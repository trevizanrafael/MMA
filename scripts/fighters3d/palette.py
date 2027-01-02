"""Cores e cortes que se repetem entre os atletas."""
BLACK, DARK, BROWN = (20, 17, 16), (38, 28, 22), (72, 48, 32)
# Cabeça raspada: a raiz aparece acinzentada por baixo da pele.
SHAVED = (74, 68, 68)
LIGHT_BROWN, SANDY, BLOND, PLATINUM = (112, 80, 54), (150, 116, 78), (196, 158, 102), (226, 206, 164)
AUBURN, RED = (104, 50, 28), (150, 26, 38)
BLUE_EYES, GREEN_EYES, HAZEL, GRAY_EYES = '#6f93ad', '#7d8a5c', '#8a6a3c', '#8796a0'
RED_INK = (168, 52, 40)


def fur(top, side, beard=0.0, chin=None, curl=0.0):
    return {'top': top, 'side': side, 'beard': beard, 'chin': beard if chin is None else chin, 'curl': curl}


def ink(at, art, box, **extra):
    return {'at': at, 'art': art, 'box': box, **extra}


def full_arm(side, art='sleeve', repeat=(2, 2), **extra):
    """Braço fechado, do ombro ao punho."""
    return [ink(f'upper_{side}', art, (0, -0.25, 1, 1.02), repeat=repeat, **extra), ink(f'fore_{side}', art, (0, 0, 1, 0.97), repeat=repeat, **extra)]


CHEST_HAIR = ink('front', 'fuzz', (-1.3, 0.9, 1.3, 3.4), ink=0.5, edge=0.2, repeat=(1, 1))
BELLY_HAIR = ink('front', 'fuzz', (-0.5, 3.2, 0.5, 5.6), ink=0.45, edge=0.25)
