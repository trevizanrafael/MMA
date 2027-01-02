"""Do sexto ao décimo quinto, e quem mais aparece na lista: divisões femininas."""
from looks_women import braided, tail
from palette import *  # noqa: F403

CONTENDERS_WOMEN = {
    'ufc-yana-santos': tail((150, 124, 96)) | {
        'tone': (222, 164, 134), 'browColor': LIGHT_BROWN, 'eyes': HAZEL, 'brow': {'thick': 0.65}, 'body': {'muscle': 0.9, 'belly': -0.6},
    },
    'ufc-chelsea-chandler': tail(DARK) | {
        'tone': (232, 182, 164), 'eyes': HAZEL, 'brow': {'thick': 0.75}, 'body': {'muscle': 0.55, 'soft': 0.3},
    },
    'ufc-karol-rosa': tail(LIGHT_BROWN) | {
        'tone': (218, 158, 124), 'browColor': BROWN, 'eyes': HAZEL, 'brow': {'thick': 0.75}, 'body': {'muscle': 0.75, 'belly': -0.35},
        'ink': [ink('front', 'script', (-0.3, 0.3, 1.0, 0.9)), ink('front', 'feather', (-0.7, 0.05, 0.5, 0.4)), ink('upper_r', 'bird', (0, 0, 0.5, 0.35)), ink('upper_r', 'motto', (0, 0.35, 0.5, 0.95)), ink('fore_r', 'motto', (0, 0, 0.5, 0.6)), ink('fore_l', 'sleeve', (0, 0, 0.9, 0.9))],
    },
    'ufc-jacqueline-cavalcanti': {
        'tone': (214, 146, 96), 'hairColor': (34, 24, 20), 'hair': {'line': 0.58}, 'fur': fur(4.4, 5.0, curl=1), 'eyes': HAZEL, 'brow': {'thick': 0.75}, 'body': {'muscle': 0.9, 'lean': 0.3, 'belly': -0.9}, 'ink': [ink('front', 'feather', (1.2, 2.9, 1.7, 4.4))],
    },
    'ufc-alice-pereira': tail(BLACK) | {
        'tone': (184, 124, 92), 'eyes': HAZEL, 'brow': {'thick': 0.9}, 'body': {'muscle': 0.6, 'belly': -0.25}, 'ink': [ink('fore_l', 'script', (0.1, 0.4, 0.5, 0.7))],
    },
    'ufc-nora-cornolle': {
        'tone': (202, 136, 98), 'hairColor': DARK, 'hair': {'line': 0.58, 'fade': 0.5, 'sides': 0.5}, 'fur': fur(1.8, 0.2), 'bun': True, 'eyes': HAZEL, 'brow': {'thick': 0.8}, 'body': {'muscle': 0.95, 'belly': -0.9},
        'ink': [ink('front', 'polynesian', (-0.8, 0.2, 0.8, 0.8), repeat=(1, 1)), ink('upper_r', 'polynesian', (0, -0.25, 1, 1), repeat=(1, 1)), ink('fore_r', 'polynesian', (0, 0, 1, 0.95), repeat=(1, 1)), ink('fore_l', 'polynesian', (0, 0.1, 1, 0.9), repeat=(1, 1)), ink('front', 'feather', (-0.15, 2.8, 0.2, 4.6)), ink('front', 'script', (-0.9, 2.8, -0.2, 3.3))],
    },
    'ufc-melissa-croden': braided(BLOND, rows=11) | {
        'tone': (230, 180, 156), 'browColor': LIGHT_BROWN, 'eyes': BLUE_EYES, 'brow': {'thick': 0.65}, 'body': {'muscle': 0.75, 'belly': -0.5}, 'ink': [ink('front', 'bird', (-1.4, 0.3, -0.9, 0.8)), ink('front', 'rose', (-0.6, 0.3, -0.1, 0.7))],
    },
    'ufc-nina-milosevic': braided(DARK, rows=9) | {
        'tone': (226, 172, 146), 'eyes': HAZEL, 'brow': {'thick': 0.75}, 'body': {'muscle': 0.7, 'belly': -0.35},
    },
    'ufc-macy-chiasson': {
        'tone': (220, 162, 130), 'hairColor': BROWN, 'hair': {'line': 0.58, 'fade': 0.6, 'sides': 0.5}, 'fur': fur(3.6, 0.3, curl=0.3), 'eyes': HAZEL, 'brow': {'thick': 0.75}, 'body': {'muscle': 0.95, 'belly': -0.9, 'legLength': 0.3},
        'ink': [ink('front', 'scene', (-1.0, 0.2, 1.1, 0.9)), ink('front', 'script', (-0.6, 0.4, 0.7, 0.9)), ink('front', 'feather', (-1.6, 2.7, -1.1, 3.5)), ink('front', 'feather', (-1.5, 3.6, -1.0, 4.4)), ink('fore_l', 'rose', (0, 0, 0.6, 0.35), color=RED_INK), ink('upper_l', 'scene', (0, 0.5, 0.7, 1)), ink('fore_l', 'skull', (0, 0.5, 0.5, 0.9))],
    },
    'ufc-rose-namajunas': {
        'tone': (226, 172, 146), 'hairColor': BROWN, 'hair': {'line': 0.64, 'cover': 0.75}, 'fur': fur(0.5, 0.35), 'eyes': HAZEL, 'brow': {'thick': 0.55, 'cover': 0.7}, 'body': {'muscle': 0.75, 'belly': -0.4},
    },
    'ufc-wang-cong': {
        'tone': (228, 174, 138), 'hairColor': (98, 54, 34), 'browColor': DARK, 'hair': {'line': 0.56, 'fade': 0.35}, 'fur': fur(4.4, 0.9), 'brow': {'thick': 0.55}, 'body': {'muscle': 0.85, 'belly': -0.7}, 'ink': [ink('upper_r', 'bird', (0.1, 0.6, 0.4, 0.85))],
    },
    'ufc-maycee-barber': braided(BROWN, rows=10) | {
        'tone': (228, 176, 152), 'eyes': HAZEL, 'brow': {'thick': 0.8}, 'body': {'muscle': 0.85, 'belly': -0.6},
    },
    'ufc-tracy-cortez': braided(DARK, rows=12) | {
        'tone': (214, 148, 112), 'brow': {'thick': 1.0}, 'body': {'muscle': 0.75, 'belly': -0.5},
        'ink': [ink('neck', 'script', (-0.3, 1.5, 0.3, 1.9), color=RED_INK), ink('upper_l', 'rose', (0, 0.1, 0.7, 0.8)), ink('fore_l', 'portraits', (0, 0.1, 0.7, 0.9))],
    },
    'ufc-karine-silva': {
        'tone': (182, 118, 80), 'hairColor': (28, 22, 20), 'hair': {'line': 0.58}, 'fur': fur(4.2, 4.6, curl=1), 'brow': {'thick': 0.8}, 'body': {'muscle': 1.0, 'belly': -0.9},
        'ink': [ink('front', 'script', (0.1, 0.4, 0.8, 0.8), color=RED_INK), ink('front', 'scene', (0.8, 0.3, 1.3, 0.9)), ink('upper_r', 'script', (0, 0.6, 0.5, 0.9)), ink('fore_r', 'beast', (0, 0, 0.5, 0.5)), ink('upper_l', 'glyphs', (0, 0.4, 0.9, 1)), ink('fore_l', 'scene', (0, 0, 0.9, 0.9))],
    },
    'ufc-miranda-maverick': braided(BLOND, rows=10) | {
        'tone': (222, 164, 136), 'browColor': LIGHT_BROWN, 'eyes': BLUE_EYES, 'brow': {'thick': 0.6}, 'body': {'muscle': 0.95, 'shoulders': 0.3, 'belly': -0.7},
    },
    'ufc-carli-judice': braided((176, 138, 88), rows=10) | {
        'tone': (228, 178, 150), 'browColor': SANDY, 'eyes': BLUE_EYES, 'brow': {'thick': 0.5, 'cover': 0.6}, 'body': {'muscle': 0.75, 'lean': 0.4, 'belly': -0.8},
    },
    'ufc-piera-rodriguez': tail((92, 32, 32)) | {
        'tone': (222, 160, 126), 'browColor': DARK, 'eyes': HAZEL, 'brow': {'thick': 0.7}, 'body': {'muscle': 0.75, 'belly': -0.3},
    },
    'ufc-iasmin-lucindo': {
        'tone': (208, 148, 112), 'hairColor': BLACK, 'hair': {'line': 0.56, 'fade': 0.6, 'sides': 0.5}, 'fur': fur(3.8, 0.3, curl=0.3), 'brow': {'thick': 1.0}, 'body': {'muscle': 0.7, 'belly': -0.3},
        'ink': [ink('neck', 'bird', (-0.45, 1.1, 0.45, 1.9)), ink('front', 'script', (-0.4, 0.3, 0.5, 0.6)), ink('front', 'letters', (1.4, 0.3, 1.9, 0.7)), ink('fore_l', 'rose', (0, 0.2, 0.7, 0.9)), ink('upper_l', 'script', (0.3, 0.5, 0.6, 1))],
    },
    'ufc-alexia-thainara': {
        'tone': (142, 92, 72), 'hairColor': (52, 32, 24), 'hair': {'line': 0.56}, 'fur': fur(5.2, 4.2, curl=1), 'brow': {'thick': 0.65}, 'body': {'muscle': 0.75, 'belly': -0.5},
    },
    'ufc-loopy-godinez': braided(BROWN, rows=9) | {
        'tone': (222, 158, 126), 'browColor': DARK, 'eyes': GREEN_EYES, 'brow': {'thick': 0.75}, 'body': {'muscle': 0.85, 'belly': -0.4},
    },
    'ufc-mizuki-inoue': tail((24, 18, 20)) | {
        'tone': (232, 188, 166), 'brow': {'thick': 0.65}, 'body': {'muscle': 0.6, 'belly': -0.4},
    },
    'ufc-yan-xiaonan': {
        'tone': (222, 164, 122), 'hairColor': (28, 22, 22), 'hair': {'line': 0.58}, 'fur': fur(1.4, 1.0), 'bun': True, 'brow': {'thick': 0.65}, 'body': {'muscle': 0.85, 'belly': -0.6}, 'ink': [ink('fore_l', 'skull', (0, 0.05, 0.5, 0.5), color=(56, 88, 60))],
    },
    'ufc-tabatha-ricci': tail((96, 58, 36)) | {
        'tone': (202, 134, 96), 'browColor': DARK, 'eyes': HAZEL, 'brow': {'thick': 0.8}, 'body': {'muscle': 0.95, 'belly': -0.8},
    },
    'ufc-amanda-lemos': {
        'tone': (204, 138, 98), 'hairColor': (222, 206, 172), 'browColor': BROWN, 'hair': {'line': 0.58, 'fade': 0.6, 'sides': 0.6}, 'fur': fur(2.6, 0.3), 'eyes': HAZEL, 'brow': {'thick': 0.6}, 'body': {'muscle': 0.9, 'lean': 0.3, 'belly': -0.9},
        'ink': [*full_arm('r', 'sleeve', (1, 1)), ink('upper_r', 'portraits', (0, 0.3, 0.6, 0.9)), ink('upper_l', 'script', (0, 0.2, 0.5, 0.8)), ink('fore_l', 'feather', (0, 0, 0.8, 0.9))],
    },
    'ufc-sam-hughes': tail(BROWN) | {
        'tone': (222, 164, 138), 'eyes': HAZEL, 'brow': {'thick': 0.8}, 'body': {'muscle': 0.75, 'belly': -0.2},
    },
    'ufc-talita-alencar': tail(BROWN) | {
        'tone': (214, 152, 118), 'browColor': DARK, 'eyes': HAZEL, 'brow': {'thick': 0.8}, 'body': {'muscle': 0.75, 'belly': -0.3}, 'ink': [ink('fore_l', 'feather', (0, 0.1, 0.5, 0.8))],
    },
    'ufc-beatriz-mesquita': braided(BROWN, rows=10) | {
        'tone': (214, 148, 112), 'browColor': DARK, 'brow': {'thick': 0.95}, 'body': {'muscle': 0.9, 'belly': -0.7}, 'ink': [ink('fore_r', 'feather', (0, 0.1, 0.5, 0.8)), ink('fore_l', 'rose', (0, 0.1, 0.3, 0.4))],
    },
    'ufc-casey-o-neill': tail((40, 28, 24)) | {
        'tone': (224, 162, 130), 'eyes': GREEN_EYES, 'brow': {'thick': 0.95}, 'body': {'muscle': 0.75, 'belly': -0.5}, 'ink': [ink('fore_r', 'rose', (0, 0, 0.6, 0.5)), ink('fore_l', 'script', (0, 0.1, 0.4, 0.4))],
    },
}
