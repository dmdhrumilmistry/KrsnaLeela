import { DoubleSide, Mesh, PlaneGeometry } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import {
  float,
  mix,
  mx_noise_float,
  positionWorld,
  pow,
  time,
  uniform,
  vec2,
  vec3,
} from 'three/tsl';

/**
 * The river.
 *
 * Two layers of noise scrolling at different speeds and directions read as
 * moving water far better than one does, and the cheap trick that sells it is
 * driving normals from the same field the colour comes from, so highlights sit
 * on the crests rather than floating independently of them.
 *
 * Written entirely in TSL so it compiles to WGSL and GLSL from one definition.
 */
export interface WaterOptions {
  width: number;
  depth: number;
  /** Water level in world units. */
  level?: number;
  /** 0 = clean Yamuna, 1 = fully poisoned by Kaliya. */
  poison?: number;
  flowSpeed?: number;
}

export class Yamuna {
  readonly mesh: Mesh;
  /** 0..1; levels animate this as Kaliya is subdued and the river clears. */
  private readonly poisonAmount = uniform(float(0));
  private readonly flow = uniform(float(1));

  constructor(opts: WaterOptions) {
    const material = new MeshStandardNodeMaterial();
    material.side = DoubleSide;
    material.transparent = true;
    // Not a mirror. At 0.12 the surface reflected the whole sky at full
    // intensity and read as a sheet of white; real river water scatters.
    material.roughness = 0.34;
    material.metalness = 0.0;

    // World-space UVs, so the surface can be any size without stretching and
    // adjoining water planes line up.
    const p = vec2(positionWorld.x.mul(0.09), positionWorld.z.mul(0.09));
    const drift = time.mul(this.flow);

    const swell = mx_noise_float(vec3(p.x, p.y, drift.mul(0.22)));
    const ripple = mx_noise_float(vec3(p.x.mul(3.4).add(drift.mul(0.5)), p.y.mul(3.4), drift.mul(0.7)));
    const field = swell.mul(0.68).add(ripple.mul(0.32));

    const clean = mix(vec3(0.07, 0.23, 0.36), vec3(0.18, 0.49, 0.55), field.mul(0.5).add(0.5));
    const fouled = mix(vec3(0.10, 0.06, 0.15), vec3(0.20, 0.12, 0.10), field.mul(0.5).add(0.5));
    const body = mix(clean, fouled, this.poisonAmount);

    // Foam on the crests only. `pow` keeps it to the very tops instead of
    // fogging the whole surface.
    const crest = pow(field.mul(0.5).add(0.5).clamp(0, 1), 9).mul(0.35);
    const foam = mix(vec3(0.85, 0.92, 0.95), vec3(0.42, 0.36, 0.30), this.poisonAmount);

    material.colorNode = mix(body, foam, crest);
    material.opacityNode = mix(float(0.82), float(0.96), this.poisonAmount);
    material.emissiveNode = fouled.mul(this.poisonAmount).mul(0.22);

    // Perturb the normal from the same noise field, offset-sampled. Cheaper than
    // a normal map and automatically in sync with the colour.
    const e = 0.12;
    const hx = mx_noise_float(vec3(p.x.add(e).mul(3.4).add(drift.mul(0.5)), p.y.mul(3.4), drift.mul(0.7)));
    const hz = mx_noise_float(vec3(p.x.mul(3.4).add(drift.mul(0.5)), p.y.add(e).mul(3.4), drift.mul(0.7)));
    material.normalNode = vec3(ripple.sub(hx).mul(2.2), 1, ripple.sub(hz).mul(2.2)).normalize();

    const geometry = new PlaneGeometry(opts.width, opts.depth, 1, 1);
    geometry.rotateX(-Math.PI / 2);

    this.mesh = new Mesh(geometry, material);
    this.mesh.position.y = opts.level ?? 0;
    this.mesh.receiveShadow = false;

    this.poison = opts.poison ?? 0;
    this.flow.value = opts.flowSpeed ?? 1;
  }

  get poison(): number {
    return this.poisonAmount.value;
  }

  set poison(value: number) {
    this.poisonAmount.value = Math.max(0, Math.min(1, value));
  }

  get level(): number {
    return this.mesh.position.y;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as MeshStandardNodeMaterial).dispose();
  }
}
