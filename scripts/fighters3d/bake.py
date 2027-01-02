"""Gera os corpos 3D da luta a partir dos dados livres do MakeHuman.

Uso: python3 -I scripts/fighters3d/bake.py <pasta data do MakeHuman> public/models
Saída por corpo: um binário gzip com malha, pesos, formas e esqueleto, e as texturas de pele.
"""
import gzip
import json
import pathlib
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from garments import dress, hair_part  # noqa: E402
from masks import paint_masks  # noqa: E402
from rig import BONES, NAMES, Rig  # noqa: E402

DATA, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
BODY_VERTS = 13380
RACES = ('caucasian', 'african', 'asian')
FACES = {  # variações do rosto genérico; cada uma vai de -1 a 1
    'jaw': ('chin/chin-width-incr', 'chin/chin-width-decr'),
    'chin': ('chin/chin-prominent-incr', 'chin/chin-prominent-decr'),
    'nose': ('nose/nose-scale-horiz-incr', 'nose/nose-scale-horiz-decr'),
    'bridge': ('nose/nose-hump-incr', 'nose/nose-hump-decr'),
    'brow': ('eyebrows/eyebrows-angle-down', 'eyebrows/eyebrows-angle-up'),
    'skull': ('head/head-square', 'head/head-oval'),
    'cheeks': ('head/head-fat-incr', 'head/head-fat-decr'),
    'mouth': ('mouth/mouth-scale-horiz-incr', 'mouth/mouth-scale-horiz-decr'),
}
HAIRS = {'male': ('short02', 'short04'), 'female': ('ponytail01',)}
SKINS = {
    'male': ('young_lightskinned_male_diffuse2', 'young_darkskinned_male_diffuse'),
    'female': ('young_lightskinned_female_diffuse', 'young_darkskinned_female_diffuse'),
}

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


def build(sex):
    average, strong = shape(sex, 'average', 'average'), shape(sex, 'max', 'average')
    core = average + (strong - average) * (0.72 if sex == 'male' else 0.55)
    variants = {
        'muscle': core + (strong - average) * 0.5,
        'lean': core + (shape(sex, 'max', 'min') - strong) * 0.75,
        'heavy': core + (shape(sex, 'max', 'max') - strong),
        'soft': core + (shape(sex, 'average', 'max') - average),
    }
    for name, (more, less) in FACES.items():
        for suffix, source in (('+', more), ('-', less)):
            variants[f'{name}{suffix}'] = core + target(source)

    hands = {name: rig.close_fists(coords) for name, coords in {'core': core, **variants}.items()}
    posed = hands.pop('core')
    joints = rig.joints(core)
    skin = rig.skin(len(core))

    body, uvs = faces_of('body')
    tights, tight_uvs = faces_of('helper-tights')
    parts = dress(sex, (body, uvs), (tights, tight_uvs), base['texco'], joints, core, skin, rig.finger_tips(len(core)))
    parts += [hair_part(DATA / 'hair' / hair, hair) for hair in HAIRS[sex]]
    write(sex, parts, posed, core, joints, skin, hands, variants)
    masks = paint_masks(core, body, uvs, base['texco'], targets, joints)
    Image.fromarray(masks).save(OUT / f'{sex}-masks.webp', quality=82)
    for tone, source in zip(('light', 'dark'), SKINS[sex]):
        image = Image.open(DATA / f'skins/textures/{source}.png').convert('RGB')
        image.resize((2048, 2048), Image.LANCZOS).save(OUT / f'{sex}-{tone}.webp', quality=90, method=6)
    for hair in HAIRS[sex]:
        image = Image.open(next((DATA / 'hair' / hair).glob('*diffuse*.png'))).convert('RGBA').resize((1024, 1024), Image.LANCZOS)
        # Só os fios: a cor de cada atleta entra no jogo.
        alpha = np.asarray(image)[:, :, 3]
        gray = np.asarray(image.convert('L')).astype(float)
        gray = np.clip(gray / max(gray[alpha > 128].mean(), 1) * 150, 20, 255).astype(np.uint8)
        Image.fromarray(np.dstack([gray, gray, gray, alpha])).save(OUT / f'{hair}.webp', quality=82, method=6)


def write(sex, parts, posed, core, joints, skin, hands, variants):
    """Junta as partes numa malha só, com vértices repetidos apenas onde o mapa de textura se divide."""
    points, tex, welds, indices, groups_out, influences = [], [], [], [], [], []
    morphs = {name: [] for name in variants}
    offset = 0
    for order, part in enumerate(parts):
        is_hair = part.name.startswith('hair:')
        # Cabelo acompanha a cabeça antes de os punhos fecharem; o resto, depois.
        spot = part.at(part.place(core if is_hair else posed))
        points.append(spot)
        for key in variants:
            morphs[key].append(part.at(part.place(variants[key] if is_hair else hands[key])) - spot)
        tex.append(part.uv)
        influences.append(np.tile(np.eye(len(NAMES))[NAMES.index('head')], (len(spot), 1)) if is_hair else part.at(skin))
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

    chunks, header = [], {'bones': [[n, NAMES.index(p) if p else -1] for n, p, _ in BONES], 'groups': groups_out}
    def add(name, array, kind):
        data = np.ascontiguousarray(array.astype(kind))
        header.setdefault('arrays', {})[name] = [kind.replace('<', ''), len(data.ravel())]
        chunks.append(data.tobytes() + b'\0' * (-data.nbytes % 4))
    add('position', points / 10, '<f4')
    add('uv', np.concatenate(tex), '<f4')
    add('index', np.concatenate(indices), '<u4')
    add('weld', welded.ravel(), '<u4')
    add('skinIndex', order, '<u1')
    add('skinWeight', top, '<u1')
    lifted = joints.copy()
    lifted[:, 1] -= ground
    add('joints', lifted / 10, '<f4')
    eye = core[base['fvert'][base['group'] == groups.index('helper-l-eye')]].reshape(-1, 3)
    center = (eye.min(0) + eye.max(0)) / 2 - [0, ground, 0]
    header['eye'] = [*(center / 10).round(5).tolist(), round(float(np.ptp(eye[:, 0]) / 20), 5)]
    header['morphs'] = {}
    for name, delta in morphs.items():
        delta = np.concatenate(delta) / 10
        moved = np.flatnonzero(np.abs(delta).max(1) > 2e-5)
        scale = float(np.abs(delta).max() / 32000) or 1.0
        header['morphs'][name] = scale
        add(f'{name}.index', moved, '<u4')
        add(f'{name}.delta', delta[moved] / scale, '<i2')
        add(f'{name}.joints', (rig.joints(variants[name]) - joints) / 10, '<f4')
    meta = json.dumps(header, separators=(',', ':')).encode()
    meta += b' ' * (-len(meta) % 4)
    raw = len(meta).to_bytes(4, 'little') + meta + b''.join(chunks)
    (OUT / f'{sex}.bin').write_bytes(gzip.compress(raw, 9, mtime=0))
    print(sex, len(points), 'vértices', sum(g['count'] for g in groups_out) // 3, 'triângulos')


OUT.mkdir(parents=True, exist_ok=True)
for body_sex in ('male', 'female'):
    build(body_sex)
