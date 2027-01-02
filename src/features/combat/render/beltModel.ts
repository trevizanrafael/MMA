import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, Mesh, MeshPhysicalMaterial, SRGBColorSpace, type Vector3 } from 'three';
import type { BodyShape } from './bodyData';

const COLUMNS = 64;
const ROWS = 6;
/** Altura do desenho inteiro, correia e placa, em metros; a largura segue a proporção da ilustração. */
const HEIGHT = 0.27;
const RATIO = 720 / 300;
const GAP = 0.016;
const SLICES = 72;

/** Distância do eixo até o pano, em volta da cintura, logo abaixo do cós. */
function waistline(shape: BodyShape, center: Vector3) {
  const shorts = shape.groups.find(({ name }) => name === 'shorts');
  const used = shorts ? shape.index.subarray(shorts.start, shorts.start + shorts.count) : [];
  let top = -Infinity;
  for (const vertex of used) top = Math.max(top, shape.position[vertex * 3 + 1] ?? -Infinity);
  const y = top - 0.075;
  const reach = new Float32Array(SLICES);
  for (const vertex of used) {
    const [px = 0, py = 0, pz = 0] = shape.position.subarray(vertex * 3, vertex * 3 + 3);
    if (Math.abs(py - y) > 0.08) continue;
    const slice = Math.round(((Math.atan2(px - center.x, pz - center.z) / (Math.PI * 2) + 1) % 1) * SLICES) % SLICES;
    reach[slice] = Math.max(reach[slice] ?? 0, Math.hypot(px - center.x, pz - center.z));
  }
  const known = reach.map((value, slice) => value || Math.max(reach[(slice + 1) % SLICES] ?? 0, reach[(slice + SLICES - 1) % SLICES] ?? 0, 0.12));
  // Couro não acompanha cada dobra do pano.
  const smooth = known.map((_, slice) => [-3, -2, -1, 0, 1, 2, 3].reduce((sum, step) => sum + (known[(slice + step + SLICES) % SLICES] ?? 0), 0) / 7);
  return {
    y,
    radiusAt: (angle: number) => {
      const place = ((angle / (Math.PI * 2) + 1) % 1) * SLICES;
      const low = Math.floor(place);
      const mix = place - low;
      return (smooth[low % SLICES] ?? 0) * (1 - mix) + (smooth[(low + 1) % SLICES] ?? 0) * mix + GAP;
    },
  };
}

/** Cinturão preso na cintura, feito da mesma ilustração que aparece nas telas. */
export function createBelt(shape: BodyShape, pelvis: Vector3, image: HTMLImageElement): Mesh {
  const { y, radiusAt } = waistline(shape, pelvis);
  const width = HEIGHT * RATIO;
  const points: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  // Anda pelo contorno para a placa não esticar onde o quadril é mais largo.
  const half: number[] = [0];
  for (let column = 1; column <= COLUMNS / 2; column += 1) {
    const before = half[column - 1] ?? 0;
    half.push(before + width / COLUMNS / radiusAt(before));
  }
  for (let column = 0; column <= COLUMNS; column += 1) {
    const step = column - COLUMNS / 2;
    const angle = Math.sign(step) * (half[Math.abs(step)] ?? 0);
    const along = column / COLUMNS;
    for (let row = 0; row <= ROWS; row += 1) {
      const up = row / ROWS;
      // A placa do meio é grossa; a correia encosta no corpo.
      const plate = Math.max(0, 1 - Math.abs(along - 0.5) * 5) ** 0.5 * 0.012;
      const radius = radiusAt(angle) + plate;
      points.push(Math.sin(angle) * radius, y + (up - 0.5) * HEIGHT - pelvis.y, Math.cos(angle) * radius);
      uvs.push(along, up);
    }
  }
  for (let column = 0; column < COLUMNS; column += 1) {
    for (let row = 0; row < ROWS; row += 1) {
      const corner = column * (ROWS + 1) + row;
      index.push(corner, corner + ROWS + 1, corner + 1, corner + 1, corner + ROWS + 1, corner + ROWS + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const canvas = document.createElement('canvas');
  canvas.width = 1440;
  canvas.height = 600;
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const mesh = new Mesh(geometry, new MeshPhysicalMaterial({ map, alphaTest: 0.5, side: DoubleSide, roughness: 0.3, metalness: 0.15, clearcoat: 0.9, clearcoatRoughness: 0.2 }));
  mesh.castShadow = true;
  mesh.visible = false;
  return mesh;
}
