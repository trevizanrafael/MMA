"""Desenha cabelo, barba e tatuagens de cada atleta e junta a aparência de todos num arquivo só.

Uso: python3 -I scripts/fighters3d/paint_athletes.py <pasta data do MakeHuman> public/models [ids...]
"""
import json
import pathlib
import sys
from multiprocessing import get_context

from PIL import Image

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))
from athletes import ATHLETES  # noqa: E402
from grooming import paint_grooming  # noqa: E402

FACES = json.loads((HERE / 'faces.json').read_text())
OUT = pathlib.Path(sys.argv[2])
# Medida a mais em cima do rosto médio: de longe, a diferença entre duas pessoas some.
EMPHASIS = {'male': 1.9, 'female': 1.6}
# O detector não vê orelha, pescoço nem o alto do crânio: todo lutador recebe estes.
BUILT = {
    'male': {'earSize': 0.45, 'earWing': 0.4, 'earCauliflower': 0.4, 'browRidge': 0.12, 'neckThick': 0.45, 'temples': 0.4, 'headWidth': 0.25, 'age': 0.35, 'mouthAngle': 0.35, 'shoulders': -0.5, 'lats': -0.3},
    'female': {'earSize': 0.2, 'neckThick': 0.2, 'temples': 0.2, 'headWidth': 0.1, 'mouthAngle': 0.3, 'jaw': -0.2, 'upperLip': 0.2, 'lowerLip': 0.15},
}
average = {}


def face_of(name):
    """Rosto medido, afastado da média do próprio sexo."""
    face = FACES[name]
    if face['sex'] not in average:
        same = [item['morphs'] for item in FACES.values() if item['sex'] == face['sex']]
        average[face['sex']] = {key: sum(item.get(key, 0) for item in same) / len(same) for key in {key for item in same for key in item}}
    mean = average[face['sex']]
    shape = {key: mean[key] + (face['morphs'].get(key, 0) - mean[key]) * ATHLETES[name].get('emphasis', EMPHASIS[face['sex']]) for key in mean}
    for key, value in BUILT[face['sex']].items():
        shape[key] = shape.get(key, 0) + value
    return {key: round(min(1.3, max(-1.3, value)), 2) for key, value in shape.items() if abs(value) >= 0.02}


def tone_of(measured):
    """Foto de estúdio é bem iluminada: tira a luz e sobra a cor da pele."""
    return [round(240 * (value / 255) ** 1.15 * gain) for value, gain in zip(measured, (1, 1.05, 1.04))]


def definition(body):
    """Sombra da musculatura na barriga, mais forte em quem é mais seco."""
    dry = 0.45 - 0.6 * body.get('belly', -0.2) - 0.5 * body.get('soft', 0)
    return {'at': 'front', 'art': 'abdomen', 'box': (-1.6, 2.3, 1.6, 5.9), 'color': (150, 92, 68), 'ink': round(min(0.62, max(0.08, dry * 0.75)), 2), 'edge': 0.04}


def look_of(name):
    athlete, face = ATHLETES[name], FACES[name]
    morphs = face_of(name) | athlete.get('face', {})
    for key, value in athlete.get('body', {}).items():
        # Medidas descritas de 0 a 1; no corpo 3D, metade já aparece bem.
        morphs[key] = round(value * 0.62 if key == 'muscle' else morphs.get(key, 0) + value * 0.5, 2)
    look = {'morphs': morphs, 'tone': [round(value * 0.9) for value in athlete.get('tone', tone_of(face['tone']))], 'hair': athlete.get('style'), 'hairColor': athlete['hairColor'], 'fur': athlete['fur']}
    for key in ('beardColor', 'browColor', 'eyes', 'trim', 'hairCut', 'hairWave', 'braids', 'bun', 'locks'):
        if key in athlete:
            look[key] = athlete[key]
    return look


def paint(sex, names):
    from bake import atlas_of
    from ink import paint_ink
    atlas = atlas_of(sex)
    for name in names:
        athlete = ATHLETES[name]
        masks = paint_grooming(atlas, athlete.get('hair'), athlete.get('beard'), athlete.get('brow'))
        Image.fromarray(masks).save(OUT / 'athletes' / f'{name}-hair.webp', quality=80, method=6)
        drawings = [definition(athlete.get('body', {})), *athlete.get('ink', [])]
        if drawings:
            Image.fromarray(paint_ink(atlas, drawings)).save(OUT / 'athletes' / f'{name}-ink.webp', quality=72, method=6)


if __name__ == '__main__':
    (OUT / 'athletes').mkdir(parents=True, exist_ok=True)
    known = [name for name in ATHLETES if name in FACES]
    (OUT / 'athletes.json').write_text(json.dumps({name: look_of(name) for name in known}, separators=(',', ':')))
    chosen = [name for name in known if not sys.argv[3:] or name in sys.argv[3:]]
    with get_context('spawn').Pool(3) as pool:
        groups = [(sex, [name for name in chosen if FACES[name]['sex'] == sex]) for sex in ('male', 'female')]
        jobs = [(sex, names[start::2]) for sex, names in groups for start in (0, 1) if names[start::2]]
        pool.starmap(paint, jobs)
    print(len(chosen), 'atletas pintados,', len(known), 'no arquivo')
