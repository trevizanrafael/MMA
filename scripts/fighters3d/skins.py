"""Iguala a pele de braços e pernas ao tronco: a textura de origem tem a perna bem mais escura."""
import numpy as np
from PIL import Image

STEPS = np.linspace(-0.05, 1.05, 23)


def level_limbs(image, atlas):
    size = atlas.inside.shape[0]
    small = np.asarray(image.resize((size, size), Image.BOX)).astype(float)
    limbs = [f'{limb}_{side}' for limb in ('upper', 'fore', 'thigh', 'calf') for side in 'lr']
    weight = {name: np.where(atlas.inside, np.clip(atlas[f'{name}.w'], 0, 1), 0) for name in limbs}
    trunk = atlas.inside & (sum(weight.values()) < 0.05) & (atlas['head'] < 0.5) & (atlas['y'] > atlas.at['thigh_l'][1])
    goal = np.median(small[trunk], 0)
    gain = np.zeros_like(small)
    for name in limbs:
        along = atlas[f'{name}.v']
        sure = weight[name] > 0.5
        rings = [small[sure & (np.abs(along - step) < 0.07)] for step in STEPS]
        known = [(step, np.log(goal / np.median(ring, 0))) for step, ring in zip(STEPS, rings) if len(ring) > 60]
        steps, ratios = [step for step, _ in known], np.array([ratio for _, ratio in known])
        for channel in range(3):
            gain[:, :, channel] += weight[name] * np.interp(along, steps, ratios[:, channel])
    full = np.stack([np.asarray(Image.fromarray(gain[:, :, channel].astype(np.float32)).resize(image.size, Image.BICUBIC)) for channel in range(3)], 2)
    return Image.fromarray((np.asarray(image) * np.exp(0.9 * full)).clip(0, 255).astype(np.uint8))
