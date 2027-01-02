import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, NormalBlending, Points, PointsMaterial, Sprite, SpriteMaterial, type Vector3 } from 'three';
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

/** Gotas de suor e de sangue, e o clarão do impacto. */
export class Effects {
  readonly group = new Group();
  private readonly pools;
  private readonly flash: Sprite;
  private flashTime = 1;

  constructor() {
    const map = dot();
    this.pools = {
      sweat: this.createPool(new PointsMaterial({ map, size: 0.035, color: '#dff1ff', transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false })),
      blood: this.createPool(new PointsMaterial({ map, size: 0.045, color: '#7d0a08', transparent: true, opacity: 0.95, blending: NormalBlending, depthWrite: false })),
    };
    this.flash = new Sprite(new SpriteMaterial({ map, color: '#fff3d0', transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0 }));
    this.group.add(this.flash);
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

  update(dt: number) {
    this.flashTime += dt;
    this.flash.material.opacity = Math.max(0, 0.75 - this.flashTime * 8);
    for (const { position, speed, attribute } of Object.values(this.pools)) {
      for (let place = 0; place < position.length; place += 3) {
        const height = position[place + 1] ?? -50;
        if (height < 0.01) continue;
        speed[place + 1] = (speed[place + 1] ?? 0) - 9.8 * dt;
        for (let axis = 0; axis < 3; axis += 1) position[place + axis] = (position[place + axis] ?? 0) + (speed[place + axis] ?? 0) * dt;
        if ((position[place + 1] ?? 0) < 0.01) position[place + 1] = -50;
      }
      attribute.needsUpdate = true;
    }
  }
}
