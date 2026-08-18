import {
  AmbientLight,
  BackSide,
  DirectionalLight,
  Group,
  Mesh,
  SphereGeometry,
  Vector3,
} from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { mix, normalize, positionLocal, pow, smoothstep, uniform, vec3, vec4 } from 'three/tsl';
import { MOODS } from './palette';
import type { TimeOfDay } from '../data/levels';

/**
 * Sky dome and the lighting that goes with it.
 *
 * The gradient is a TSL node graph rather than a GLSL `ShaderMaterial`, which is
 * the whole reason this project can claim both APIs: the same graph is compiled
 * to WGSL on the WebGPU backend and to GLSL on the WebGL2 one, so there is one
 * shader to maintain and no divergence between the two paths.
 */
export class Sky {
  readonly group = new Group();
  readonly sun: DirectionalLight;
  readonly ambient: AmbientLight;
  /** Direction the sunlight comes *from*, for shaders that need it. */
  readonly sunDirection = new Vector3();

  private readonly topColour = uniform(vec3(0, 0, 0));
  private readonly bottomColour = uniform(vec3(0, 0, 0));
  private readonly sunColour = uniform(vec3(0, 0, 0));
  private readonly sunVector = uniform(vec3(0, 1, 0));
  private readonly dome: Mesh;

  constructor(radius = 600) {
    const material = new MeshBasicNodeMaterial();
    material.side = BackSide;
    // Unlit and depth-blind: the dome must never occlude anything or receive
    // fog, it is only ever the backdrop.
    material.depthWrite = false;
    material.fog = false;

    const dir = normalize(positionLocal);
    const up = dir.y;

    // Horizon-to-zenith gradient, biased so the interesting band sits low in
    // frame where the player actually looks.
    const gradient = smoothstep(-0.08, 0.55, up);
    const base = mix(this.bottomColour, this.topColour, gradient);

    // Sun as a wide falloff rather than a disc: a hard disc reads as a bug at
    // this art direction, and the glow is what sells the time of day.
    const toSun = dir.dot(normalize(this.sunVector)).clamp(0, 1);
    const halo = pow(toSun, 22).mul(0.55).add(pow(toSun, 4).mul(0.16));

    material.colorNode = vec4(base.add(this.sunColour.mul(halo)), 1);

    this.dome = new Mesh(new SphereGeometry(radius, 32, 20), material);
    this.dome.frustumCulled = false;
    this.group.add(this.dome);

    this.sun = new DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 220;
    const extent = 90;
    this.sun.shadow.camera.left = -extent;
    this.sun.shadow.camera.right = extent;
    this.sun.shadow.camera.top = extent;
    this.sun.shadow.camera.bottom = -extent;
    // Without this, shadow acne stipples every large flat surface.
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.04;

    this.ambient = new AmbientLight(0xffffff, 0.8);
    this.group.add(this.sun, this.sun.target, this.ambient);
  }

  /** Applies a time of day to the dome and both lights. */
  apply(time: TimeOfDay): void {
    const m = MOODS[time];

    this.topColour.value.set(m.top.r, m.top.g, m.top.b);
    this.bottomColour.value.set(m.bottom.r, m.bottom.g, m.bottom.b);
    this.sunColour.value.set(m.sun.r, m.sun.g, m.sun.b);

    const cos = Math.cos(m.sunElevation);
    this.sunDirection
      .set(Math.sin(m.sunAzimuth) * cos, Math.sin(m.sunElevation), Math.cos(m.sunAzimuth) * cos)
      .normalize();
    this.sunVector.value.set(this.sunDirection.x, this.sunDirection.y, this.sunDirection.z);

    this.sun.position.copy(this.sunDirection).multiplyScalar(120);
    this.sun.color.copy(m.sun);
    this.sun.intensity = m.sunIntensity;
    this.ambient.color.copy(m.ambient);
    this.ambient.intensity = m.ambientIntensity;
  }

  /** Keeps the shadow frustum and dome centred on the player. */
  follow(target: Vector3): void {
    this.dome.position.set(target.x, 0, target.z);
    this.sun.position.copy(this.sunDirection).multiplyScalar(120).add(target);
    this.sun.target.position.copy(target);
    this.sun.target.updateMatrixWorld();
  }

  dispose(): void {
    this.dome.geometry.dispose();
    (this.dome.material as MeshBasicNodeMaterial).dispose();
  }
}
