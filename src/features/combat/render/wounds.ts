import { Vector3, Vector4, type MeshPhysicalMaterial } from 'three';
import type { MoveId } from '../../../domain/combat/moves';
import type { CombatEvent } from '../../../domain/combat/state';
import type { BodyShape, BoneName } from './bodyData';

/** Golpes que pegam do lado esquerdo do rosto de quem leva. */
const FROM_RIGHT = new Set<MoveId>(['cross', 'elbow', 'cElbow', 'gElbow', 'backFist', 'wheelKick']);
const CUTTING = new Set<MoveId>(['elbow', 'cElbow', 'gElbow', 'bElbow', 'cHeadKnee']);

const VARYING = 'varying vec3 vRest;';
const SHADER = `
uniform vec3 uEye; uniform vec3 uRib; uniform vec3 uThigh;
uniform vec4 uHurt; uniform vec2 uBleed;
float patch3(vec3 center, vec3 size) { return 1.0 - smoothstep(0.1, 1.0, length((vRest - center) / size)); }
float grit(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 k = vec2(0.0, 1.0);
  #define H(o) fract(sin(dot(i + o, vec3(127.1, 311.7, 74.7))) * 43758.5)
  return mix(mix(mix(H(k.xxx), H(k.yxx), f.x), mix(H(k.xyx), H(k.yyx), f.x), f.y), mix(mix(H(k.xxy), H(k.yxy), f.x), mix(H(k.xyy), H(k.yyy), f.x), f.y), f.z); }
`;
const PAINT = `
#include <map_fragment>
{
  float side = sign(vRest.x);
  float face = vRest.x > 0.0 ? uHurt.x : uHurt.y;
  vec3 eye = vec3(uEye.x * side, uEye.yz);
  float rough = 0.55 + 0.6 * grit(vRest * 110.0);
  float flush = patch3(eye + vec3(0.012 * side, -0.03, -0.01), vec3(0.046, 0.046, 0.07)) * face;
  float swell = max(patch3(eye + vec3(0.0, -0.016, 0.005), vec3(0.027, 0.015, 0.05)), patch3(eye + vec3(0.008 * side, 0.02, 0.0), vec3(0.026, 0.013, 0.05))) * smoothstep(0.25, 1.0, face);
  flush = max(flush, patch3(vec3(0.13 * side, uRib.yz), vec3(0.075, 0.1, 0.14)) * uHurt.z);
  flush = max(flush, patch3(vec3((uThigh.x + 0.05) * side, uThigh.yz), vec3(0.085, 0.15, 0.13)) * uHurt.w);
  diffuseColor.rgb *= mix(vec3(1.0), vec3(1.02, 0.47, 0.42), clamp(flush * rough, 0.0, 0.85));
  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.5, 0.2, 0.32), clamp(swell * rough, 0.0, 0.85));
  // Sangue: do supercílio pela lateral do olho, e do nariz até a boca.
  float drift = (grit(vec3(7.0, vRest.y * 130.0, 3.0)) - 0.5) * 0.007;
  float front = step(uEye.z - 0.035, vRest.z);
  float cutX = abs(vRest.x - (uEye.x + 0.017) - drift), noseX = abs(abs(vRest.x + drift * 0.6) - 0.006);
  float cut = (1.0 - smoothstep(0.0006, 0.0034, cutX + 0.0014 * grit(vRest * 420.0))) * step(vRest.y, uEye.y + 0.024) * smoothstep(0.0, 0.01, vRest.y - (uEye.y + 0.02 - 0.12 * uBleed.x));
  float nose = (1.0 - smoothstep(0.0025, 0.0055, noseX)) * step(vRest.y, uEye.y - 0.045) * smoothstep(0.0, 0.006, vRest.y - (uEye.y - 0.045 - 0.05 * uBleed.y));
  float blood = front * max(cut * step(0.05, uBleed.x), nose * step(0.05, uBleed.y));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.22, 0.006, 0.004), clamp(blood, 0.0, 0.92));
}
`;

/** Marcas que a luta deixa: vermelhidão, inchaço e sangue, calculados direto na pele, sem textura nova. */
export class Wounds {
  /** Lado esquerdo e direito do rosto, costelas e pernas, de 0 a 1. */
  private readonly hurt = new Vector4();
  /** Supercílio e nariz. */
  private readonly bleed = { x: 0, y: 0 };

  constructor(skin: MeshPhysicalMaterial, { eye }: BodyShape, rest: Record<BoneName, Vector3>) {
    const [x, y, z] = eye;
    const uniforms = {
      uEye: { value: new Vector3(x, y, z) },
      uRib: { value: rest.spine2.clone().add(new Vector3(0, 0, 0.08)) },
      uThigh: { value: rest.thigh_l.clone().lerp(rest.calf_l, 0.72) },
      uHurt: { value: this.hurt },
      uBleed: { value: this.bleed },
    };
    skin.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${VARYING}`).replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${VARYING}${SHADER}`).replace('#include <map_fragment>', PAINT);
    };
    skin.customProgramCacheKey = () => 'wounds';
  }

  take(event: Extract<CombatEvent, { type: 'hit' }>) {
    if (event.isBlocked) return;
    const { hurt, bleed } = this;
    const more = (value: number, amount: number) => Math.min(1, value + amount);
    if (event.part === 'body') hurt.z = more(hurt.z, event.damage / 45);
    else if (event.part === 'legs') hurt.w = more(hurt.w, event.damage / 45);
    else {
      const isLeft = FROM_RIGHT.has(event.move);
      if (isLeft) hurt.x = more(hurt.x, event.damage / 32);
      else hurt.y = more(hurt.y, event.damage / 32);
      if (CUTTING.has(event.move) || (event.isHeavy && hurt.x > 0.5)) bleed.x = more(bleed.x, event.damage / 22);
      if (event.isHeavy) bleed.y = more(bleed.y, event.damage / 30);
    }
  }
}
