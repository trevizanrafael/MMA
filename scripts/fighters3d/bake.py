"""Gera os corpos 3D da luta a partir dos dados livres do MakeHuman.

Uso: python3 -I scripts/fighters3d/bake.py <pasta data do MakeHuman> public/models
Saída por corpo: um binário gzip com malha, pesos, formas e esqueleto, e as texturas de pele.
"""
import pathlib
import sys
from multiprocessing import get_context

import numpy as np
from PIL import Image

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from binary import Binary  # noqa: E402
from features import variants_of  # noqa: E402
from garments import Part, dress  # noqa: E402
from hair import STYLES, Hair  # noqa: E402
from atlas import Atlas  # noqa: E402
from grooming import paint_grooming  # noqa: E402
from rig import BONES, NAMES, Rig  # noqa: E402
from skins import level_limbs  # noqa: E402

DATA, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
BODY_VERTS = 13380
RACES = ('caucasian', 'african', 'asian')
SKINS = {
    'male': ('young_lightskinned_male_diffuse2', 'young_darkskinned_male_diffuse'),
    'female': ('young_lightskinned_female_diffuse', 'young_darkskinned_female_diffuse'),
}

hairs = [Hair(DATA / 'hair' / style) for style in STYLES]
base = np.load(DATA / '3dobjs/base.npz')
targets = np.load(DATA / 'targets.npz')
rig = Rig(DATA)
text = b''.join(base['fgstr']).decode()
starts = [*base['fgidx'], len(text)]
groups = [text[a:b] for a, b in zip(starts, starts[1:])]


def faces_of(name):
    chosen = base['group'] == groups.index(name)
    return base['fvert'][chosen].astype(int), base['fuvs'][chosen].astype(int)


def target(name):
    delta = np.zeros_like(base['coord'], dtype=float)
    delta[targets[f'targets/{name}.index']] = targets[f'targets/{name}.vector'] / 1000
    return delta


def shape(sex, muscle, weight):
    """Corpo de um atleta jovem. `muscle` e `weight` são nomes das formas do MakeHuman."""
    coords = base['coord'].astype(float).copy()
    for race in RACES:
        coords += target(f'macrodetails/{race}-{sex}-young') / 3
    kind = f'{muscle}muscle-{weight}weight'
    coords += target(f'macrodetails/universal-{sex}-young-{kind}')
    coords += 0.7 * target(f'macrodetails/proportions/{sex}-young-{kind}-idealproportions')
    return coords


def core_of(sex):
    average, strong = shape(sex, 'average', 'average'), shape(sex, 'max', 'average')
    return average, strong, average + (strong - average) * (0.72 if sex == 'male' else 0.55)


def atlas_of(sex):
    core = core_of(sex)[2]
    return Atlas(core, *faces_of('body'), base['texco'], rig.joints(core), rig.skin(len(core)))


