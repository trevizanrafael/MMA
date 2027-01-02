"""Roupas da luta: cascas tiradas do próprio corpo, com a mesma deformação dele.

Distâncias em decímetros, a unidade do MakeHuman.
"""
import numpy as np

from rig import NAMES


class Part:
    """Pedaço da malha. Cada ponto fica entre dois vértices do corpo, o que permite cortar o tecido em linha reta."""

    def __init__(self, name, triangles, a, b, t, uv, place):
        self.name, self.triangles, self.a, self.b, self.t, self.uv, self.place = name, triangles, a, b, t, uv, place

    def at(self, placed):
        return placed[self.a] + (placed[self.b] - placed[self.a]) * self.t[:, None]


def cut(name, faces, uvs, texco, inside, place):
    """Mantém só onde `inside` é positivo e corta as faces na linha exata em que ele muda de sinal."""
    points, triangles = {}, []

    def point(a, b, t, uv):
        key = (a, b, round(t, 5), *np.round(uv, 5))
        return points.setdefault(key, len(points))

    for quad, corner in zip(faces, uvs):
        values = inside[quad]
        if values.max() <= 0:
            continue
        ring = []
        for i in range(4):
            j = (i + 1) % 4
            if values[i] > 0:
                ring.append(point(quad[i], quad[i], 0.0, texco[corner[i]]))
            if (values[i] > 0) != (values[j] > 0) and quad[i] != quad[j]:
                # Sempre na mesma ordem, para faces vizinhas dividirem o mesmo ponto.
                (p, q) = (i, j) if quad[i] < quad[j] else (j, i)
                t = float(values[p] / (values[p] - values[q]))
                ring.append(point(quad[p], quad[q], t, texco[corner[p]] * (1 - t) + texco[corner[q]] * t))
        ring = [p for i, p in enumerate(ring) if p != ring[i - 1]]
        triangles += [(ring[0], ring[i], ring[i + 1]) for i in range(1, len(ring) - 1)]
    table = np.array(list(points))
    return Part(name, np.array(triangles), table[:, 0].astype(int), table[:, 1].astype(int), table[:, 2], table[:, 3:5], place)


def normals_of(coords, faces):
    a, b, c, d = (coords[faces[:, i]] for i in range(4))
    face_normals = np.cross(c - a, d - b)
    normals = np.zeros_like(coords)
    for i in range(4):
        np.add.at(normals, faces[:, i], face_normals)
    return normals / np.maximum(np.linalg.norm(normals, axis=1, keepdims=True), 1e-9)


def soften(field, faces, times):
    """Média com os vizinhos, para a borda do tecido não sair serrilhada."""
    for _ in range(times):
        total, count = np.zeros(len(field)), np.zeros(len(field))
        average = field[faces].mean(1)
        for i in range(4):
            np.add.at(total, faces[:, i], average)
            np.add.at(count, faces[:, i], 1)
        field = np.where(count > 0, total / np.maximum(count, 1), field)
    return field


