"""Recorta cada foto num quadrado em volta do rosto e grava public/photos e photos.json.

Uso: python3 scripts/photos/crop.py <pasta de trabalho>   (requer "opencv-python-headless<5")
O detector só acha a posição de um rosto; quem é a pessoa vem do cadastro no Wikidata.
"""

import json
import sys
from pathlib import Path

import cv2

WORK = Path(sys.argv[1])
ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "public" / "photos"
SIZE = 480
QUALITY = 78
MAX_SIDE = 1600
# Quadrado em relação à largura do rosto, e onde o centro do rosto fica na altura.
FACE_SCALE = 2.6
FACE_HEIGHT = 0.42

detector = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")


def largest_face(image):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    smallest = max(24, min(gray.shape) // 14)
    faces = detector.detectMultiScale(gray, 1.08, 7, minSize=(smallest, smallest))
    return max(faces, key=lambda face: face[2]) if len(faces) else None


def crop_box(image, manual):
    height, width = image.shape[:2]
    if manual:  # centro x, centro y e lado, em frações da imagem
        side = manual[2] * min(height, width)
        center_x, top = manual[0] * width, manual[1] * height - side / 2
    else:
        face = largest_face(image)
        if face is None:
            return None
        x, y, size, _ = (int(value) for value in face)
        side = min(size * FACE_SCALE, height, width)
        center_x, top = x + size / 2, y + size / 2 - side * FACE_HEIGHT
    side = int(min(side, height, width))
    left = int(min(max(center_x - side / 2, 0), width - side))
    return left, int(min(max(top, 0), height - side)), side


def main():
    infos = json.loads((WORK / "info.json").read_text())
    names = json.loads((ROOT / "public/data/catalog.json").read_text())["fighters"]
    overrides = json.loads((Path(__file__).parent / "crops.json").read_text())
    OUTPUT.mkdir(parents=True, exist_ok=True)
    photos, missing = {}, []
    for fighter_id, info in infos.items():
        manual = overrides.get(fighter_id)
        if not info or manual == "skip" or fighter_id not in names:
            continue
        image = cv2.imread(str(WORK / f"{fighter_id}.original"))
        if image is None:
            missing.append(fighter_id)
            continue
        scale = MAX_SIDE / max(image.shape[:2])
        if scale < 1:
            image = cv2.resize(image, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
        box = crop_box(image, manual)
        if box is None:
            missing.append(fighter_id)
            continue
        left, top, side = box
        square = cv2.resize(image[top : top + side, left : left + side], (SIZE, SIZE), interpolation=cv2.INTER_AREA)
        file = f"{fighter_id}.webp"
        cv2.imwrite(str(OUTPUT / file), square, [cv2.IMWRITE_WEBP_QUALITY, QUALITY])
        photos[fighter_id] = {
            "file": file,
            "name": names[fighter_id]["name"],
            **{key: info[key] for key in ("author", "license", "licenseUrl", "sourceUrl")},
        }
    text = json.dumps(photos, ensure_ascii=False, separators=(",", ":"))
    (ROOT / "public/data/photos.json").write_text(text + "\n")
    print(f"{len(photos)} fotos; sem rosto encontrado: {missing}")


main()
