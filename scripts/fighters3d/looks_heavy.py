"""Peso-pesado e meio-pesado."""
from palette import *  # noqa: F403

HEAVY = {
    'ufc-ciryl-gane': {
        'hairColor': (44, 40, 40), 'beardColor': BLACK, 'browColor': BLACK, 'hair': {'cover': 0.8, 'line': 0.68, 'recede': 0.06}, 'fur': fur(0.15, 0.1, 0.5, 1.1, 1),
        'beard': {'full': 0.85, 'moustache': 0.75}, 'brow': {'thick': 0.95},
        'body': {'muscle': 0.95, 'vShape': 0.6, 'shoulders': 0.4, 'chest': 0.5, 'belly': -0.7},
        'ink': [ink('front', 'sun', (-0.45, 0.9, 0.35, 2.3)), ink('upper_l', 'scene', (0, -0.1, 0.5, 0.7), ink=0.5)],
    },
    'ufc-tom-aspinall': {
        'hairColor': DARK, 'hair': {'line': 0.58, 'fade': 0.45, 'sides': 0.55}, 'fur': fur(2.6, 0.35, 0.3, 1.3, 0.7), 'eyes': BLUE_EYES,
        'beard': {'goatee': 1, 'moustache': 0.7, 'patch': 1, 'side': 0.18, 'width': 0.22}, 'brow': {'thick': 1.15, 'angle': -0.05},
        'body': {'muscle': 0.5, 'soft': 0.35, 'belly': 0.3, 'shoulders': 0.3},
        'ink': [ink('front', 'scene', (-1.6, 0.5, 1.6, 2.4)), ink('upper_r', 'solid', (0, -0.25, 1, 0.55)), ink('upper_r', 'polynesian', (0, 0.55, 1, 1), repeat=(1, 1)),
                ink('fore_r', 'star', (0, 0.1, 1, 0.95), repeat=(3, 4), ink=0.7), ink('upper_l', 'scene', (0, -0.2, 1, 0.6)), ink('fore_l', 'beast', (0, 0.05, 0.8, 0.85))],
    },
    'ufc-alex-pereira': {
        'tone': (206, 142, 110),
        'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.35, 'sides': 0.6, 'cover': 0.95}, 'fur': fur(0.5, 0.15, 0.1, 0.25),
        'beard': {'full': 0.5, 'goatee': 0.8, 'moustache': 0.6}, 'brow': {'thick': 1.1},
        'body': {'muscle': 0.75, 'vShape': 0.5, 'shoulders': 0.6, 'belly': -0.35, 'armLength': 0.5},
        'ink': [ink('upper_r', 'waves', (0, -0.2, 1, 0.95), repeat=(1, 1)), ink('upper_r', 'rose', (0.05, 0.1, 0.5, 0.6), color=RED_INK), ink('fore_r', 'feather', (0.05, 0.1, 0.5, 0.85)),
                ink('front', 'beast', (0.45, 0.5, 1.7, 2.2)), ink('front', 'beast', (-1.45, 0.3, -0.5, 1.9), color=RED_INK, seed=4),
                ink('front', 'beast', (-1.7, 2.9, 0.1, 4.3), color=RED_INK, seed=9), ink('front', 'script', (-1.3, 4.2, 0.9, 5.3)), *full_arm('l', 'sleeve', (1, 1))[1:], ink('upper_l', 'scene', (0, -0.1, 0.6, 0.5), ink=0.5)],
    },
    'ufc-alexander-volkov': {
        'style': 'short01', 'hairColor': SANDY, 'hair': {'line': 0.66, 'recede': 0.05}, 'fur': fur(0, 0), 'eyes': BLUE_EYES, 'brow': {'thick': 0.8, 'cover': 0.6},
        'body': {'muscle': 0.3, 'lean': 0.3, 'belly': 0.1, 'legLength': 0.3},
        'ink': [ink('front', 'waves', (-1.75, 0.35, -0.1, 2.15), round=True), ink('upper_r', 'waves', (0, -0.3, 1, 0.98)), ink('front', 'waves', (-1.9, 2.6, -1.1, 4.4))],
    },
    'ufc-sergei-pavlovich': {
        'hairColor': SANDY, 'hair': {'line': 0.64, 'fade': 0.4, 'sides': 0.6}, 'fur': fur(1.3, 0.3), 'eyes': BLUE_EYES, 'brow': {'thick': 0.7, 'cover': 0.55},
        'body': {'muscle': 0.7, 'heavy': 0.5, 'soft': 0.25, 'arms': 0.5, 'armLength': 0.5},
    },
    'ufc-josh-hokit': {
        'hairColor': SHAVED, 'beardColor': BLACK, 'browColor': BLACK, 'hair': {'line': 0.66, 'cover': 0.7, 'recede': 0.05}, 'fur': fur(0.1, 0.1, 1.4, 2.2),
        'beard': {'full': 1}, 'brow': {'thick': 1.25}, 'body': {'muscle': 0.65, 'heavy': 0.4, 'soft': 0.3, 'arms': 0.3},
        'ink': [ink('front', 'lion', (-1.0, 0.35, 1.0, 2.6)), *full_arm('l'), ink('neck', 'script', (-0.5, 1.6, 0.5, 2.2))],
    },
    'ufc-carlos-ulberg': {
        'tone': (202, 136, 106),
        'hairColor': BLACK, 'hair': {'line': 0.66, 'fade': 0.5, 'sides': 0.4, 'recede': 0.03}, 'fur': fur(0.6, 0.12, 0.15, 0.3),
        'beard': {'full': 0.35, 'goatee': 0.45, 'moustache': 0.4}, 'brow': {'thick': 1.1},
        'body': {'muscle': 1, 'vShape': 0.8, 'belly': -0.8, 'chest': 0.5, 'shoulders': 0.4},
        'ink': [ink('fore_r', 'polynesian', (0, 0.0, 1, 0.97), repeat=(2, 1)), ink('fore_l', 'polynesian', (0, 0.4, 0.5, 0.85))],
    },
    'ufc-magomed-ankalaev': {
        'style': 'short02', 'hairColor': DARK, 'beardColor': AUBURN, 'hair': {'line': 0.5}, 'fur': fur(0, 0, 1.8, 3.2), 'eyes': HAZEL,
        'beard': {'full': 1, 'moustache': 0.35}, 'brow': {'thick': 1.05}, 'body': {'muscle': 0.5, 'soft': 0.1}, 'ink': [CHEST_HAIR, BELLY_HAIR],
    },
    'ufc-navajo-stirling': {
        'hairColor': PLATINUM, 'browColor': BROWN, 'hair': {'line': 0.5, 'fade': 0.3, 'sides': 0.9}, 'fur': fur(2.0, 0.8, 0, 0, 0.3), 'eyes': GREEN_EYES, 'brow': {'thick': 0.85},
        'body': {'muscle': 0.9, 'lean': 0.3, 'vShape': 0.5, 'belly': -0.8}, 'ink': [*full_arm('r', 'polynesian', (2, 1)), *full_arm('l', 'polynesian', (2, 1))],
    },
    'ufc-jiri-prochazka': {
        'tone': (214, 150, 124),
        'style': 'short01', 'hairColor': BROWN, 'beardColor': (64, 42, 28), 'hair': {'line': 0.6, 'fade': 0.5, 'sides': 0.5}, 'fur': fur(0, 0, 1.6, 2.6), 'eyes': GRAY_EYES,
        'beard': {'full': 1}, 'brow': {'thick': 1.0}, 'body': {'muscle': 0.75, 'lean': 0.3, 'vShape': 0.5, 'belly': -0.6},
    },
    'ufc-paulo-costa': {
        'hairColor': BLACK, 'hair': {'line': 0.56, 'fade': 0.3, 'sides': 0.75}, 'fur': fur(2.6, 0.5, 0.15, 0.3),
        'beard': {'full': 0.3, 'goatee': 0.4, 'moustache': 0.35}, 'brow': {'thick': 1.2, 'angle': 0.06}, 'body': {'muscle': 1, 'arms': 0.5, 'chest': 0.7, 'vShape': 0.6, 'belly': -0.7},
    },
}
