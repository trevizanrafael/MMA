"""Formato dos modelos do jogo: cabeçalho JSON e vetores em sequência, tudo num gzip."""
import gzip
import json

import numpy as np


class Binary:
    def __init__(self, **header):
        self.header, self.chunks = {**header, 'arrays': {}}, []

    def add(self, name, array, kind):
        data = np.ascontiguousarray(np.asarray(array).astype(f'<{kind}'))
        self.header['arrays'][name] = [kind, int(data.size)]
        self.chunks.append(data.tobytes() + b'\0' * (-data.nbytes % 4))

    def save(self, path):
        meta = json.dumps(self.header, separators=(',', ':')).encode()
        meta += b' ' * (-len(meta) % 4)
        raw = len(meta).to_bytes(4, 'little') + meta + b''.join(self.chunks)
        path.write_bytes(gzip.compress(raw, 9, mtime=0))