def dress(sex, body, tights, texco, joints, rest, skin, fingers):
    """Pele, shorts, top e luvas de um corpo."""
    at = {name: joints[NAMES.index(name)] for name in NAMES}
    hip, knee = at['thigh_l'][1], at['calf_l'][1]
    waist = at['spine1'][1] - 0.05
    hem = hip + (knee - hip) * (0.62 if sex == 'male' else 0.36)
    x, y, z = np.abs(rest[:, 0]), rest[:, 1], rest[:, 2]
    arm = skin[:, [NAMES.index(f'{bone}_{side}') for bone in ('upperarm', 'forearm', 'hand') for side in 'lr']].sum(1)
    hands = skin[:, NAMES.index('hand_l')] + skin[:, NAMES.index('hand_r')]
    shell = lambda faces, push: lambda coords: coords + normals_of(coords, faces) * push[:, None]

    fall = np.clip((hip + 0.3 - y) / (hip + 0.3 - hem), 0, 1)
    loose = 0.07 + (0.22 if sex == 'male' else 0.03) * fall
    shorts = np.minimum(np.minimum(waist + 0.12 * (z < 0.3) - y, y - hem), 0.4 - arm)
    covered = np.minimum(np.minimum(waist - 0.25 - y, y - hem - 0.35), 0.3 - arm)
    # Uniforme do árbitro: camiseta até o meio do braço, calça e sapato de uma cor só.
    reach = np.zeros(len(rest))
    for side in 'lr':
        shoulder, elbow = at[f'upperarm_{side}'], at[f'forearm_{side}']
        bone = elbow - shoulder
        along = (rest - shoulder) @ bone / (bone @ bone)
        reach = np.where(np.sign(rest[:, 0]) == np.sign(shoulder[0]), along, reach)
    sleeve = np.where(arm > 0.02, 0.62 - reach, 1)
    collar = at['neck'][1] + 0.1 + 0.35 * np.clip(-z, 0, 1) - y
    uniform = np.minimum(np.where(arm > 0.5, 1, collar), sleeve)
    ankle = at['foot_l'][1]
    baggy = 0.05 + 0.13 * np.clip((waist - y) / 3, 0, 1) * np.clip((y - ankle - 0.1) / 0.5, 0.15, 1) + 0.08 * np.clip(reach, 0, 1) * (arm > 0.3)
    faces, uvs = body
    visible = covered[faces].min(1) <= 0
    # Pele que o uniforme esconde: separada, para não vazar pelo tecido quando o árbitro levanta os braços.
    under = (uniform[faces].min(1) > 0.15) & (sex == 'male')
    parts = [
        cut(name, faces[chosen], uvs[chosen], texco, np.ones(len(rest)), lambda coords: coords)
        for name, chosen in (('skin', visible & ~under), ('skin:under', visible & under)) if chosen.any()
    ] + [
        cut('shorts', *tights, texco, shorts, shell(tights[0], loose)),
    ]
    flat_uv(parts[-1], rest, hem, waist + 0.12)
    if sex == 'male':
        parts.append(cut('uniform', *tights, texco, uniform, shell(tights[0], baggy)))
        flat_uv(parts[-1], rest, 0 if rest[:, 1].min() >= 0 else rest[:, 1].min(), waist)
    if sex == 'female':
        under, line = at['spine2'][1] + 0.62, at['chest'][1] + 0.95
        scoop = line + 0.55 + 0.5 * np.clip(x / 0.95, 0, 1.2) ** 2
        strap = 0.2 - np.abs(x - 0.8)
        side = np.maximum(line - 0.1 - y, 1.02 - x)
        top = np.minimum.reduce([y - under, np.maximum(scoop - y, strap), 0.42 - arm, side])
        parts.append(cut('top', *tights, texco, top, shell(tights[0], np.full(len(rest), 0.05))))
        flat_uv(parts[-1], rest, under, line + 1.2)
    bare = soften(fingers, faces, 6)
    parts.append(cut('gloves', faces, uvs, texco, np.minimum(hands - 0.3, 0.42 - bare), shell(faces, 0.06 + 0.08 * hands * (1 - bare))))
    return parts


def flat_uv(part, rest, low, high):
    """Estampa reta: frente na metade esquerda da textura, costas na direita."""
    spot = part.at(rest)
    middle = np.median(spot[:, 2])
    is_back = spot[:, 2] < middle
    across = np.clip(np.where(is_back, -1, 1) * spot[:, 0] / 5 + 0.5, 0.01, 0.99) * 0.5
    part.uv = np.stack([across + 0.5 * is_back, np.clip((spot[:, 1] - low) / (high - low), 0, 1)], 1)


def hair_part(folder, name):
    """Cabelo do MakeHuman: cada ponto segue um triângulo da cabeça."""
    data = np.load(folder / f'{name}.npz')
    rows, scales = [], {}
    for line in open(folder / f'{name}.mhclo'):
        words = line.split()
        if not words:
            continue
        if words[0] in ('x_scale', 'y_scale', 'z_scale'):
            scales[words[0][0]] = (int(words[1]), int(words[2]), float(words[3]))
        elif words[0].isdigit() and len(words) == 1:
            rows.append([int(words[0])] * 3 + [1, 0, 0, 0, 0, 0])
        elif words[0].isdigit() and len(words) == 9:
            rows.append([float(word) for word in words])
    table = np.array(rows)
    refs, shares, offsets = table[:, :3].astype(int), table[:, 3:6], table[:, 6:9]

    def place(coords):
        scale = np.array([abs(coords[a][i] - coords[b][i]) / size
                          for i, (a, b, size) in enumerate(scales[axis] for axis in 'xyz')])
        return (coords[refs] * shares[:, :, None]).sum(1) + offsets * scale

    return cut(f'hair:{name}', data['fvert'].astype(int), data['fuvs'].astype(int), data['texco'], np.ones(len(rows)), place)
