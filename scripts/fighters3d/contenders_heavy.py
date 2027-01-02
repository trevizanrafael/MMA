"""Do sexto ao décimo quinto, e quem mais aparece na lista: peso-pesado, meio-pesado e médio."""
from palette import *  # noqa: F403

CONTENDERS_HEAVY = {
    'ufc-rizvan-kuniev': {
        'hairColor': DARK, 'hair': {'line': 0.5, 'fade': 0.1}, 'fur': fur(1.6, 0.8, 1.0, 1.9), 'beard': {'full': 1}, 'brow': {'thick': 1.25},
        'body': {'muscle': 0.35, 'heavy': 0.3, 'soft': 0.35, 'belly': 0.3}, 'ink': [CHEST_HAIR, BELLY_HAIR],
    },
    'ufc-curtis-blaydes': {
        'tone': (168, 112, 88), 'hairColor': BLACK, 'hair': {'line': 0.6, 'fade': 0.3, 'rows': 5}, 'fur': fur(1.2, 0.4, 1.2, 2.3, 1), 'beard': {'full': 1}, 'brow': {'thick': 1.05},
        'body': {'muscle': 0.75, 'heavy': 0.35, 'shoulders': 0.4, 'belly': 0.15}, 'ink': [ink('upper_r', 'polynesian', (-0.1, -0.2, 0.55, 0.85), repeat=(1, 1)), ink('upper_r', 'waves', (0, -0.15, 0.5, 0.8), round=True), CHEST_HAIR],
    },
    'ufc-johnny-walker': {
        'tone': (206, 140, 104), 'hairColor': BLACK, 'hair': {'line': 0.64, 'fade': 0.6, 'sides': 0.4}, 'fur': fur(1.6, 0.2, 0.5, 1.6, 1), 'bun': True, 'eyes': HAZEL,
        'beard': {'goatee': 1, 'moustache': 0.6, 'side': 0.3, 'full': 0.35}, 'brow': {'thick': 1.0}, 'body': {'muscle': 0.75, 'vShape': 0.4, 'belly': -0.45, 'legLength': 0.4},
    },
    'ufc-vitor-petrino': {
        'tone': (202, 136, 100), 'hairColor': BLACK, 'hair': {'line': 0.64, 'fade': 0.5, 'sides': 0.4}, 'fur': fur(0.5, 0.1, 0.4, 0.8), 'beard': {'full': 0.75, 'moustache': 0.9, 'goatee': 0.9}, 'brow': {'thick': 1.35},
        'body': {'muscle': 0.7, 'heavy': 0.15, 'belly': -0.15}, 'ink': [ink('upper_r', 'scene', (-0.1, -0.1, 0.7, 0.55)), ink('upper_r', 'star', (0, 0.6, 0.5, 1)), *full_arm('r', 'sleeve', (1, 2))[1:], ink('upper_l', 'scene', (0, 0.4, 0.6, 0.9)), ink('fore_l', 'sleeve', (0, 0, 0.8, 0.8))],
    },
    'ufc-mario-pinto': {
        'tone': (178, 114, 84), 'hairColor': BLACK, 'hair': {'line': 0.62, 'fade': 0.5}, 'fur': fur(1.1, 0.2, 0.7, 1.3, 1), 'beard': {'full': 0.95, 'moustache': 0.8}, 'brow': {'thick': 1.2},
        'body': {'muscle': 0.7, 'heavy': 0.3, 'belly': 0.1}, 'ink': [BELLY_HAIR],
    },
    'ufc-valter-walker': {
        'hairColor': SHAVED, 'beardColor': AUBURN, 'browColor': BROWN, 'hair': {'line': 0.72, 'cover': 0.5, 'recede': 0.06}, 'fur': fur(0.1, 0.1, 1.1, 3.6), 'eyes': HAZEL,
        'beard': {'full': 1, 'moustache': 0.5}, 'brow': {'thick': 0.75}, 'body': {'muscle': 0.5, 'heavy': 0.25, 'belly': 0.1},
    },
    'ufc-waldo-cortes-acosta': {
        'tone': (174, 112, 78), 'hairColor': BLACK, 'hair': {'line': 0.62, 'fade': 0.45}, 'fur': fur(0.9, 0.3, 0.9, 1.6, 1), 'beard': {'full': 1}, 'brow': {'thick': 1.05},
        'body': {'muscle': 0.5, 'heavy': 0.45, 'soft': 0.3, 'belly': 0.35},
    },
    'ufc-brando-pericic': {
        'hairColor': DARK, 'hair': {'line': 0.62, 'fade': 0.55, 'sides': 0.5}, 'fur': fur(1.3, 0.15, 0.3, 1.0), 'beard': {'goatee': 1, 'moustache': 0.9, 'side': 0.3, 'full': 0.3}, 'brow': {'thick': 1.15},
        'body': {'muscle': 0.55, 'heavy': 0.35, 'belly': 0.15}, 'ink': [CHEST_HAIR],
    },
    'ufc-serghei-spivac': {
        'hairColor': SHAVED, 'browColor': LIGHT_BROWN, 'hair': {'line': 0.72, 'cover': 0.4}, 'fur': fur(0, 0), 'eyes': GRAY_EYES, 'beard': {'full': 0.12}, 'brow': {'thick': 0.65, 'cover': 0.6},
        'body': {'muscle': 0.35, 'heavy': 0.3, 'soft': 0.35, 'belly': 0.3}, 'ink': [ink('front', 'lion', (-1.5, 0.5, -0.1, 2.2)), *full_arm('r', 'sleeve', (1, 1)), ink('fore_l', 'scene', (0, 0.2, 0.8, 0.95))],
    },
    'ufc-tallison-teixeira': {
        'tone': (212, 150, 112), 'hairColor': BLACK, 'hair': {'line': 0.68, 'recede': 0.05}, 'fur': fur(0.3, 0.2, 0.8, 1.5), 'beard': {'full': 0.95}, 'brow': {'thick': 1.1},
        'body': {'muscle': 0.35, 'heavy': 0.25, 'soft': 0.3, 'belly': 0.25, 'legLength': 0.5},
        'ink': [ink('front', 'sun', (-0.6, 0.9, 0.6, 2.5), ink=0.8), ink('front', 'beast', (-0.1, 3.0, 1.5, 5.0)), ink('front', 'script', (-1.6, 2.7, -0.9, 3.4)), *full_arm('l', 'sleeve', (1, 1)), ink('upper_l', 'skull', (0, 0.1, 0.6, 0.8)), ink('fore_r', 'script', (0, 0.1, 0.5, 0.7))],
    },
    'ufc-dominick-reyes': {
        'tone': (210, 148, 112), 'hairColor': BLACK, 'hair': {'line': 0.64, 'fade': 0.35, 'recede': 0.05}, 'fur': fur(1.4, 0.3, 0.5, 0.9), 'beard': {'full': 0.9}, 'brow': {'thick': 1.05},
        'body': {'muscle': 0.55, 'belly': -0.2, 'legLength': 0.3}, 'ink': [CHEST_HAIR],
    },
    'ufc-khalil-rountree-jr': {
        'tone': (168, 112, 86), 'hairColor': SHAVED, 'beardColor': BLACK, 'browColor': BLACK, 'hair': {'line': 0.7, 'cover': 0.5}, 'fur': fur(0, 0, 0.5, 1.0, 1), 'beard': {'full': 0.8, 'moustache': 0.8}, 'brow': {'thick': 1.0},
        'body': {'muscle': 1.0, 'vShape': 0.5, 'shoulders': 0.4, 'belly': -0.6},
        'ink': [ink('front', 'scene', (-1.6, 0.4, 1.6, 2.4)), ink('front', 'letters', (-1.2, 0.5, 1.2, 1.3), ink=0.7), ink('front', 'portraits', (-0.9, 2.6, -0.2, 3.6)), ink('front', 'cross', (0.1, 2.5, 0.6, 3.5)), ink('front', 'script', (-0.8, 3.8, 0.8, 4.9)), ink('neck', 'sleeve', (-0.6, 1.3, 0.6, 2.2)), *full_arm('r'), *full_arm('l')],
    },
    'ufc-reinier-de-ridder': {
        'tone': (218, 162, 132),
        'hairColor': BROWN, 'hair': {'line': 0.64, 'fade': 0.3, 'recede': 0.06}, 'fur': fur(1.1, 0.4, 0.3, 0.5), 'eyes': BLUE_EYES, 'beard': {'full': 0.75}, 'brow': {'thick': 0.9},
        'body': {'muscle': 0.65, 'lean': 0.6, 'belly': -0.9, 'legLength': 0.3}, 'ink': [CHEST_HAIR],
    },
    'ufc-alonzo-menifield': {
        'tone': (140, 88, 66), 'hairColor': BLACK, 'hair': {'line': 0.62, 'fade': 0.7, 'sides': 0.2}, 'fur': fur(5.5, 0.1, 0.1, 0.4, 1), 'beard': {'goatee': 0.7, 'moustache': 0.45, 'side': 0.12}, 'brow': {'thick': 0.95},
        'body': {'muscle': 1.2, 'chest': 0.8, 'shoulders': 0.6, 'arms': 0.5, 'belly': -0.3},
    },
    'ufc-bogdan-guskov': {
        'hairColor': SHAVED, 'browColor': SANDY, 'hair': {'line': 0.72, 'cover': 0.2}, 'fur': fur(0, 0), 'eyes': BLUE_EYES, 'brow': {'thick': 0.55, 'cover': 0.45},
        'body': {'muscle': 0.5, 'heavy': 0.15, 'belly': 0.05},
    },
    'ufc-robert-whittaker': {
        'tone': (206, 144, 114), 'hairColor': DARK, 'hair': {'line': 0.64, 'fade': 0.3, 'recede': 0.05, 'cover': 0.9}, 'fur': fur(0.5, 0.2, 0.25, 2.4), 'beard': {'goatee': 1, 'moustache': 0.6, 'side': 0.25}, 'brow': {'thick': 0.95},
        'body': {'muscle': 0.9, 'shoulders': 0.3, 'belly': -0.5}, 'ink': [ink('upper_r', 'polynesian', (0, -0.3, 1, 0.75), repeat=(1, 1)), ink('front', 'waves', (-1.75, 0.1, -0.7, 1.2), round=True), ink('front', 'star', (0.6, 0.6, 1.3, 2.1), repeat=(2, 3), ink=0.8)],
    },
    'ufc-azamat-murzakanov': {
        'hairColor': SHAVED, 'beardColor': BLACK, 'browColor': BLACK, 'hair': {'line': 0.72, 'cover': 0.5}, 'fur': fur(0, 0, 1.0, 1.7), 'eyes': HAZEL, 'beard': {'full': 1}, 'brow': {'thick': 1.05},
        'body': {'muscle': 0.7, 'heavy': 0.3, 'belly': 0.15}, 'ink': [CHEST_HAIR],
    },
    'ufc-modestas-bukauskas': {
        'hairColor': DARK, 'hair': {'line': 0.62, 'fade': 0.6, 'sides': 0.4}, 'fur': fur(1.8, 0.2, 0.2, 0.6), 'beard': {'goatee': 0.9, 'moustache': 0.9, 'side': 0.3, 'full': 0.3}, 'brow': {'thick': 1.05},
        'body': {'muscle': 0.75, 'lean': 0.3, 'belly': -0.7}, 'ink': [ink('upper_l', 'script', (0, 0, 0.5, 0.6)), ink('fore_l', 'wings', (0, 0.05, 0.9, 0.8))],
    },
    'ufc-joe-pyfer': {
        'hairColor': BROWN, 'beardColor': (128, 62, 30), 'hair': {'line': 0.68, 'recede': 0.1, 'cover': 0.8}, 'fur': fur(0.4, 0.2, 0.7, 2.2), 'eyes': BLUE_EYES, 'beard': {'full': 0.95}, 'brow': {'thick': 0.7},
        'body': {'muscle': 1.0, 'shoulders': 0.5, 'chest': 0.4, 'belly': -0.7},
    },
    'ufc-gregory-rodrigues': {
        'tone': (172, 108, 70), 'hairColor': SHAVED, 'browColor': BLACK, 'hair': {'line': 0.72, 'cover': 0.4}, 'fur': fur(0, 0), 'beard': {'full': 0.1}, 'brow': {'thick': 0.75},
        'body': {'muscle': 1.1, 'vShape': 0.5, 'shoulders': 0.4, 'belly': -0.7},
    },
    'ufc-anthony-hernandez': {
        'tone': (204, 142, 106), 'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.35}, 'fur': fur(2.8, 0.9, 0.6, 1.1, 0.5), 'beard': {'full': 0.9}, 'brow': {'thick': 1.15},
        'body': {'muscle': 0.6, 'belly': -0.3}, 'ink': [ink('front', 'wings', (-1.5, 0.2, 1.5, 1.7)), ink('front', 'rose', (-1.3, 1.1, -0.2, 2.2), color=RED_INK), ink('front', 'rose', (0.5, 1.1, 1.3, 2.0), color=RED_INK), ink('front', 'script', (0.1, 1.9, 1.2, 2.6)), ink('upper_r', 'polynesian', (0, -0.25, 1, 1), repeat=(1, 1)), ink('front', 'cross', (-1.7, 2.6, -1.0, 4.0)), *full_arm('l', 'sleeve', (1, 1)), ink('fore_r', 'scene', (0, 0.3, 0.6, 0.9))],
    },
    'ufc-ikram-aliskerov': {
        'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.1}, 'fur': fur(1.1, 0.7, 0.9, 1.7), 'beard': {'full': 1, 'moustache': 0.55}, 'brow': {'thick': 1.1}, 'body': {'muscle': 0.85, 'shoulders': 0.3, 'belly': -0.3},
    },
    'ufc-roman-kopylov': {
        'tone': (214, 150, 110), 'hairColor': BROWN, 'hair': {'line': 0.54}, 'fur': fur(6.2, 4.6, curl=1), 'eyes': HAZEL, 'brow': {'thick': 0.75}, 'body': {'muscle': 0.75, 'belly': -0.4},
    },
    'ufc-christian-leroy-duncan': {
        'tone': (176, 116, 84), 'hairColor': SHAVED, 'beardColor': BLACK, 'browColor': BLACK, 'hair': {'line': 0.72, 'cover': 0.4}, 'fur': fur(0, 0, 0.5, 1.0, 1), 'beard': {'full': 0.9, 'moustache': 0.5}, 'brow': {'thick': 1.0},
        'body': {'muscle': 0.75, 'vShape': 0.4, 'belly': -0.4, 'legLength': 0.3},
    },
}
