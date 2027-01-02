import { Vector3 } from 'three';

/** Normais suaves: vértices separados só pela textura (`weld` igual) recebem a mesma luz. */
export function smoothNormals(position: Float32Array, index: Uint32Array, weld: Uint32Array): Float32Array {
  const sums = new Float32Array((weld.reduce((top, value) => Math.max(top, value), 0) + 1) * 3);
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  for (let at = 0; at < index.length; at += 3) {
    const corners = [index[at] ?? 0, index[at + 1] ?? 0, index[at + 2] ?? 0] as const;
    a.fromArray(position, corners[0] * 3);
    b.fromArray(position, corners[1] * 3).sub(a);
    c.fromArray(position, corners[2] * 3).sub(a);
    b.cross(c);
    for (const corner of corners) {
      const place = (weld[corner] ?? 0) * 3;
      sums[place] = (sums[place] ?? 0) + b.x;
      sums[place + 1] = (sums[place + 1] ?? 0) + b.y;
      sums[place + 2] = (sums[place + 2] ?? 0) + b.z;
    }
  }
  const normals = new Float32Array(position.length);
  weld.forEach((point, vertex) => a.fromArray(sums, point * 3).normalize().toArray(normals, vertex * 3));
  return normals;
}
