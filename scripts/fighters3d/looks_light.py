"""Peso-leve, pena, galo e mosca."""
from palette import *  # noqa: F403

LIGHT = {
    'ufc-justin-gaethje': {
        'hairColor': LIGHT_BROWN, 'beardColor': (128, 74, 44), 'hair': {'line': 0.64, 'fade': 0.35, 'sides': 0.75, 'recede': 0.05}, 'fur': fur(1.5, 0.4, 0.5, 0.9), 'eyes': BLUE_EYES,
        'beard': {'full': 0.85}, 'brow': {'thick': 0.8, 'cover': 0.7}, 'body': {'muscle': 0.8, 'arms': 0.3, 'belly': -0.45},
        'ink': [ink('front', 'script', (-1.5, 2.4, -1.0, 4.6), repeat=(1, 3))],
    },
    'ufc-ilia-topuria': {
        'tone': (212, 148, 110), 'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.5, 'sides': 0.5}, 'fur': fur(1.2, 0.25, 0.5, 0.9), 'eyes': HAZEL,
        'beard': {'full': 0.95}, 'brow': {'thick': 1.25}, 'body': {'muscle': 0.95, 'chest': 0.5, 'vShape': 0.5, 'belly': -0.8},
        'ink': [ink('front', 'scene', (-1.5, 0.45, 1.5, 2.2), ink=0.55), ink('front', 'lion', (-0.75, 0.5, 0.75, 2.3), seed=12), ink('front', 'feather', (-1.6, 0.4, -1.0, 1.7)), *full_arm('l', 'scene', (2, 2), ink=0.9), ink('fore_l', 'sun', (0.05, 0.3, 0.5, 0.75))],
    },
    'ufc-arman-tsarukyan': {
        'tone': (214, 152, 114), 'hairColor': DARK, 'hair': {'line': 0.55, 'sides': 0.9, 'fade': 0.3}, 'fur': fur(3.4, 1.0, 1.4, 2.4), 'eyes': HAZEL,
        'beard': {'full': 1}, 'brow': {'thick': 1.25}, 'body': {'muscle': 0.95, 'chest': 0.4, 'belly': -0.8}, 'ink': [CHEST_HAIR],
    },
    'ufc-max-holloway': {
        'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.6, 'sides': 0.35}, 'fur': fur(1.6, 0.2, 0.1, 0.1),
        'beard': {'goatee': 0.3, 'moustache': 0.22}, 'brow': {'thick': 0.95}, 'body': {'muscle': 0.5, 'lean': 0.4, 'belly': -0.45},
        'ink': [ink('front', 'polynesian', (-1.7, 0.2, 1.7, 1.9), repeat=(2, 1)), ink('front', 'feather', (-0.35, 1.8, 0.35, 2.9)), *full_arm('r', 'polynesian', (2, 2)), ink('upper_l', 'polynesian', (0, -0.2, 1, 0.6), repeat=(2, 1)),
                ink('front', 'bird', (-1.0, 2.4, -0.3, 3.1)), ink('front', 'letters', (-0.2, 4.1, 1.3, 4.7)), ink('upper_l', 'rose', (0.1, 0.7, 0.5, 1.0))],
    },
    'ufc-diego-lopes': {
        'emphasis': 1.1, 'tone': (208, 142, 104), 'hairColor': DARK, 'hair': {'line': 0.58, 'fade': 0.55, 'sides': 0.5}, 'fur': fur(3.8, 0.4, 0.5, 0.3),
        'beard': {'moustache': 1, 'side': 0.1, 'goatee': 0.1}, 'brow': {'thick': 1.2}, 'body': {'muscle': 0.7, 'vShape': 0.4, 'belly': -0.65},
        'ink': [ink('front', 'letters', (-1.35, 0.9, 1.35, 2.0)), ink('front', 'script', (-1.6, 2.7, -0.8, 3.2)), ink('fore_r', 'rose', (0, 0.4, 0.5, 0.9))],
    },
    'ufc-charles-oliveira': {
        'tone': (182, 118, 82), 'hairColor': (214, 198, 160), 'browColor': BLACK, 'beardColor': BLACK, 'hair': {'line': 0.6, 'fade': 0.4, 'sides': 0.75}, 'fur': fur(1.3, 0.4, 0.1, 0.25, 0.8),
        'beard': {'goatee': 0.35, 'moustache': 0.15}, 'brow': {'thick': 0.95}, 'body': {'muscle': 0.6, 'lean': 0.35, 'belly': -0.5},
        'ink': [ink('front', 'portraits', (-1.5, 0.55, 1.3, 2.1)), *full_arm('r', 'sleeve', (1, 1), ink=0.95), ink('fore_l', 'rose', (0, 0.1, 1, 0.9), repeat=(2, 1)), ink('neck', 'glyphs', (-0.75, 1.3, -0.3, 2.3)), ink('front', 'script', (0.6, 2.05, 1.2, 2.5))],
    },
    'ufc-alexander-volkanovski': {
        'tone': (214, 152, 124), 'hairColor': SHAVED, 'beardColor': DARK, 'browColor': DARK, 'hair': {'line': 0.72, 'cover': 0.38, 'recede': 0.1}, 'fur': fur(0.1, 0.1, 0.7, 1.2), 'eyes': HAZEL,
        'beard': {'full': 0.95}, 'brow': {'thick': 1.1}, 'body': {'muscle': 0.85, 'arms': 0.4, 'chest': 0.4, 'belly': -0.5},
        'ink': [ink('fore_r', 'polynesian', (0, 0, 1, 0.97), repeat=(2, 1)), ink('upper_r', 'polynesian', (0, 0.4, 1, 1), repeat=(2, 1)), CHEST_HAIR],
    },
    'ufc-movsar-evloev': {
        'style': 'short02', 'hairColor': DARK, 'hair': {'line': 0.5}, 'fur': fur(0, 0, 0.3, 0.6), 'eyes': GREEN_EYES,
        'beard': {'full': 0.55, 'moustache': 0.3}, 'brow': {'thick': 1.0}, 'body': {'muscle': 0.9, 'chest': 0.4, 'belly': -0.7},
    },
    'ufc-kevin-vallejos': {
        'hairColor': BLACK, 'hair': {'line': 0.52, 'fade': 0.5, 'sides': 0.55}, 'fur': fur(3.2, 0.5), 'eyes': HAZEL,
        'beard': {'goatee': 0.12, 'moustache': 0.1}, 'brow': {'thick': 1.15}, 'body': {'muscle': 0.9, 'vShape': 0.4, 'belly': -0.85},
    },
    'ufc-lerone-murphy': {
        'tone': (146, 90, 64), 'hairColor': BLACK, 'hair': {'line': 0.56, 'fade': 0.35, 'sides': 0.75}, 'fur': fur(1.8, 0.8, 0.2, 1.3, 1),
        'beard': {'goatee': 1, 'moustache': 0.45, 'side': 0.3, 'width': 0.26}, 'brow': {'thick': 0.9}, 'body': {'muscle': 1, 'vShape': 0.6, 'belly': -0.75},
        'ink': [ink('front', 'script', (0.5, 0.9, 1.4, 2.2)), ink('upper_l', 'wings', (0, -0.1, 0.6, 0.6)), ink('fore_l', 'scene', (0, 0.2, 1, 0.95)), ink('front', 'rose', (0.2, 4.0, 0.9, 4.8))],
    },
    'ufc-jean-silva': {
        'tone': (202, 136, 98), 'hairColor': SHAVED, 'beardColor': DARK, 'browColor': DARK, 'hair': {'line': 0.7, 'cover': 0.65, 'recede': 0.12}, 'fur': fur(0.15, 0.1, 0.6, 1.0),
        'beard': {'full': 0.85}, 'brow': {'thick': 1.15}, 'body': {'muscle': 0.75, 'lean': 0.35, 'belly': -0.7},
        'ink': [ink('front', 'letters', (-1.0, 2.1, 1.0, 3.3), repeat=(0.45, 0.5), seed=6), ink('front', 'skull', (0.9, 0.4, 1.7, 1.5)), *full_arm('l', 'sleeve', (1, 1)), ink('fore_l', 'sun', (0.05, 0.45, 0.5, 0.85))],
    },
    'ufc-petr-yan': {
        'hairColor': BROWN, 'hair': {'line': 0.66, 'fade': 0.3, 'sides': 0.7, 'recede': 0.07, 'cover': 0.9}, 'fur': fur(0.7, 0.3, 0.25, 0.4), 'eyes': GRAY_EYES,
        'beard': {'full': 0.55, 'side': 0.4}, 'brow': {'thick': 0.85}, 'body': {'muscle': 0.85, 'chest': 0.4, 'belly': -0.55},
    },
    'ufc-merab-dvalishvili': {
        'hairColor': DARK, 'beardColor': AUBURN, 'hair': {'line': 0.64, 'fade': 0.3, 'sides': 0.8, 'recede': 0.06}, 'fur': fur(0.9, 0.4, 1.3, 2.3), 'eyes': HAZEL,
        'beard': {'full': 1}, 'brow': {'thick': 1.05}, 'body': {'muscle': 0.9, 'chest': 0.3, 'belly': -0.65}, 'ink': [BELLY_HAIR],
    },
    'ufc-song-yadong': {
        'tone': (216, 158, 114), 'hairColor': BLACK, 'hair': {'line': 0.56, 'fade': 0.5, 'sides': 0.6}, 'fur': fur(4.2, 0.5),
        'beard': {}, 'brow': {'thick': 0.85, 'angle': 0.05}, 'body': {'muscle': 1, 'vShape': 0.6, 'belly': -0.95, 'chest': 0.4},
    },
    'ufc-sean-o-malley': {
        'tone': (216, 156, 122), 'hairColor': (190, 20, 112), 'browColor': DARK, 'beardColor': DARK, 'hair': {'line': 0.55}, 'fur': fur(5.4, 5.2, 0.1, 0.3, 1), 'eyes': GREEN_EYES,
        'beard': {'goatee': 0.55, 'moustache': 0.4, 'side': 0.15}, 'brow': {'thick': 0.9}, 'body': {'muscle': 0.5, 'lean': 0.6, 'belly': -0.7},
        'ink': [ink('front', 'wings', (-1.55, 0.35, 1.55, 2.5), color=(128, 44, 48)), ink('front', 'wings', (-0.5, 0.5, 0.5, 2.3), color=(40, 74, 58)), ink('front', 'script', (-1.5, 2.9, -0.7, 4.8), repeat=(1, 1)), ink('fore_r', 'script', (0, 0.1, 0.5, 0.9)),
                *full_arm('l', 'waves', (2, 1)), ink('fore_l', 'rose', (0, 0.3, 0.6, 0.9), color=RED_INK), ink('face', 'star', (-0.5, 0.18, -0.4, 0.28)), ink('neck', 'rose', (-0.6, 1.4, -0.25, 2.0))],
    },
    'ufc-mario-bautista': {
        'tone': (206, 142, 104), 'hairColor': BLACK, 'hair': {'line': 0.57, 'fade': 0.45, 'sides': 0.55}, 'fur': fur(2.8, 0.4),
        'beard': {'goatee': 0.1, 'moustache': 0.12}, 'brow': {'thick': 1.15}, 'body': {'muscle': 0.9, 'lean': 0.2, 'belly': -0.8},
        'ink': [ink('front', 'motto', (-1.6, 0.3, 1.6, 1.75)), ink('fore_r', 'rose', (0, 0.3, 0.5, 0.8))],
    },
    'ufc-umar-nurmagomedov': {
        'hairColor': DARK, 'hair': {'line': 0.6, 'cover': 0.95, 'recede': 0.03}, 'fur': fur(0.5, 0.3, 0.8, 1.6), 'eyes': HAZEL,
        'beard': {'full': 0.95, 'moustache': 0.3, 'goatee': 0.9}, 'brow': {'thick': 1.15}, 'body': {'muscle': 0.75, 'lean': 0.4, 'belly': -0.85}, 'ink': [CHEST_HAIR],
    },
    'ufc-joshua-van': {
        'tone': (196, 130, 90), 'hairColor': BLACK, 'hair': {'line': 0.64, 'fade': 0.6, 'sides': 0.3}, 'fur': fur(0.9, 0.15, 0.1, 0.2),
        'beard': {'moustache': 0.35, 'goatee': 0.4, 'side': 0.05}, 'brow': {'thick': 0.9}, 'body': {'muscle': 0.75, 'belly': -0.45, 'chest': 0.3},
        'ink': [ink('front', 'script', (0.2, 0.7, 1.5, 1.5)), ink('front', 'rose', (0.3, 1.4, 1.4, 2.3)), ink('front', 'scene', (-1.6, 0.6, -0.1, 2.3), ink=0.8, round=True), *full_arm('l', 'sleeve', (1, 1)), ink('fore_r', 'scene', (0, 0.1, 1, 0.9))],
    },
    'ufc-manel-kape': {
        'tone': (150, 98, 74), 'hairColor': BLACK, 'hair': {'line': 0.66, 'fade': 0.5, 'sides': 0.5, 'rows': 7}, 'fur': fur(1.3, 0.1, 0.4, 0.9, 1),
        'beard': {'full': 0.8, 'moustache': 0.6}, 'brow': {'thick': 0.9}, 'body': {'muscle': 1, 'arms': 0.3, 'belly': -0.5},
    },
    'ufc-alexandre-pantoja': {
        'tone': (208, 140, 100), 'hairColor': DARK, 'hair': {'line': 0.66, 'fade': 0.3, 'sides': 0.7, 'recede': 0.06, 'cover': 0.85}, 'fur': fur(0.5, 0.2, 0.25, 0.3),
        'beard': {'full': 0.55, 'goatee': 0.7, 'moustache': 0.75}, 'brow': {'thick': 1.0}, 'body': {'muscle': 0.75, 'lean': 0.2, 'belly': -0.55},
        'ink': [*full_arm('l', 'waves', (2, 1)), ink('front', 'waves', (0.7, 0.1, 1.9, 1.3), round=True)],
    },
    'ufc-brandon-royval': {
        'tone': (210, 146, 110), 'hairColor': BLACK, 'hair': {'line': 0.57, 'fade': 0.5, 'sides': 0.6}, 'fur': fur(3.0, 0.5, 0.2, 0.9),
        'beard': {'goatee': 0.95, 'moustache': 0.25, 'width': 0.17}, 'brow': {'thick': 1.0}, 'body': {'muscle': 0.65, 'lean': 0.35, 'belly': -0.6},
        'ink': [*full_arm('r', 'sleeve', (1, 1)), ink('upper_r', 'portraits', (-0.3, 0.1, 0.9, 0.95)), *full_arm('l', 'sleeve', (2, 1), seed=40)],
    },
    'ufc-tatsuro-taira': {
        'tone': (218, 162, 126), 'style': 'short02', 'hairColor': DARK, 'hair': {'line': 0.46}, 'fur': fur(0, 0),
        'brow': {'thick': 0.8}, 'body': {'muscle': 0.9, 'lean': 0.35, 'belly': -0.95},
    },
    'ufc-lone-er-kavanagh': {
        'tone': (214, 146, 112), 'hairColor': BROWN, 'hair': {'line': 0.5, 'fade': 0.1}, 'fur': fur(3.8, 1.4, curl=0.8),
        'brow': {'thick': 1.2}, 'body': {'muscle': 0.95, 'vShape': 0.5, 'belly': -0.85},
        'ink': [ink('upper_r', 'rose', (0, -0.25, 1, 0.7), repeat=(5, 4), color=(130, 52, 58)), ink('upper_r', 'scene', (0, 0.3, 1, 1.02), repeat=(1, 1)), ink('fore_r', 'waves', (0, 0, 1, 0.97), repeat=(2, 2))],
    },
}
