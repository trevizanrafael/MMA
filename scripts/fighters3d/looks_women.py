"""Divisões femininas. No octógono o cabelo vai preso: rabo de cavalo ou tranças rentes que descem da nuca."""
from palette import *  # noqa: F403


def tail(color, **hair):
    """Rabo de cavalo."""
    return {'style': 'ponytail01', 'hairColor': color, 'hair': {'line': 0.6, **hair}, 'fur': fur(0, 0)}


def braided(color, braids=2, rows=12, **hair):
    """Fileiras trançadas rentes e uma ou duas tranças soltas."""
    return {'braids': braids, 'hairColor': color, 'hair': {'line': 0.58, 'rows': rows, **hair}, 'fur': fur(0.9, 0.7)}


WOMEN = {
    'ufc-kayla-harrison': braided(SANDY) | {
        'tone': (226, 162, 130), 'browColor': BROWN, 'eyes': HAZEL, 'brow': {'thick': 0.6}, 'body': {'muscle': 1.1, 'shoulders': 0.5, 'arms': 0.6, 'belly': -0.6},
    },
    'ufc-joselyne-edwards': braided(BLACK, rows=14) | {
        'tone': (150, 98, 74), 'brow': {'thick': 0.6}, 'body': {'muscle': 1.0, 'lean': 0.4, 'belly': -0.8}, 'ink': [ink('fore_r', 'script', (0, 0.5, 0.4, 0.8))],
    },
    'ufc-ailin-perez': tail(BROWN) | {
        'tone': (216, 156, 120), 'brow': {'thick': 0.75}, 'body': {'muscle': 0.8, 'belly': -0.5}, 'ink': [ink('fore_l', 'script', (0, 0.2, 0.5, 0.6)), ink('fore_l', 'rose', (0, 0.6, 0.5, 0.95))],
    },
    'ufc-luana-santos': braided(DARK, braids=1) | {
        'tone': (214, 150, 112), 'eyes': HAZEL, 'brow': {'thick': 0.85}, 'body': {'muscle': 0.75, 'belly': -0.45}, 'ink': [ink('front', 'bird', (-1.7, 0.2, -1.1, 0.8)), ink('upper_l', 'rose', (0, 0.1, 0.4, 0.5))],
    },
    'ufc-michelle-montague': braided(SANDY, rows=11) | {
        'browColor': LIGHT_BROWN, 'eyes': GRAY_EYES, 'brow': {'thick': 0.55, 'cover': 0.7}, 'body': {'muscle': 0.7, 'belly': -0.3}, 'ink': [ink('fore_l', 'feather', (0, 0.5, 0.35, 0.95))],
    },
    'ufc-julianna-pena': tail(DARK) | {
        'tone': (206, 140, 106), 'brow': {'thick': 0.8, 'angle': 0.08}, 'body': {'muscle': 0.8, 'shoulders': 0.3, 'belly': -0.4},
    },
    'ufc-natalia-silva': braided(BLACK, braids=1, rows=12) | {
        'tone': (196, 130, 94), 'brow': {'thick': 0.75}, 'body': {'muscle': 0.85, 'lean': 0.2, 'belly': -0.5},
    },
    'ufc-valentina-shevchenko': braided(BLOND, rows=12) | {
        'browColor': LIGHT_BROWN, 'eyes': BLUE_EYES, 'brow': {'thick': 0.55, 'cover': 0.7}, 'body': {'muscle': 0.85, 'belly': -0.6}, 'ink': [ink('front', 'feather', (-1.5, 3.2, -0.9, 5.0))],
    },
    'ufc-alexa-grasso': braided(BLACK, braids=1, rows=10) | {
        'tone': (222, 160, 126), 'brow': {'thick': 0.65}, 'body': {'muscle': 0.75, 'belly': -0.35},
    },
    'ufc-jasmine-jasudavicius': braided(LIGHT_BROWN, rows=12) | {
        'browColor': BROWN, 'eyes': GREEN_EYES, 'brow': {'thick': 0.65}, 'body': {'muscle': 0.9, 'belly': -0.5}, 'emphasis': 1.2,
    },
    'ufc-manon-fiorot': braided(BLOND, braids=1, rows=12) | {
        'tone': (216, 150, 116), 'browColor': SANDY, 'eyes': BLUE_EYES, 'brow': {'thick': 0.5, 'cover': 0.6}, 'body': {'muscle': 0.95, 'lean': 0.4, 'belly': -0.8},
    },
    'ufc-erin-blanchfield': tail(DARK) | {
        'brow': {'thick': 0.75}, 'body': {'muscle': 0.7, 'belly': -0.25},
    },
    'ufc-mackenzie-dern': tail(LIGHT_BROWN) | {
        'tone': (206, 138, 98), 'browColor': BROWN, 'eyes': HAZEL, 'brow': {'thick': 0.8}, 'body': {'muscle': 0.75, 'belly': -0.35}, 'ink': [ink('fore_r', 'script', (0.2, 0.7, 0.6, 0.95))],
    },
    'ufc-tatiana-suarez': braided(BROWN, rows=12) | {
        'tone': (220, 158, 124), 'browColor': DARK, 'brow': {'thick': 0.8}, 'body': {'muscle': 0.75, 'belly': -0.35},
    },
    'ufc-zhang-weili': {
        'tone': (224, 166, 130), 'hairColor': BLACK, 'hair': {'line': 0.54, 'fade': 0.3, 'sides': 0.8}, 'fur': fur(3.8, 0.9),
        'brow': {'thick': 0.75}, 'body': {'muscle': 1.0, 'shoulders': 0.3, 'belly': -0.7},
    },
    'ufc-denise-gomes': {
        'tone': (206, 140, 110), 'hairColor': (214, 212, 208), 'browColor': DARK, 'hair': {'line': 0.58, 'fade': 0.3, 'sides': 0.8}, 'fur': fur(2.2, 0.6),
        'brow': {'thick': 0.85}, 'body': {'muscle': 0.85, 'shoulders': 0.2, 'belly': -0.35},
        'ink': [ink('neck', 'letters', (-0.5, 1.3, 0.5, 2.1), repeat=(1, 1)), *full_arm('l', 'sleeve', (1, 1)), ink('fore_r', 'script', (0.1, 0.0, 0.5, 0.25)), ink('front', 'rose', (-0.75, 0.3, -0.35, 0.75), color=RED_INK), ink('front', 'rose', (0.35, 0.3, 0.75, 0.75), color=RED_INK)],
    },
    'ufc-gillian-robertson': braided((196, 16, 52), rows=12) | {
        'browColor': BROWN, 'brow': {'thick': 0.65}, 'body': {'muscle': 0.75, 'belly': -0.45},
    },
    'ufc-fatima-kline': braided(BLACK, braids=1, rows=14) | {
        'tone': (222, 162, 134), 'brow': {'thick': 0.65}, 'body': {'muscle': 0.8, 'lean': 0.2, 'belly': -0.5},
    },
}
