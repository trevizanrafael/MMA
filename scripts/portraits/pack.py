"""Reduz os retratos do render.mjs e grava em public/portraits. Uso: python3 pack.py <pasta dos PNG> <public/portraits>"""
import pathlib
import sys

from PIL import Image

source, target = map(pathlib.Path, sys.argv[1:3])
target.mkdir(parents=True, exist_ok=True)
for path in sorted(source.glob('*.png')):
    Image.open(path).resize((480, 480), Image.LANCZOS).save(target / f'{path.stem}.webp', quality=82, method=6)
