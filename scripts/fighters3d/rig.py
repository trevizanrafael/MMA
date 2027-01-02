"""Esqueleto enxuto da luta: junta os ossos do MakeHuman em 24 e fecha os punhos."""
import json

import numpy as np

BONES = [  # nome, pai, ossos de origem
    ('pelvis', None, ['root', 'spine05', 'pelvis']),
    ('spine1', 'pelvis', ['spine04']),
    ('spine2', 'spine1', ['spine03']),
    ('chest', 'spine2', ['spine01', 'spine02', 'breast']),
    ('neck', 'chest', ['neck01', 'neck02', 'neck03']),
    ('head', 'neck', []),
]
for s in ('l', 'r'):
    BONES += [
        (f'clavicle_{s}', 'chest', [f'clavicle.{s}', f'shoulder01.{s}']),
        (f'upperarm_{s}', f'clavicle_{s}', [f'upperarm01.{s}', f'upperarm02.{s}']),
        (f'forearm_{s}', f'upperarm_{s}', [f'lowerarm01.{s}', f'lowerarm02.{s}']),
        (f'hand_{s}', f'forearm_{s}', [f'wrist.{s}', f'metacarpal', f'finger']),
        (f'thigh_{s}', 'pelvis', [f'upperleg01.{s}', f'upperleg02.{s}']),
        (f'calf_{s}', f'thigh_{s}', [f'lowerleg01.{s}', f'lowerleg02.{s}']),
        (f'foot_{s}', f'calf_{s}', [f'foot.{s}']),
        (f'toe_{s}', f'foot_{s}', ['toe']),
    ]
NAMES = [name for name, _, _ in BONES]
# Articulação do esqueleto de jogo do MakeHuman que marca o começo de cada osso.
HEADS = {
    'pelvis': 'pelvis', 'spine1': 'spine_01', 'spine2': 'spine_02', 'chest': 'spine_03', 'neck': 'neck_01', 'head': 'head',
    **{f'{a}_{s}': f'{b}_{s}' for s in 'lr' for a, b in
       {'clavicle': 'clavicle', 'upperarm': 'upperarm', 'forearm': 'lowerarm', 'hand': 'hand', 'thigh': 'thigh',
        'calf': 'calf', 'foot': 'foot', 'toe': 'ball'}.items()},
}
FINGERS = ['index', 'middle', 'ring', 'pinky']
CURL = (78, 98, 58)


def bone_for(source):
    low = source.lower()
    side = low[-1] if low.endswith(('.l', '.r')) else None
    for name, _, sources in BONES:
        if side and name[-2:] in ('_l', '_r') and name[-1] != side:
            continue
        if any(low.startswith(item) for item in sources):
            return name
    return 'head'  # rosto, olhos, língua


class Rig:
    def __init__(self, data):
        skeleton = json.load(open(data / 'rigs/game_engine.mhskel'))
        self.cubes = skeleton['joints']
        self.bones = skeleton['bones']
        self.weights = json.load(open(data / 'rigs/default_weights.mhw'))['weights']

    def joint(self, coords, name, end='head'):
        return coords[self.cubes[f'{name}____{end}']].mean(axis=0)

    def joints(self, coords):
        return np.array([self.joint(coords, HEADS[name]) for name in NAMES])

    def skin(self, count):
        full = np.zeros((count, len(NAMES)))
        for source, pairs in self.weights.items():
            column = NAMES.index(bone_for(source))
            for index, weight in pairs:
                if index < count:
                    full[index, column] += weight
        return full

    def finger_weights(self, count, bone):
        weight = np.zeros(count)
        for source in self.bones[bone].get('weights_reference', self.bones[bone]['reference']):
            for index, value in self.weights.get(source, []):
                if index < count:
                    weight[index] += value
        return weight

    def finger_tips(self, count):
        """Peso das duas últimas falanges, que ficam fora da luva."""
        tips = [f'{finger}_0{n}_{s}' for finger in (*FINGERS, 'thumb') for n in (2, 3) for s in 'lr']
        return sum(self.finger_weights(count, tip) for tip in tips)

    def close_fists(self, coords):
        """Dobra os dedos em cadeia, da ponta para a base, com os pesos do próprio esqueleto."""
        out = coords.copy()
        for side in 'lr':
            across = self.joint(coords, f'pinky_01_{side}') - self.joint(coords, f'index_01_{side}')
            for finger in FINGERS:
                chain = [f'{finger}_0{n}_{side}' for n in (1, 2, 3)]
                forward = self.joint(coords, chain[0], 'tail') - self.joint(coords, chain[0])
                axis = across - forward * np.dot(across, forward) / np.dot(forward, forward)
                if side == 'l':
                    axis = -axis
                self.fold(coords, out, chain, axis, CURL)
            hand = self.joint(coords, f'hand_{side}')
            thumb = [f'thumb_0{n}_{side}' for n in (1, 2, 3)]
            middle = self.joint(coords, f'middle_01_{side}')
            palm = np.cross(middle - hand, across) * (1 if side == 'l' else -1)
            direction = self.joint(coords, thumb[1]) - self.joint(coords, thumb[0])
            self.fold(coords, out, thumb, np.cross(direction, -palm + 0.9 * across * np.linalg.norm(palm) / np.linalg.norm(across)), (28, 42, 52))
        return out

    def fold(self, coords, out, chain, axis, angles):
        weights = [self.finger_weights(len(coords), bone) for bone in chain]
        transform = np.eye(4)
        total = np.zeros((len(coords), 3))
        share = np.zeros(len(coords))
        for bone, weight, angle in zip(chain, weights, angles):
            pivot = self.joint(coords, bone)
            transform = transform @ about(pivot, axis, angle)
            total += weight[:, None] * (coords @ transform[:3, :3].T + transform[:3, 3])
            share += weight
        moved = share > 0
        rest = np.clip(1 - share, 0, 1)
        out[moved] = total[moved] + rest[moved, None] * out[moved]


def about(pivot, axis, degrees):
    x, y, z = axis / np.linalg.norm(axis)
    c, s = np.cos(np.radians(degrees)), np.sin(np.radians(degrees))
    t = 1 - c
    rotation = np.array([
        [t * x * x + c, t * x * y - s * z, t * x * z + s * y],
        [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
        [t * x * z - s * y, t * y * z + s * x, t * z * z + c],
    ])
    matrix = np.eye(4)
    matrix[:3, :3] = rotation
    matrix[:3, 3] = pivot - rotation @ pivot
    return matrix
