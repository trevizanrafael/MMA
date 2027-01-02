"""Cabelos em mechas do MakeHuman, um arquivo por penteado.

Cada ponto fica preso a três pontos da cabeça, e o jogo refaz o penteado em cima do crânio de cada atleta.
"""
import numpy as np
from PIL import Image

from binary import Binary

STYLES = ('short01', 'short02', 'short03', 'short04', 'afro01', 'bob01', 'bob02', 'long01', 'braid01', 'ponytail01')


class Hair:
    def __init__(self, folder):
        self.folder, self.name = folder, folder.name
        rows, self.scales = [], []
        for line in open(folder / f'{folder.name}.mhclo'):
            words = line.split()
            if not words:
                continue
            if words[0] in ('x_scale', 'y_scale', 'z_scale'):
                self.scales.append((words[0], int(words[1]), int(words[2]), float(words[3])))
            elif words[0].isdigit() and len(words) == 1:
                rows.append([int(words[0])] * 3 + [1, 0, 0, 0, 0, 0])
            elif words[0].isdigit() and len(words) == 9:
                rows.append([float(word) for word in words])
        table = np.array(rows)
        self.scales.sort()
        self.refs, self.shares, self.offsets = table[:, :3].astype(int), table[:, 3:6], table[:, 6:9]

    @property
    def anchors(self):
        return {*self.refs.ravel().tolist(), *(point for _, a, b, _ in self.scales for point in (a, b))}

    def save(self, out):
        data = np.load(self.folder / f'{self.name}.npz')
        corners = np.stack([data['fvert'], data['fuvs']], 2).astype(int).reshape(-1, 2)
        points, order = np.unique(corners, axis=0, return_inverse=True)
        quads = order.reshape(-1, 4)
        vertex, tex = points.T
        binary = Binary(scales=[[a, b, size] for _, a, b, size in self.scales])
        binary.add('refs', self.refs[vertex], 'u4')
        binary.add('shares', self.shares[vertex], 'f4')
        binary.add('offsets', self.offsets[vertex], 'f4')
        binary.add('uv', data['texco'][tex], 'f4')
        binary.add('weld', vertex, 'u4')
        binary.add('index', np.concatenate([quads[:, [0, 1, 2]], quads[:, [0, 2, 3]]]), 'u4')
        binary.save(out / f'{self.name}.bin')
        self.save_texture(out)

    def save_texture(self, out):
        """Só os fios: a cor de cada atleta entra no jogo."""
        source = next(self.folder.glob('*diffuse*.png'))
        image = Image.open(source).convert('RGBA').resize((1024, 1024), Image.LANCZOS)
        alpha = np.asarray(image)[:, :, 3]
        gray = np.asarray(image.convert('L')).astype(float)
        gray = np.clip(gray / max(gray[alpha > 128].mean(), 1) * 150, 20, 255).astype(np.uint8)
        Image.fromarray(np.dstack([gray, gray, gray, alpha])).save(out / f'{self.name}.webp', quality=78, method=6)
