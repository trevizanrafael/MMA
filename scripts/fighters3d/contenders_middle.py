"""Do sexto ao décimo quinto, e quem mais aparece na lista: médio, meio-médio e leve."""
from palette import *  # noqa: F403

CONTENDERS_MIDDLE = {
    'ufc-bo-nickal': {
        'hairColor': SANDY, 'beardColor': (134, 64, 30), 'browColor': LIGHT_BROWN, 'hair': {'line': 0.66, 'cover': 0.7, 'fade': 0.2}, 'fur': fur(0.4, 0.15, 0.4, 0.9), 'eyes': HAZEL,
        'beard': {'goatee': 1, 'moustache': 0.8, 'side': 0.5, 'full': 0.5}, 'brow': {'thick': 0.7}, 'body': {'muscle': 0.95, 'shoulders': 0.3, 'belly': -0.3}, 'ink': [CHEST_HAIR],
    },
    'ufc-israel-adesanya': {
        'tone': (146, 96, 76), 'hairColor': BLACK, 'hair': {'line': 0.64, 'fade': 0.55}, 'fur': fur(0.9, 0.15, curl=1), 'beard': {'full': 0.06}, 'brow': {'thick': 0.75},
        'body': {'muscle': 0.55, 'lean': 0.6, 'belly': -0.9, 'legLength': 0.4}, 'ink': [ink('front', 'letters', (-1.35, 0.5, 1.35, 1.5)), ink('front', 'scene', (-0.5, 1.7, 0.5, 2.9), ink=0.7), ink('front', 'bird', (-0.1, 2.7, 0.8, 4.2), ink=0.6), ink('upper_r', 'beast', (0, -0.3, 0.9, 0.9)), ink('front', 'skull', (1.1, 0.2, 1.8, 1.1))],
    },
    'ufc-gabriel-bonfim': {
        'tone': (212, 148, 102), 'hairColor': BLACK, 'hair': {'line': 0.62, 'fade': 0.5}, 'fur': fur(1.1, 0.2, 0.5, 1.0), 'beard': {'full': 0.9}, 'brow': {'thick': 1.15}, 'body': {'muscle': 0.9, 'vShape': 0.4, 'belly': -0.7},
    },
    'ufc-belal-muhammad': {
        'tone': (222, 166, 136), 'hairColor': BLACK, 'hair': {'line': 0.68, 'recede': 0.06, 'cover': 0.85}, 'fur': fur(0.5, 0.3, 1.1, 1.9), 'eyes': HAZEL, 'beard': {'full': 1}, 'brow': {'thick': 1.35}, 'body': {'muscle': 0.75, 'belly': -0.7}, 'ink': [CHEST_HAIR, CHEST_HAIR],
    },
    'ufc-mike-malott': {
        'tone': (228, 182, 160), 'hairColor': DARK, 'hair': {'line': 0.58, 'fade': 0.2}, 'fur': fur(3.0, 0.9, curl=0.5), 'eyes': HAZEL, 'beard': {'full': 0.08}, 'brow': {'thick': 1.1}, 'body': {'muscle': 0.9, 'belly': -0.8},
    },
    'ufc-uros-medic': {
        'tone': (218, 162, 132), 'hairColor': BROWN, 'hair': {'line': 0.72, 'cover': 0.5, 'recede': 0.1}, 'fur': fur(0.15, 0.15, 0.3, 0.7), 'eyes': HAZEL, 'beard': {'full': 0.7, 'goatee': 0.8, 'moustache': 0.6}, 'brow': {'thick': 0.9}, 'body': {'muscle': 0.7, 'belly': -0.6}, 'ink': [CHEST_HAIR, BELLY_HAIR],
    },
    'ufc-kevin-holland': {
        'tone': (170, 112, 82), 'hairColor': BLACK, 'locks': 0.085, 'hair': {'line': 0.6}, 'fur': fur(1.2, 0.8, 0.1, 1.2, 1), 'beard': {'goatee': 0.9, 'moustache': 0.4, 'side': 0.15}, 'brow': {'thick': 0.95},
        'body': {'muscle': 0.55, 'lean': 0.6, 'belly': -0.9, 'legLength': 0.4}, 'ink': [ink('front', 'beast', (-0.9, 0.7, 0.9, 1.9)), ink('front', 'glyphs', (0.6, 0.5, 1.5, 2.2), ink=0.8), ink('front', 'script', (-1.5, 0.5, -0.6, 1.4)), ink('upper_r', 'rose', (0, 0, 0.6, 0.5)), ink('upper_r', 'skull', (0, 0.5, 0.6, 1)), ink('fore_r', 'sleeve', (0, 0, 1, 0.95)), ink('front', 'script', (-1.7, 2.3, -0.8, 2.9)), ink('fore_l', 'scene', (0, 0.1, 0.8, 0.9))],
    },
    'ufc-leon-edwards': {
        'tone': (176, 112, 82), 'hairColor': BLACK, 'hair': {'line': 0.66, 'fade': 0.3, 'recede': 0.07, 'cover': 0.8}, 'fur': fur(0.5, 0.2, 0.8, 1.5, 1), 'beard': {'full': 1}, 'brow': {'thick': 1.0},
        'body': {'muscle': 0.8, 'vShape': 0.5, 'belly': -0.6}, 'ink': [ink('front', 'portraits', (-1.1, 0.8, -0.1, 2.4), ink=0.7), ink('front', 'script', (-1.6, 0.25, -0.3, 0.8)), ink('front', 'feather', (0.9, 0.2, 1.7, 1.3), ink=0.6), ink('fore_l', 'sleeve', (0, 0, 1, 0.95))],
    },
    'ufc-kamaru-usman': {
        'tone': (172, 108, 78), 'hairColor': SHAVED, 'beardColor': BLACK, 'browColor': BLACK, 'hair': {'line': 0.72, 'cover': 0.35}, 'fur': fur(0, 0, 0.1, 0.4, 1), 'beard': {'goatee': 0.5, 'full': 0.3, 'moustache': 0.25}, 'brow': {'thick': 0.75},
        'body': {'muscle': 1.25, 'shoulders': 0.5, 'chest': 0.5, 'belly': -0.9},
    },
    'ufc-joaquin-buckley': {
        'tone': (154, 102, 84), 'hairColor': BLACK, 'hair': {'line': 0.64, 'fade': 0.4}, 'fur': fur(0.8, 0.3, curl=1), 'beard': {'moustache': 0.5, 'goatee': 0.2}, 'brow': {'thick': 0.9}, 'body': {'muscle': 1.25, 'shoulders': 0.6, 'chest': 0.6, 'arms': 0.5, 'belly': -0.7},
    },
    'ufc-jacobe-smith': {
        'tone': (164, 102, 72), 'hairColor': BLACK, 'hair': {'line': 0.58}, 'fur': fur(3.8, 2.8, 1.0, 1.9, 1), 'beard': {'full': 1, 'moustache': 0.7}, 'brow': {'thick': 1.2},
        'body': {'muscle': 1.2, 'shoulders': 0.5, 'chest': 0.6, 'belly': -0.6}, 'ink': [ink('front', 'script', (-1.2, 0.6, -0.3, 1.2)), ink('front', 'script', (0.3, 0.6, 1.2, 1.2), seed=5), CHEST_HAIR, BELLY_HAIR],
    },
    'ufc-yaroslav-amosov': {
        'hairColor': BROWN, 'hair': {'line': 0.56, 'fade': 0.35}, 'fur': fur(2.0, 0.3, 0.6, 2.4), 'eyes': BLUE_EYES, 'beard': {'full': 0.8, 'goatee': 1, 'moustache': 0.6}, 'brow': {'thick': 0.9},
        'body': {'muscle': 0.9, 'belly': -0.9}, 'ink': [ink('upper_r', 'rose', (0, -0.15, 0.6, 0.45)), ink('upper_r', 'scene', (0, 0.4, 1, 1)), ink('fore_r', 'sleeve', (0, 0, 1, 0.97))],
    },
    'ufc-paddy-pimblett': {
        'style': 'long01', 'hairCut': -0.075, 'hairWave': 0.004, 'tone': (228, 182, 162), 'hairColor': (168, 134, 88), 'browColor': SANDY, 'hair': {'line': 0.58}, 'fur': fur(0, 0), 'eyes': BLUE_EYES, 'brow': {'thick': 0.55, 'cover': 0.6}, 'body': {'muscle': 0.6, 'belly': -0.5}, 'ink': [CHEST_HAIR],
    },
    'ufc-quillan-salkilld': {
        'tone': (224, 172, 150), 'hairColor': BROWN, 'hair': {'line': 0.58}, 'fur': fur(4.6, 3.4, 0.5, 0.2, 1), 'eyes': HAZEL, 'beard': {'moustache': 1, 'full': 0.08}, 'brow': {'thick': 1.05},
        'body': {'muscle': 0.65, 'belly': -0.6}, 'ink': [ink('front', 'feather', (-1.75, 0.1, -1.1, 0.7)), ink('front', 'feather', (1.1, 0.1, 1.75, 0.7)), ink('fore_r', 'sleeve', (0, 0.1, 1, 0.95)), BELLY_HAIR],
    },
    'ufc-tom-nolan': {
        'tone': (224, 174, 152), 'hairColor': LIGHT_BROWN, 'hair': {'line': 0.58, 'fade': 0.3}, 'fur': fur(3.4, 0.5, 0.2, 0.6), 'eyes': BLUE_EYES, 'beard': {'goatee': 0.7, 'moustache': 0.7, 'full': 0.35}, 'brow': {'thick': 0.75},
        'body': {'muscle': 0.55, 'lean': 0.4, 'belly': -0.7, 'legLength': 0.5}, 'ink': [ink('front', 'scene', (-1.7, 0.3, 1.7, 2.3)), ink('front', 'sun', (0.1, 0.8, 1.2, 2.0)), ink('front', 'motto', (0.7, 2.7, 1.5, 4.1)), *full_arm('r', 'sleeve', (1, 1)), *full_arm('l', 'sleeve', (1, 1)), ink('upper_l', 'beast', (0, -0.2, 0.7, 0.5)), ink('neck', 'script', (0.2, 1.2, 0.7, 2.0))],
    },
    'ufc-benoit-saint-denis': {
        'tone': (212, 152, 116), 'hairColor': DARK, 'hair': {'line': 0.64, 'fade': 0.5, 'recede': 0.05}, 'fur': fur(1.4, 0.2, 0.8, 1.3), 'eyes': HAZEL, 'beard': {'full': 1}, 'brow': {'thick': 1.25},
        'body': {'muscle': 0.9, 'belly': -0.8}, 'ink': [ink('front', 'cross', (0.65, 1.1, 1.15, 1.8), color=RED_INK), ink('front', 'sun', (0.5, 0.9, 1.3, 2.0), ink=0.5), CHEST_HAIR],
    },
    'ufc-mateusz-gamrot': {
        'tone': (214, 152, 114), 'hairColor': DARK, 'hair': {'line': 0.64, 'fade': 0.3, 'peak': 0.03}, 'fur': fur(0.7, 0.3, 0.3, 0.6), 'eyes': HAZEL, 'beard': {'full': 0.8}, 'brow': {'thick': 0.95}, 'body': {'muscle': 1.0, 'belly': -0.8}, 'ink': [CHEST_HAIR],
    },
    'ufc-mauricio-ruffy': {
        'tone': (218, 158, 124), 'hairColor': DARK, 'hair': {'line': 0.62, 'fade': 0.5}, 'fur': fur(2.2, 0.3, 0.25, 0.9), 'beard': {'goatee': 1, 'moustache': 0.8, 'side': 0.35, 'full': 0.3}, 'brow': {'thick': 0.95},
        'body': {'muscle': 0.75, 'lean': 0.4, 'belly': -0.9}, 'ink': [ink('front', 'wings', (-1.3, 0.4, 1.3, 2.0)), ink('front', 'skull', (-0.5, 0.8, 0.6, 2.2)), ink('front', 'scene', (-0.8, 0.9, 1.3, 2.2), ink=0.7), *full_arm('l', 'sleeve', (1, 1))],
    },
    'ufc-grant-dawson': {
        'hairColor': LIGHT_BROWN, 'beardColor': AUBURN, 'hair': {'line': 0.62, 'fade': 0.3}, 'fur': fur(0.9, 0.3, 0.2, 0.4), 'eyes': BLUE_EYES, 'beard': {'goatee': 0.6, 'moustache': 0.5, 'full': 0.3}, 'brow': {'thick': 0.65},
        'body': {'muscle': 0.9, 'belly': -0.6}, 'ink': [ink('fore_r', 'feather', (0, 0, 0.6, 0.9)), ink('fore_r', 'wings', (0, 0.1, 1, 0.8))],
    },
    'ufc-tofiq-musayev': {
        'tone': (214, 156, 128), 'hairColor': BLACK, 'hair': {'line': 0.5}, 'fur': fur(4.6, 2.6, 0.6, 1.3, 0.2), 'beard': {'full': 0.9, 'moustache': 0.5}, 'brow': {'thick': 1.2}, 'body': {'muscle': 1.0, 'shoulders': 0.4, 'belly': -0.8},
        'ink': [*full_arm('r', 'sleeve', (1, 1)), ink('upper_r', 'feather', (0, 0, 0.4, 0.5), color=RED_INK)],
    },
    'ufc-rafael-fiziev': {
        'style': 'long01', 'hairCut': -0.07, 'hairWave': 0.02, 'hairColor': (92, 64, 44), 'beardColor': BROWN, 'hair': {'line': 0.6}, 'fur': fur(0, 0, 0.9, 1.9, 1), 'eyes': HAZEL, 'beard': {'full': 1}, 'brow': {'thick': 0.95}, 'body': {'muscle': 1.1, 'shoulders': 0.5, 'chest': 0.4, 'belly': -0.7},
    },
    'ufc-renato-moicano': {
        'tone': (210, 148, 116), 'hairColor': DARK, 'hair': {'line': 0.66, 'fade': 0.5, 'recede': 0.05}, 'fur': fur(1.4, 0.2, 0.25, 0.7), 'eyes': HAZEL, 'beard': {'full': 0.55, 'goatee': 0.8, 'moustache': 0.7}, 'brow': {'thick': 0.9},
        'body': {'muscle': 0.75, 'belly': -0.7}, 'ink': [ink('front', 'script', (-1.1, 0.6, 1.3, 1.7)), ink('front', 'scene', (0.3, 1.0, 1.7, 2.3), ink=0.7), *full_arm('r', 'sleeve', (1, 1)), *full_arm('l', 'sleeve', (1, 1)), ink('neck', 'scene', (0.1, 1.3, 0.8, 2.2))],
    },
    'ufc-muhammad-saidov': {
        'tone': (232, 182, 160), 'hairColor': DARK, 'beardColor': (92, 62, 42), 'hair': {'line': 0.5}, 'fur': fur(2.6, 1.6, 0.7, 1.4), 'eyes': HAZEL, 'beard': {'full': 0.9}, 'brow': {'thick': 1.0}, 'body': {'muscle': 0.7, 'heavy': 0.2, 'belly': -0.3},
    },
    'ufc-abdul-rakhman-yakhyaev': {
        'tone': (230, 176, 152), 'hairColor': DARK, 'beardColor': (70, 46, 34), 'hair': {'line': 0.52, 'fade': 0.2}, 'fur': fur(2.2, 1.1, 0.7, 1.5), 'beard': {'full': 0.95, 'moustache': 0.5}, 'brow': {'thick': 1.15}, 'body': {'muscle': 0.9, 'heavy': 0.2, 'belly': -0.5}, 'ink': [CHEST_HAIR],
    },
    'ufc-abusupiyan-magomedov': {
        'tone': (226, 170, 134), 'hairColor': DARK, 'hair': {'line': 0.6, 'fade': 0.25}, 'fur': fur(1.0, 0.5, 0.3, 1.3), 'beard': {'full': 0.6, 'goatee': 1, 'moustache': 0.3}, 'brow': {'thick': 0.9}, 'body': {'muscle': 0.95, 'lean': 0.3, 'belly': -0.9},
    },
    'ufc-sharabutdin-magomedov': {
        'tone': (228, 172, 150), 'hairColor': (88, 44, 26), 'beardColor': (150, 62, 24), 'hair': {'line': 0.56}, 'fur': fur(4.8, 3.8, 2.2, 5.5, 0.8), 'eyes': BLUE_EYES, 'beard': {'full': 1, 'moustache': 0.35}, 'brow': {'thick': 0.7}, 'body': {'muscle': 0.9, 'belly': -0.8}, 'ink': [BELLY_HAIR],
    },
}
