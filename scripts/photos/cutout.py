"""Tira o fundo dos quadrados gerados por crop.py e grava public/photos, com transparência.

Uso: python3 scripts/photos/cutout.py <pasta de trabalho> <pasta dos modelos> [id do atleta ...]
Requer onnxruntime e os modelos human.onnx (u2net_human_seg) e isnet.onnx (isnet-general-use),
publicados pelo projeto rembg. cutouts.json lista quem usa o segundo modelo ou uma área a apagar.
Só o fundo muda: rosto, corpo e roupa ficam como na foto original.
"""

import json
import sys
from pathlib import Path

import cv2
import numpy as np
import onnxruntime

WORK, MODELS = Path(sys.argv[1]), Path(sys.argv[2])
ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "public" / "photos"
QUALITY = 80
# Manchas soltas menores que esta fração da maior figura são sobra de fundo.
MIN_ISLAND = 0.35
MODEL_INPUTS = {
    "human": (320, (0.485, 0.456, 0.406), (0.229, 0.224, 0.225)),
    "isnet": (1024, (0.5, 0.5, 0.5), (1.0, 1.0, 1.0)),
}
sessions = {}


def person_mask(image, model):
    if model not in sessions:
        sessions[model] = onnxruntime.InferenceSession(str(MODELS / f"{model}.onnx"))
    size, mean, deviation = MODEL_INPUTS[model]
    pixels = cv2.cvtColor(cv2.resize(image, (size, size), interpolation=cv2.INTER_LANCZOS4), cv2.COLOR_BGR2RGB)
    pixels = pixels.astype(np.float32) / max(1, pixels.max())
    batch = ((pixels - mean) / deviation).transpose(2, 0, 1)[None].astype(np.float32)
    session = sessions[model]
    mask = session.run(None, {session.get_inputs()[0].name: batch})[0][0, 0]
    mask = (mask - mask.min()) / (mask.max() - mask.min() + 1e-6)
    mask = cv2.resize(mask, image.shape[1::-1], interpolation=cv2.INTER_LINEAR)
    # Fecha o miolo semitransparente e limpa a névoa em volta, mantendo a borda suave.
    return np.clip((mask - 0.25) / 0.5, 0, 1)


def drop_islands(mask):
    count, labels, stats, _ = cv2.connectedComponentsWithStats((mask > 0.3).astype(np.uint8))
    if count <= 2:
        return mask
    areas = stats[1:, cv2.CC_STAT_AREA]
    kept = np.isin(labels, 1 + np.flatnonzero(areas >= areas.max() * MIN_ISLAND)).astype(np.uint8)
    return mask * cv2.dilate(kept, np.ones((7, 7), np.uint8))


def main():
    rules = json.loads((Path(__file__).parent / "cutouts.json").read_text())
    photos = json.loads((ROOT / "public/data/photos.json").read_text())
    OUTPUT.mkdir(parents=True, exist_ok=True)
    chosen = sys.argv[3:] or list(photos)
    for fighter_id in chosen:
        photo = photos[fighter_id]
        image = cv2.imread(str(WORK / "squares" / f"{fighter_id}.png"))
        rule = rules.get(fighter_id, {})
        mask = person_mask(image, rule.get("model", "human"))
        height, width = mask.shape
        for left, top, right, bottom in rule.get("erase", []):  # frações da imagem
            mask[int(top * height) : int(bottom * height), int(left * width) : int(right * width)] = 0
        alpha = (drop_islands(mask) * 255).astype(np.uint8)
        cv2.imwrite(str(OUTPUT / photo["file"]), np.dstack([image, alpha]), [cv2.IMWRITE_WEBP_QUALITY, QUALITY])
    print(f"{len(chosen)} recortes")


main()
