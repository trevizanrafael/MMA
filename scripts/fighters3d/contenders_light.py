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
}
