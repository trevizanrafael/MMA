"""Do sexto ao décimo quinto, e quem mais aparece na lista: pena, galo e mosca."""
from palette import *  # noqa: F403

CONTENDERS_LIGHT = {
    'ufc-aljamain-sterling': {
        'tone': (146, 90, 66), 'hairColor': BLACK, 'hair': {'line': 0.62, 'fade': 0.45}, 'fur': fur(1.4, 0.3, 1.0, 1.7, 1), 'beard': {'full': 1}, 'brow': {'thick': 1.2},
        'body': {'muscle': 1.1, 'vShape': 0.5, 'shoulders': 0.4, 'belly': -0.9},
    },
    'ufc-arnold-allen': {
        'tone': (228, 180, 146), 'hairColor': LIGHT_BROWN, 'beardColor': (136, 84, 48), 'hair': {'line': 0.5, 'fade': 0.1}, 'fur': fur(2.6, 1.2, 0.2, 0.7), 'eyes': BLUE_EYES, 'beard': {'goatee': 0.8, 'moustache': 0.9, 'full': 0.3}, 'brow': {'thick': 0.85},
        'body': {'muscle': 0.8, 'lean': 0.4, 'belly': -0.9},
    },
    'ufc-pat-sabatini': {
        'tone': (222, 160, 132), 'hairColor': BROWN, 'beardColor': LIGHT_BROWN, 'hair': {'line': 0.62, 'fade': 0.5}, 'fur': fur(1.2, 0.15, 0.3, 0.6), 'eyes': HAZEL, 'beard': {'full': 0.8}, 'brow': {'thick': 0.8}, 'body': {'muscle': 0.9, 'belly': -0.8},
    },
    'ufc-youssef-zalal': {
        'tone': (200, 132, 94), 'hairColor': BLACK, 'hair': {'line': 0.6, 'fade': 0.5}, 'fur': fur(1.0, 0.2, 0.6, 1.1), 'beard': {'full': 0.95, 'moustache': 0.4}, 'brow': {'thick': 1.05}, 'body': {'muscle': 0.75, 'belly': -0.7},
    },
    'ufc-aaron-pico': {
        'tone': (212, 148, 112), 'hairColor': BLACK, 'hair': {'line': 0.6, 'fade': 0.3}, 'fur': fur(2.6, 0.5, 0.2, 0.7, 0.3), 'beard': {'full': 0.5, 'goatee': 1, 'moustache': 0.8}, 'brow': {'thick': 1.2}, 'body': {'muscle': 1.0, 'belly': -0.9},
    },
    'ufc-joanderson-brito': {
        'tone': (192, 124, 90), 'hairColor': BLACK, 'hair': {'line': 0.62, 'fade': 0.35}, 'fur': fur(1.0, 0.3, 0.1, 0.2), 'beard': {'moustache': 0.6, 'goatee': 0.3}, 'brow': {'thick': 0.9}, 'body': {'muscle': 1.0, 'belly': -0.9},
        'ink': [ink('front', 'polynesian', (-1.75, 0.2, 1.75, 2.1), repeat=(2, 1)), ink('front', 'sun', (-1.2, 0.9, 0.0, 2.2)), ink('front', 'waves', (0.2, 0.3, 1.6, 1.7), round=True), ink('front', 'script', (-0.7, 2.2, 1.1, 2.9)), ink('front', 'portraits', (-0.3, 2.9, 1.3, 5.0)),
                ink('neck', 'polynesian', (-0.7, 1.2, 0.7, 2.3)), ink('upper_r', 'rose', (0, -0.1, 0.7, 0.5)), ink('upper_r', 'polynesian', (0, 0.45, 1, 1), repeat=(1, 1)), ink('fore_r', 'waves', (0, 0, 1, 0.95)), ink('upper_l', 'polynesian', (0, -0.2, 1, 1), repeat=(1, 1)), ink('fore_l', 'waves', (0, 0, 1, 0.95))],
    },
    'ufc-steve-garcia': {
        'tone': (222, 162, 130), 'hairColor': DARK, 'beardColor': BROWN, 'hair': {'line': 0.58, 'fade': 0.3}, 'fur': fur(0.9, 0.3, 0.15, 0.4), 'eyes': HAZEL, 'beard': {'full': 0.5, 'moustache': 0.5}, 'brow': {'thick': 0.95}, 'body': {'muscle': 0.75, 'belly': -0.7},
    },
    'ufc-jamall-emmers': {
        'tone': (168, 106, 78), 'hairColor': SHAVED, 'beardColor': BLACK, 'browColor': BLACK, 'hair': {'line': 0.72, 'cover': 0.3}, 'fur': fur(0, 0, 0.1, 0.8, 1), 'beard': {'goatee': 1, 'moustache': 0.8, 'side': 0.1}, 'brow': {'thick': 1.05}, 'body': {'muscle': 0.95, 'belly': -0.8},
        'ink': [ink('front', 'lion', (-1.3, 0.6, -0.2, 2.1)), ink('front', 'beast', (0.3, 0.6, 1.4, 2.0)), ink('front', 'bird', (-1.4, 2.5, -0.5, 3.4)), ink('front', 'scene', (-0.6, 3.4, 0.9, 4.8)), ink('upper_r', 'beast', (0, 0, 0.5, 0.5)), ink('fore_r', 'glyphs', (0, 0.1, 0.8, 0.9)), *full_arm('l', 'sleeve', (1, 1))],
    },
    'ufc-nathaniel-wood': {
        'tone': (222, 166, 138), 'hairColor': BROWN, 'hair': {'line': 0.58, 'fade': 0.4}, 'fur': fur(2.8, 0.4, 0.2, 0.6), 'eyes': HAZEL, 'beard': {'full': 0.65, 'goatee': 0.8, 'moustache': 0.7}, 'brow': {'thick': 1.0}, 'body': {'muscle': 0.8, 'belly': -0.8}, 'ink': [CHEST_HAIR],
    },
    'ufc-cory-sandhagen': {
        'tone': (228, 180, 156), 'hairColor': BROWN, 'beardColor': (138, 78, 44), 'hair': {'line': 0.6, 'fade': 0.4}, 'fur': fur(3.6, 0.5, 0.3, 0.6), 'eyes': HAZEL, 'beard': {'full': 0.85}, 'brow': {'thick': 0.8},
        'body': {'muscle': 0.65, 'lean': 0.6, 'belly': -1, 'legLength': 0.3}, 'ink': [ink('front', 'feather', (-1.9, 1.3, -1.5, 2.4)), CHEST_HAIR],
    },
    'ufc-david-martinez': {
        'tone': (204, 136, 96), 'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.5}, 'fur': fur(1.9, 0.2), 'brow': {'thick': 1.0}, 'body': {'muscle': 0.8, 'belly': -0.8},
    },
    'ufc-raul-rosas-jr': {
        'tone': (210, 144, 108), 'hairColor': BLACK, 'hair': {'line': 0.54}, 'fur': fur(5.0, 3.4, curl=1), 'brow': {'thick': 1.1}, 'body': {'muscle': 0.7, 'belly': -0.8},
    },
    'ufc-marcus-mcghee': {
        'tone': (202, 142, 110), 'hairColor': DARK, 'hair': {'line': 0.64, 'rows': 9, 'recede': 0.05}, 'fur': fur(0.7, 0.5, 0.1, 0.5), 'eyes': HAZEL, 'beard': {'goatee': 0.7, 'moustache': 0.4}, 'brow': {'thick': 0.6}, 'body': {'muscle': 0.9, 'belly': -1},
        'ink': [ink('front', 'script', (-0.9, 0.7, 1.0, 1.4)), ink('upper_r', 'script', (0, -0.2, 0.5, 0.25)), ink('upper_r', 'scene', (0, 0.25, 0.9, 0.9)), ink('fore_r', 'glyphs', (0, 0, 0.9, 0.9)), *full_arm('l', 'sleeve', (1, 1))],
    },
    'ufc-payton-talbott': {
        'tone': (216, 158, 110), 'hairColor': BLACK, 'hair': {'line': 0.58}, 'fur': fur(3.8, 2.2, 0.15, 0.25, 1), 'beard': {'full': 0.6}, 'brow': {'thick': 1.3}, 'body': {'muscle': 0.6, 'lean': 0.4, 'belly': -0.7},
        'ink': [ink('front', 'solid', (0.1, 2.4, 0.65, 2.95), round=True), ink('front', 'feather', (1.0, 2.3, 1.4, 3.9))],
    },
    'ufc-montel-jackson': {
        'tone': (142, 90, 68), 'hairColor': BLACK, 'hair': {'line': 0.62}, 'fur': fur(1.2, 0.9, 0.7, 1.3, 1), 'beard': {'full': 0.95}, 'brow': {'thick': 0.95}, 'body': {'muscle': 0.85, 'lean': 0.4, 'belly': -0.9}, 'ink': [ink('front', 'letters', (-1.2, 0.7, 1.2, 1.4), ink=0.8)],
    },
    'ufc-aiemann-zahabi': {
        'tone': (220, 164, 134), 'hairColor': BLACK, 'hair': {'line': 0.68, 'recede': 0.05, 'cover': 0.7}, 'fur': fur(0.25, 0.2, 0.9, 1.4), 'beard': {'full': 1}, 'brow': {'thick': 1.25}, 'body': {'muscle': 0.75, 'belly': -0.9}, 'ink': [CHEST_HAIR, CHEST_HAIR, BELLY_HAIR],
    },
    'ufc-bryce-mitchell': {
        'tone': (224, 166, 142), 'hairColor': LIGHT_BROWN, 'beardColor': (132, 84, 54), 'hair': {'line': 0.5}, 'fur': fur(2.2, 1.4, 0.2, 0.5), 'eyes': BLUE_EYES, 'beard': {'full': 0.6, 'goatee': 0.7}, 'brow': {'thick': 0.75}, 'body': {'muscle': 0.75, 'belly': -0.7},
    },
    'ufc-marlon-vera': {
        'tone': (216, 156, 120), 'hairColor': DARK, 'hair': {'line': 0.62, 'recede': 0.05}, 'fur': fur(4.6, 4.2, 0.3, 1.9, 0.9), 'eyes': HAZEL, 'beard': {'goatee': 1, 'moustache': 1, 'side': 0.25}, 'brow': {'thick': 1.05}, 'body': {'muscle': 0.75, 'lean': 0.3, 'belly': -0.9},
        'ink': [ink('front', 'scene', (-1.7, 0.1, 1.7, 1.1), ink=0.8), ink('front', 'letters', (-1.2, 1.0, 1.2, 1.9)), ink('front', 'script', (-0.5, 0.5, 0.8, 1.0)), ink('front', 'portraits', (-0.1, 2.6, 1.0, 5.0)), ink('front', 'scene', (-1.6, 2.6, -0.1, 4.4), ink=0.75), ink('front', 'glyphs', (1.2, 2.3, 1.8, 3.8)), ink('neck', 'rose', (-0.7, 1.2, 0.7, 2.3)), *full_arm('r', 'sleeve', (1, 1)), ink('upper_r', 'portraits', (0, 0, 0.6, 0.6)), *full_arm('l', 'sleeve', (1, 1))],
    },
    'ufc-pavel-andrusca': {
        'tone': (216, 156, 120), 'hairColor': DARK, 'hair': {'line': 0.58, 'fade': 0.35}, 'fur': fur(1.8, 0.4), 'eyes': HAZEL, 'brow': {'thick': 0.9}, 'body': {'muscle': 0.9, 'shoulders': 0.3, 'belly': -0.7},
    },
    'ufc-kyoji-horiguchi': {
        'tone': (214, 150, 110), 'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.35}, 'fur': fur(1.5, 0.4), 'brow': {'thick': 0.8}, 'body': {'muscle': 0.95, 'belly': -0.9},
    },
    'ufc-amir-albazi': {
        'tone': (218, 158, 128), 'hairColor': BLACK, 'hair': {'line': 0.56, 'fade': 0.3}, 'fur': fur(2.2, 0.5, 0.9, 1.5), 'beard': {'full': 1}, 'brow': {'thick': 1.5, 'mono': 0.3}, 'body': {'muscle': 1.0, 'belly': -0.9}, 'ink': [CHEST_HAIR, BELLY_HAIR],
    },
    'ufc-brandon-moreno': {
        'tone': (220, 160, 124), 'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.45}, 'fur': fur(2.6, 0.3, 0.05, 0.15), 'beard': {'full': 0.2, 'moustache': 0.3}, 'brow': {'thick': 1.0}, 'body': {'muscle': 0.6, 'belly': -0.4},
        'ink': [ink('front', 'sun', (0.4, 0.7, 1.5, 2.1), color=(36, 110, 62)), ink('front', 'lion', (0.55, 0.9, 1.35, 2.0), color=RED_INK), ink('front', 'feather', (-1.5, 0.1, -0.4, 1.1)), ink('upper_r', 'scene', (0, 0, 0.7, 0.8)), ink('fore_r', 'portraits', (0, 0.05, 0.6, 0.9)), ink('fore_l', 'glyphs', (0.1, 0.2, 0.4, 0.9))],
    },
    'ufc-asu-almabayev': {
        'tone': (218, 158, 118), 'hairColor': BLACK, 'hair': {'line': 0.62, 'fade': 0.25}, 'fur': fur(0.6, 0.3, 0.05, 0.4), 'beard': {'goatee': 0.5, 'moustache': 0.15}, 'brow': {'thick': 0.85}, 'body': {'muscle': 0.9, 'belly': -1},
    },
    'ufc-ramazan-temirov': {
        'tone': (214, 150, 112), 'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.35}, 'fur': fur(2.2, 0.5, 0.05, 0.8), 'beard': {'goatee': 0.75, 'moustache': 0.2}, 'brow': {'thick': 1.05}, 'body': {'muscle': 1.0, 'belly': -0.9},
    },
    'ufc-su-mudaerji': {
        'tone': (220, 160, 110), 'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.45}, 'fur': fur(2.2, 0.3, 0.05, 0.3), 'beard': {'goatee': 0.3}, 'brow': {'thick': 0.75}, 'body': {'muscle': 0.75, 'lean': 0.5, 'belly': -1},
    },
    'ufc-mitch-raposo': {
        'tone': (220, 162, 134), 'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.5}, 'fur': fur(4.0, 0.4, 0.3, 0.7, 0.5), 'beard': {'full': 0.7, 'moustache': 0.5}, 'brow': {'thick': 1.15}, 'body': {'muscle': 0.85, 'belly': -0.7}, 'ink': [ink('fore_l', 'rose', (0, 0, 1, 0.9))],
    },
    'ufc-imanol-rodriguez': {
        'tone': (218, 154, 116), 'hairColor': BLACK, 'hair': {'line': 0.56}, 'fur': fur(4.6, 3.6, curl=1), 'brow': {'thick': 1.0}, 'body': {'muscle': 0.95, 'belly': -0.9},
        'ink': [ink('front', 'beast', (-1.7, 0.3, -0.1, 2.3)), ink('front', 'waves', (-1.7, 0.1, -0.6, 1.1)), ink('upper_r', 'scene', (0, -0.25, 1, 0.7)), ink('upper_r', 'bird', (0, 0.6, 0.6, 1)), ink('fore_r', 'portraits', (0, 0.1, 0.7, 0.9)), ink('front', 'rose', (-1.6, 2.7, -1.0, 3.9)), ink('fore_l', 'star', (0.1, 0.3, 0.3, 0.5))],
    },
    'ufc-jafel-filho': {
        'tone': (204, 136, 92), 'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.35}, 'fur': fur(1.5, 0.4), 'brow': {'thick': 1.1}, 'body': {'muscle': 0.75, 'lean': 0.6, 'belly': -1},
    },
    'ufc-rei-tsuruya': {
        'tone': (226, 172, 138), 'hairColor': (232, 200, 130), 'browColor': DARK, 'hair': {'line': 0.5}, 'fur': fur(3.8, 2.6), 'brow': {'thick': 0.6}, 'body': {'muscle': 0.75, 'belly': -0.9},
    },
    'ufc-patricio-pitbull': {
        'tone': (222, 158, 122), 'hairColor': BLACK, 'hair': {'line': 0.58, 'fade': 0.3}, 'fur': fur(0.8, 0.4, 0.6, 1.5), 'eyes': HAZEL, 'beard': {'full': 1}, 'brow': {'thick': 1.15}, 'body': {'muscle': 1.0, 'shoulders': 0.3, 'belly': -0.6}, 'ink': [CHEST_HAIR],
    },
}
