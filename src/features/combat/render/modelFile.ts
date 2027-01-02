/** Pasta dos modelos 3D publicados com o jogo. */
export const MODELS = `${import.meta.env.BASE_URL}models/`;

const TYPES = { f4: Float32Array, u4: Uint32Array, u2: Uint16Array, u1: Uint8Array, i2: Int16Array } as const;
const isKnown = (kind: string): kind is keyof typeof TYPES => kind in TYPES;

export interface ModelFile<Header> {
  header: Header;
  /** Vetor do arquivo; o tipo é combinado com scripts/fighters3d. */
  take: <T>(name: string) => T;
}

async function inflate(response: Response): Promise<ArrayBuffer> {
  if (!response.ok || !response.body) throw new Error(`Modelo indisponível: ${response.status}`);
  const packed = await response.arrayBuffer();
  const magic = new Uint8Array(packed, 0, 2);
  // Alguns servidores já entregam o arquivo descompactado.
  if (magic[0] !== 0x1f || magic[1] !== 0x8b) return packed;
  return new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

export async function loadModel<Header>(name: string): Promise<ModelFile<Header>> {
  const buffer = await inflate(await fetch(`${MODELS}${name}.bin`));
  const size = new DataView(buffer).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))) as Header & { arrays: Record<string, [string, number]> };
  const arrays: Record<string, unknown> = {};
  let offset = 4 + size;
  for (const [key, [kind, length]] of Object.entries(header.arrays)) {
    if (!isKnown(kind)) throw new Error(`Tipo desconhecido no modelo: ${kind}`);
    const array = new TYPES[kind](buffer, offset, length);
    arrays[key] = array;
    offset += Math.ceil(array.byteLength / 4) * 4;
  }
  return { header, take: <T,>(key: string) => arrays[key] as T };
}
