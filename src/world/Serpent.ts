import { Color, Group, Mesh, Vector3 } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { float, mix, mx_noise_float, positionLocal, time, uniform, vec3 } from 'three/tsl';
import { cone, mat, sphere } from '../core/Factory';
import { PALETTE } from './palette';

/**
 * A segmented serpent.
 *
 * The body is a chain of spheres whose radius tapers towards the tail. Posing it
 * is a matter of writing world positions into the segments, which means the same
 * mesh serves a swimming Kaliya, a rearing hood and Aghasura's throat -- the
 * level supplies the curve, this supplies the flesh.
 */
export interface SerpentOptions {
  segments: number;
  /** Radius at the head; the tail tapers to a fraction of it. */
  girth: number;
  /** Base scale colour. */
  colour?: number;
  /** 0..1 sickly glow, for a poisoned or demonic serpent. */
  venom?: number;
  hoods?: number;
}

export class Serpent {
  readonly group = new Group();
  readonly head = new Group();
  /** One node per body segment, head first. */
  readonly nodes: Mesh[] = [];
  /** Rearing hoods, if any were requested. */
  readonly hoods: Group[] = [];
  private readonly venomAmount = uniform(float(0));
  private readonly material: MeshStandardNodeMaterial;
  private readonly girth: number;
  /** Head position from the last pose, kept so segment 1 can aim it. */
  private readonly headAnchor = new Vector3();

  constructor(opts: SerpentOptions) {
    this.girth = opts.girth;

    const material = new MeshStandardNodeMaterial();
    material.roughness = 0.42;
    material.metalness = 0.15;
    material.color = new Color(opts.colour ?? 0x27354a);

    // Scales, as banded noise along the body, tinted towards a bruised purple
    // as the venom uniform rises.
    const bands = mx_noise_float(vec3(
      positionLocal.x.mul(6),
      positionLocal.y.mul(6),
      positionLocal.z.mul(6).add(time.mul(0.12)),
    ));
    const scaleTone = mix(vec3(0.10, 0.14, 0.22), vec3(0.24, 0.34, 0.42), bands.mul(0.5).add(0.5));
    const sick = mix(vec3(0.16, 0.08, 0.20), vec3(0.34, 0.16, 0.30), bands.mul(0.5).add(0.5));
    material.colorNode = mix(scaleTone, sick, this.venomAmount);
    material.emissiveNode = vec3(0.28, 0.06, 0.34).mul(this.venomAmount).mul(bands.mul(0.3).add(0.5));
    this.material = material;

    for (let i = 0; i < opts.segments; i += 1) {
      const t = i / Math.max(1, opts.segments - 1);
      // Thickest just behind the head, tapering to a point -- a uniform tube
      // reads as a pipe, not an animal.
      const taper = Math.sin((1 - t) * Math.PI * 0.62 + 0.22) * (1 - t * 0.55);
      const node = new Mesh(sphere(opts.girth * Math.max(0.12, taper), 12), material);
      node.castShadow = true;
      this.group.add(node);
      this.nodes.push(node);
    }

    // The head rides the first node.
    const skull = new Mesh(sphere(opts.girth * 1.15, 14), material);
    skull.scale.set(1, 0.8, 1.35);
    skull.castShadow = true;
    this.head.add(skull);

    const jaw = new Mesh(cone(opts.girth * 0.8, opts.girth * 1.5, 8), material);
    jaw.rotation.x = -Math.PI / 2;
    jaw.position.z = opts.girth * 1.5;
    this.head.add(jaw);

    for (const side of [-1, 1]) {
      const eye = new Mesh(sphere(opts.girth * 0.22, 8), mat({
        colour: PALETTE.marigold,
        roughness: 0.2,
        emissive: PALETTE.fire,
        emissiveIntensity: 1.6,
      }));
      eye.position.set(side * opts.girth * 0.55, opts.girth * 0.38, opts.girth * 0.7);
      this.head.add(eye);
    }
    this.group.add(this.head);

    for (let i = 0; i < (opts.hoods ?? 0); i += 1) {
      const hood = new Group();
      const fan = new Mesh(sphere(opts.girth * 1.5, 12), material);
      fan.scale.set(1.5, 1.15, 0.28);
      fan.castShadow = true;
      hood.add(fan);
      const crest = new Mesh(sphere(opts.girth * 0.95, 12), material);
      crest.scale.set(1, 0.78, 1.3);
      crest.position.z = opts.girth * 0.5;
      hood.add(crest);
      this.hoods.push(hood);
      this.group.add(hood);
    }

    this.venom = opts.venom ?? 0;
  }

  get venom(): number {
    return this.venomAmount.value;
  }

  set venom(value: number) {
    this.venomAmount.value = Math.max(0, Math.min(1, value));
  }

  /**
   * Lays the body along a curve.
   *
   * @param at Called per segment with a 0..1 position along the body; returns
   *   the world point that segment should sit at.
   */
  poseAlong(at: (t: number, index: number) => Vector3): void {
    const count = this.nodes.length;

    for (let i = 0; i < count; i += 1) {
      const t = i / Math.max(1, count - 1);
      const point = at(t, i);
      const node = this.nodes[i];
      if (!node) continue;
      node.position.copy(point);

      // Copied, never aliased: callers routinely return one scratch vector for
      // every segment, so holding onto `point` would make the previous position
      // and the current one the same object.
      if (i === 0) {
        this.head.position.copy(point);
        this.headAnchor.copy(point);
      } else if (i === 1) {
        // Aim the head away from the second segment, so the jaw always leads.
        this.head.lookAt(
          this.headAnchor.x * 2 - point.x,
          this.headAnchor.y * 2 - point.y,
          this.headAnchor.z * 2 - point.z,
        );
      }
    }
  }

  /** Fans the hoods out around a centre, all facing outward and upward. */
  poseHoods(centre: Vector3, radius: number, height: number, phase: number, risen: readonly number[] = []): void {
    this.hoods.forEach((hood, i) => {
      const spread = (i - (this.hoods.length - 1) / 2) * 0.42;
      const a = phase + spread;
      const rise = risen[i] ?? 1;
      hood.position.set(
        centre.x + Math.sin(a) * radius,
        centre.y + height * rise,
        centre.z + Math.cos(a) * radius,
      );
      hood.rotation.y = a;
      hood.rotation.x = -0.3 * rise;
      hood.visible = rise > 0.02;
    });
  }

  /** World position of a hood's top surface, for landing on. */
  hoodTop(index: number, out: Vector3): Vector3 {
    const hood = this.hoods[index];
    if (!hood) return out.set(0, 0, 0);
    return out.copy(hood.position).add(new Vector3(0, this.girth * 0.9, 0));
  }

  dispose(): void {
    this.material.dispose();
  }
}
