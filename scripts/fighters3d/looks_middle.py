"""Peso-médio e meio-médio."""
from palette import *  # noqa: F403

MIDDLE = {
    'ufc-sean-strickland': {
        'hairColor': SHAVED, 'beardColor': BROWN, 'browColor': DARK, 'hair': {'cover': 0.6, 'recede': 0.08, 'line': 0.68}, 'fur': fur(0.1, 0.1), 'eyes': GREEN_EYES,
        'beard': {'full': 0.22}, 'brow': {'thick': 1.25}, 'body': {'muscle': 0.6, 'lean': 0.2, 'shoulders': 0.3, 'belly': -0.3}, 'ink': [CHEST_HAIR, BELLY_HAIR],
    },
    'ufc-khamzat-chimaev': {
        'hairColor': BLACK, 'hair': {'line': 0.5, 'sides': 1}, 'fur': fur(1.9, 1.3, 1.8, 2.8), 'eyes': HAZEL,
        'beard': {'full': 1, 'moustache': 0.15, 'goatee': 0.95}, 'brow': {'thick': 1.15}, 'body': {'muscle': 0.55, 'shoulders': 0.3}, 'ink': [CHEST_HAIR],
    },
    'ufc-dricus-du-plessis': {
        'hairColor': LIGHT_BROWN, 'hair': {'line': 0.64, 'fade': 0.4, 'sides': 0.7, 'recede': 0.05}, 'fur': fur(2.2, 0.5, 0.35, 0.6, 0.4), 'eyes': BLUE_EYES,
        'beard': {'full': 0.75}, 'brow': {'thick': 0.95}, 'body': {'muscle': 0.95, 'arms': 0.4, 'chest': 0.4, 'belly': -0.5},
    },
    'ufc-nassourdine-imavov': {
        'hairColor': BLACK, 'hair': {'line': 0.56, 'fade': 0.25, 'sides': 0.8}, 'fur': fur(1.2, 0.5, 1.0, 1.9),
        'beard': {'full': 1}, 'brow': {'thick': 1.15}, 'body': {'muscle': 0.75, 'lean': 0.3, 'belly': -0.6}, 'ink': [BELLY_HAIR],
    },
    'ufc-brendan-allen': {
        'style': 'long01', 'hairCut': -0.06, 'hairWave': 0.011, 'hairColor': BROWN, 'hair': {'line': 0.64}, 'fur': fur(0, 0), 'eyes': GREEN_EYES,
        'beard': {'full': 0.28, 'goatee': 0.35}, 'brow': {'thick': 1.05}, 'body': {'muscle': 0.55, 'belly': -0.1},
        'ink': [*full_arm('r', 'polynesian', (2, 2)), ink('front', 'polynesian', (-1.9, 0.35, -0.05, 2.3), round=True, repeat=(2, 2)), ink('front', 'script', (0.5, 0.8, 1.5, 1.5)), ink('front', 'feather', (-1.1, 2.5, -0.4, 3.6))],
    },
    'ufc-caio-borralho': {
        'tone': (196, 130, 92), 'hairColor': DARK, 'hair': {'line': 0.54, 'sides': 0.9}, 'fur': fur(3.6, 1.0, curl=0.4), 'brow': {'thick': 0.95},
        'body': {'muscle': 0.9, 'lean': 0.2, 'vShape': 0.4, 'belly': -0.7},
        'ink': [ink('upper_r', 'glyphs', (0.05, -0.1, 0.38, 1)), ink('fore_r', 'glyphs', (0, 0.05, 0.35, 0.95)), ink('front', 'glyphs', (-1.15, 0.3, -0.65, 1.5), seed=7), ink('front', 'glyphs', (0.85, 0.6, 1.3, 1.9), seed=8),
                ink('neck', 'script', (-0.55, 1.6, 0.35, 2.15)), ink('front', 'script', (-1.5, 2.1, -0.75, 4.4), repeat=(1, 3))],
    },
    'ufc-islam-makhachev': {
        'hairColor': BLACK, 'hair': {'line': 0.56, 'cover': 1}, 'fur': fur(0.5, 0.35, 1.2, 2.2), 'eyes': HAZEL,
        'beard': {'full': 1, 'moustache': 0.25, 'goatee': 0.9}, 'brow': {'thick': 1.2}, 'body': {'muscle': 0.65, 'belly': -0.35}, 'ink': [CHEST_HAIR],
    },
    'ufc-carlos-prates': {
        'tone': (188, 126, 96), 'hairColor': BLACK, 'hair': {'line': 0.56, 'fade': 0.45, 'sides': 0.55}, 'fur': fur(1.3, 0.25, 0.1, 0.2, 1),
        'beard': {'moustache': 0.45, 'goatee': 0.3}, 'brow': {'thick': 0.85}, 'body': {'muscle': 0.5, 'lean': 0.5, 'belly': -0.6},
        'ink': [ink('front', 'motto', (-1.3, 0.65, 1.3, 2.1), seed=21), *full_arm('r'), ink('fore_l', 'lion', (0, 0.05, 1, 0.9), repeat=(2, 1)), ink('fore_l', 'rose', (0, 0.5, 0.6, 0.95), color=RED_INK),
                ink('upper_l', 'script', (0, 0.2, 0.7, 0.8)), ink('neck', 'glyphs', (-0.17, 1.55, 0.13, 2.25), seed=5)],
    },
    'ufc-ian-machado-garry': {
        'hairColor': LIGHT_BROWN, 'hair': {'line': 0.64, 'cover': 0.85}, 'fur': fur(0.35, 0.2), 'eyes': BLUE_EYES,
        'beard': {'goatee': 0.35, 'moustache': 0.3, 'side': 0.1}, 'brow': {'thick': 0.75, 'cover': 0.65}, 'body': {'muscle': 0.55, 'lean': 0.45, 'belly': -0.6},
        'ink': [ink('front', 'bird', (-1.15, 0.5, -0.5, 1.3)), ink('front', 'bird', (0.5, 0.5, 1.15, 1.3)), ink('front', 'script', (-1.5, 2.5, -0.9, 3.2)), ink('fore_l', 'script', (0, 0.3, 0.4, 0.8))],
    },
    'ufc-michael-morales': {
        'tone': (172, 104, 70), 'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.6, 'sides': 0.4}, 'fur': fur(3.6, 0.3, 0.15, 0.3, 1),
        'beard': {'goatee': 0.5, 'moustache': 0.4, 'width': 0.25}, 'brow': {'thick': 0.95}, 'body': {'muscle': 1, 'vShape': 0.7, 'belly': -0.8, 'chest': 0.4},
        'ink': [ink('neck', 'wings', (-0.6, 1.5, 0.6, 2.4)), ink('front', 'sun', (-1.35, 0.7, -0.2, 2.0)), ink('front', 'feather', (0.4, 1.1, 1.2, 1.9)), *full_arm('r'), ink('fore_l', 'polynesian', (0, 0.0, 1, 0.97), repeat=(2, 1)),
                ink('front', 'rose', (-1.7, 2.2, -0.95, 3.1))],
    },
    'ufc-jack-della-maddalena': {
        'hairColor': (132, 88, 54), 'beardColor': (150, 84, 44), 'hair': {'line': 0.62, 'fade': 0.45, 'sides': 0.6}, 'fur': fur(1.9, 0.3, 0.6, 1.0), 'eyes': BLUE_EYES,
        'beard': {'full': 0.9, 'side': 0.6}, 'brow': {'thick': 0.75, 'cover': 0.6}, 'body': {'muscle': 0.75, 'belly': -0.5},
    },
    'ufc-sean-brady': {
        'hairColor': DARK, 'hair': {'line': 0.58, 'fade': 0.3, 'sides': 0.8}, 'fur': fur(0.8, 0.4, 0.9, 1.5), 'eyes': HAZEL,
        'beard': {'full': 1}, 'brow': {'thick': 1.15}, 'body': {'muscle': 0.75, 'chest': 0.3, 'belly': -0.35},
        'ink': [*full_arm('r', 'waves', (2, 2)), *full_arm('l', 'waves', (2, 2)), ink('front', 'script', (-1.3, 0.55, 1.3, 1.5), repeat=(1, 1)), ink('front', 'skull', (-1.0, 1.1, 0.2, 2.5)), ink('front', 'cross', (-0.45, 1.3, 0.55, 3.0)),
                ink('front', 'beast', (0.6, 0.7, 1.6, 2.2)), ink('front', 'scene', (0.3, 2.6, 1.2, 4.3), round=True), ink('neck', 'rose', (0.1, 1.3, 0.7, 2.2), color=RED_INK), ink('neck', 'rose', (-0.75, 1.3, -0.1, 2.2), color=RED_INK), ink('fore_l', 'waves', (0, 0, 0.5, 0.9), color=(176, 92, 40), ink=0.5)],
    },
}