def build(sex):
    average, strong, core = core_of(sex)
    variants = {
        'muscle': core + (strong - average) * 0.5,
        'lean': core + (shape(sex, 'max', 'min') - strong) * 0.75,
        'heavy': core + (shape(sex, 'max', 'max') - strong),
        'soft': core + (shape(sex, 'average', 'max') - average),
    }
    skin = rig.skin(len(core))
    variants |= variants_of(core, target, sex, np.clip(skin[:, NAMES.index('head')] + np.arange(len(core)) // BODY_VERTS, 0, 1))

    hands = {name: rig.close_fists(coords) for name, coords in {'core': core, **variants}.items()}
    posed = hands.pop('core')
    joints = rig.joints(core)

    body, uvs = faces_of('body')
    tights, tight_uvs = faces_of('helper-tights')
    parts = dress(sex, (body, uvs), (tights, tight_uvs), base['texco'], joints, core, skin, rig.finger_tips(len(core)))
    parts.append(hair_cage(parts))
    write(sex, parts, posed, core, joints, skin, hands, variants)
    atlas = atlas_of(sex)
    masks = paint_grooming(atlas, beard={'full': 1})
    Image.fromarray(masks).save(OUT / f'{sex}-masks.webp', quality=82)
    for tone, source in zip(('light', 'dark'), SKINS[sex]):
        image = Image.open(DATA / f'skins/textures/{source}.png').convert('RGB')
        level_limbs(image.resize((2048, 2048), Image.LANCZOS), atlas).save(OUT / f'{sex}-{tone}.webp', quality=90, method=6)


def hair_cage(parts):
    """Pontos que seguram os penteados e não aparecem na pele: entram sem triângulo."""
    seen = {int(a) for part in parts if part.name.startswith('skin') for a in part.a[part.t == 0]}
    missing = np.array(sorted(set().union(*(hair.anchors for hair in hairs)) - seen))
    empty = np.zeros(len(missing))
    return Part('cage', np.zeros((0, 3), int), missing, missing, empty, np.zeros((len(missing), 2)), lambda coords: coords)


def write(sex, parts, posed, core, joints, skin, hands, variants):
    """Junta as partes numa malha só, com vértices repetidos apenas onde o mapa de textura se divide."""
    points, tex, welds, indices, groups_out, influences, origin = [], [], [], [], [], [], []
    morphs = {name: [] for name in variants}
    offset = 0
    for order, part in enumerate(parts):
        spot = part.at(part.place(posed))
        points.append(spot)
        for key in variants:
            morphs[key].append(part.at(part.place(hands[key])) - spot)
        tex.append(part.uv)
        influences.append(part.at(skin))
        is_body = part.name.startswith('skin') or part.name == 'cage'
        origin.append(np.where((part.t == 0) & is_body, part.a, 0xFFFF))
        groups_out.append({'name': part.name, 'start': sum(len(i) for i in indices) * 3, 'count': len(part.triangles) * 3})
        # Costuras de textura precisam da mesma normal dos dois lados.
        welds.append(np.stack([np.full(len(spot), order), part.a, part.b, np.round(part.t * 1e5)], 1).astype(int))
        indices.append(part.triangles + offset)
        offset += len(spot)
    points = np.concatenate(points)
    ground = posed[:BODY_VERTS, 1].min()
    points[:, 1] -= ground
    weights = np.concatenate(influences)
    order = np.argsort(-weights, axis=1)[:, :4]
    top = np.take_along_axis(weights, order, 1)
    top = np.round(top / np.maximum(top.sum(1, keepdims=True), 1e-9) * 255)
    top[:, 0] += 255 - top.sum(1)
    _, welded = np.unique(np.concatenate(welds), axis=0, return_inverse=True)

    def eye_of(coords):
        """Centro e raio do olho esquerdo."""
        eye = coords[base['fvert'][base['group'] == groups.index('helper-l-eye')]].reshape(-1, 3)
        center = (eye.min(0) + eye.max(0)) / 2 - [0, ground, 0]
        return np.array([*center, np.ptp(eye[:, 0]) / 2]) / 10

    eye = eye_of(core)
    binary = Binary(bones=[[n, NAMES.index(p) if p else -1] for n, p, _ in BONES], groups=groups_out, eye=eye.round(5).tolist(), morphs={}, eyes={})
    binary.add('position', points / 10, 'f4')
    binary.add('uv', np.concatenate(tex), 'f4')
    binary.add('index', np.concatenate(indices), 'u4')
    binary.add('weld', welded.ravel(), 'u4')
    binary.add('origin', np.concatenate(origin), 'u2')
    binary.add('skinIndex', order, 'u1')
    binary.add('skinWeight', top, 'u1')
    lifted = joints.copy()
    lifted[:, 1] -= ground
    binary.add('joints', lifted / 10, 'f4')
    for name, delta in morphs.items():
        delta = np.concatenate(delta) / 10
        moved = np.flatnonzero(np.abs(delta).max(1) > 5e-5)
        scale = float(np.abs(delta).max() / 32000) or 1.0
        binary.header['morphs'][name] = scale
        shift = eye_of(variants[name]) - eye
        if np.abs(shift).max() > 1e-5:
            binary.header['eyes'][name] = shift.round(5).tolist()
        binary.add(f'{name}.index', moved, 'u2')
        binary.add(f'{name}.delta', delta[moved] / scale, 'i2')
        binary.add(f'{name}.joints', (rig.joints(variants[name]) - joints) / 10, 'f4')
    binary.save(OUT / f'{sex}.bin')
    print(sex, len(points), 'vértices', sum(g['count'] for g in groups_out) // 3, 'triângulos', len(variants), 'formas')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    with get_context('spawn').Pool(3) as pool:
        tasks = [pool.apply_async(build, (sex,)) for sex in ('male', 'female')] + [pool.apply_async(hair.save, (OUT,)) for hair in hairs]
        for task in tasks:
            task.get()
