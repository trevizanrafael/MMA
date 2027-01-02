import { AdditiveBlending, BufferAttribute, BufferGeometry, CircleGeometry, Group, InstancedMesh, Matrix4, MeshStandardMaterial, NormalBlending, Points, PointsMaterial, Sprite, SpriteMaterial, type Vector3 } from 'three';
import { paintTexture } from './canvasTexture';

const COUNT = 220;
const dot = () =>
  paintTexture(64, 64, (context) => {
    const light = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    light.addColorStop(0, 'rgb(255 255 255 / 1)');
    light.addColorStop(0.35, 'rgb(255 255 255 / 0.55)');
    light.addColorStop(1, 'rgb(255 255 255 / 0)');
    context.fillStyle = light;
    context.fillRect(0, 0, 64, 64);
  });

const ring = () =>
  paintTexture(128, 128, (context) => {
    const light = context.createRadialGradient(64, 64, 34, 64, 64, 62);
    light.addColorStop(0, 'rgb(255 255 255 / 0)');
    light.addColorStop(0.7, 'rgb(255 255 255 / 0.9)');
    light.addColorStop(1, 'rgb(255 255 255 / 0)');
    context.fillStyle = light;
    context.fillRect(0, 0, 128, 128);
  });
const STAINS = 150;
const SHOCK_SECONDS = 0.24;

/** Gotas de suor e de sangue, e o clarão do impacto. */
export class Effects {
  readonly group = new Group();
  private readonly pools;
  private readonly flash: Sprite;
  private flashTime = 1;
  /** Onda que abre no ponto de um golpaço. */
  private readonly wave: Sprite;
  private waveTime = 1;
  /** Pingos que ficam na lona até o fim da luta. */
  private readonly stains: InstancedMesh;
  private stained = 0;

  constructor() {
    const map = dot();
    this.pools = {
      sweat: this.createPool(new PointsMaterial({ map, size: 0.035, color: '#dff1ff', transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false })),
      blood: this.createPool(new PointsMaterial({ map, size: 0.045, color: '#7d0a08', transparent: true, opacity: 0.95, blending: NormalBlending, depthWrite: false })),
    };
    this.flash = new Sprite(new SpriteMaterial({ map, color: '#fff3d0', transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0 }));
    this.wave = new Sprite(new SpriteMaterial({ map: ring(), color: '#fff6e2', transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0 }));
    const pool = new CircleGeometry(1, 9).rotateX(-Math.PI / 2);
    this.stains = new InstancedMesh(pool, new MeshStandardMaterial({ color: '#5c0a08', roughness: 0.45, transparent: true, opacity: 0.82, depthWrite: false }), STAINS);
    this.stains.count = 0;
    this.stains.frustumCulled = false;
    this.group.add(this.flash, this.wave, this.stains);
  }

  private createPool(material: PointsMaterial) {
    const position = new Float32Array(COUNT * 3).fill(-50);
    const geometry = new BufferGeometry();
    const attribute = new BufferAttribute(position, 3);
    geometry.setAttribute('position', attribute);
    const points = new Points(geometry, material);
    points.frustumCulled = false;
    this.group.add(points);
    return { position, attribute, speed: new Float32Array(COUNT * 3), next: 0 };
  }

  /** `force` perto de 1 é um golpe limpo; acima disso, um golpaço. */
  burst(kind: 'sweat' | 'blood', at: Vector3, direction: Vector3, force: number) {
    const pool = this.pools[kind];
    const count = Math.min(60, Math.round(10 + force * 18));
    for (let drop = 0; drop < count; drop += 1) {
      const place = pool.next * 3;
      pool.next = (pool.next + 1) % COUNT;
      at.toArray(pool.position, place);
      const spread = 0.9 + force * 0.5;
      pool.speed[place] = direction.x * force * 1.6 + (Math.random() - 0.5) * spread * 2;
      pool.speed[place + 1] = 0.5 + Math.random() * 1.6 * spread;
      pool.speed[place + 2] = direction.z * force * 1.6 + (Math.random() - 0.5) * spread * 2;
    }
  }

  shine(at: Vector3, force: number) {
    this.flash.position.copy(at);
    this.flash.scale.setScalar(0.25 + force * 0.3);
    this.flashTime = 0;
  }

  shock(at: Vector3) {
    this.wave.position.copy(at);
    this.waveTime = 0;
  }

  private stain(x: number, z: number) {
    const size = 0.008 + Math.random() ** 3 * 0.03;
    this.stains.setMatrixAt(this.stained % STAINS, new Matrix4().makeScale(size, 1, size * (0.7 + Math.random() * 0.6)).setPosition(x, 0.006, z));
    this.stained += 1;
    this.stains.count = Math.min(STAINS, this.stained);
    this.stains.instanceMatrix.needsUpdate = true;
  }

  update(dt: number) {
    this.flashTime += dt;
    this.waveTime += dt;
    const open = Math.min(1, this.waveTime / SHOCK_SECONDS);
    this.wave.scale.setScalar(0.15 + open * 0.95);
    this.wave.material.opacity = 0.6 * (1 - open);
    this.flash.material.opacity = Math.max(0, 0.75 - this.flashTime * 8);
    for (const pool of Object.values(this.pools)) {
      const { position, speed, attribute } = pool;
      for (let place = 0; place < position.length; place += 3) {
        const height = position[place + 1] ?? -50;
        if (height < 0.01) continue;
        speed[place + 1] = (speed[place + 1] ?? 0) - 9.8 * dt;
        for (let axis = 0; axis < 3; axis += 1) position[place + axis] = (position[place + axis] ?? 0) + (speed[place + axis] ?? 0) * dt;
        if ((position[place + 1] ?? 0) >= 0.01) continue;
        if (pool === this.pools.blood) this.stain(position[place] ?? 0, position[place + 2] ?? 0);
        position[place + 1] = -50;
      }
      attribute.needsUpdate = true;
    }
  }
}
