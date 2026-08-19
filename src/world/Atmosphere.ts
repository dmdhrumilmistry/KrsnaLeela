import {
  AmbientLight,
  BackSide,
  Color,
  DirectionalLight,
  FogExp2,
  Group,
  Mesh,
  Scene,
  SphereGeometry,
  Vector3,
} from 'three';
import { MeshBasicNodeMaterial, type WebGPURenderer } from 'three/webgpu';
import {
  float,
  mix,
  mx_noise_float,
  normalize,
  positionLocal,
  step,
  uniform,
  vec3,
  vec4,
} from 'three/tsl';
import { MOODS, type SkyMood } from './palette';
import type { TimeOfDay } from '../data/levels';
import type { QualitySettings } from '../core/Quality';

/**
 * Sky and light, painted rather than simulated.
 *
 * An earlier pass had a physically-based scattering sky here, baked into an
 * environment map for image-based lighting. That was the right answer for a
 * photoreal target and the wrong one for this: a comic sky is flat colour with
 * drawn cloud shapes, and cel surfaces have no specular response, so there is
 * nothing an environment map could be reflected in. Reflections were replaced
 * with a flat ambient term, which is cheaper and far more controllable.
 *
 * What the sun still does is decide which side of everything is in shade. That
 * matters more here than in a realistic renderer, because with only two tones
 * per surface the terminator *is* the form.
 *
 * The gradient and the clouds are both quantised into flat bands. A smooth
 * gradient in the sky immediately gives away that the rest of the image is drawn.
 */
export class Atmosphere {
  readonly group = new Group();
  readonly sun: DirectionalLight;
  readonly ambient: AmbientLight;
  /** Direction the sunlight arrives from, normalised. */
  readonly sunDirection = new Vector3();

  private readonly dome: Mesh;
  private readonly material: MeshBasicNodeMaterial;
  private readonly zenith = uniform(vec3(0, 0, 0));
  private readonly horizon = uniform(vec3(0, 0, 0));
  private readonly cloudColour = uniform(vec3(0, 0, 0));
  private readonly cloudShadeColour = uniform(vec3(0, 0, 0));
  private readonly coverage = uniform(float(0.4));
  private params: SkyMood;

  constructor(quality: QualitySettings, time: TimeOfDay = 'morning') {
    this.params = MOODS[time];

    const material = new MeshBasicNodeMaterial();
    material.side = BackSide;
    material.depthWrite = false;
    material.fog = false;

    const dir = normalize(positionLocal);
    const up = dir.y.clamp(0, 1);

    // Three flat bands from horizon to zenith. Quantising the ramp is what makes
    // it read as painted paper rather than as a rendered gradient.
    const banded = up.mul(3).floor().div(2).clamp(0, 1);
    const base = mix(this.horizon, this.zenith, banded);

    // Cloud streaks: noise stretched hard on the vertical axis, so the shapes
    // come out as long torn ribbons rather than as puffs.
    const p = vec3(dir.x.mul(1.1), dir.y.mul(6.5), dir.z.mul(1.1));
    const shape = mx_noise_float(p).mul(0.5).add(0.5);
    const detail = mx_noise_float(p.mul(2.4)).mul(0.5).add(0.5);
    const field = shape.mul(0.7).add(detail.mul(0.3));

    // Two hard thresholds give a cloud with a lit body and a shaded underside --
    // the same two-tone logic every surface uses.
    const threshold = float(1).sub(this.coverage);
    const body = step(threshold, field);
    const lit = step(threshold.add(0.07), field);

    // Barely any fade. The previous mask ramped in over the first third of the
    // sky, which is the only part a third-person camera ever frames -- so the
    // clouds were being faded to nothing exactly where they needed to be seen.
    // The reference art carries cloud right down to the horizon line.
    const altitude = up.smoothstep(0.0, 0.05);
    const cloudTone = mix(this.cloudShadeColour, this.cloudColour, lit);
    const sky = mix(base, cloudTone, body.mul(altitude));

    material.colorNode = vec4(sky, 1);
    this.material = material;

    // Inside the camera's far plane, which is 900. At 4000 the dome was clipped
    // away and the flat background colour showed through instead -- so none of
    // the banding or cloud work below was reaching the screen at all.
    this.dome = new Mesh(new SphereGeometry(760, 40, 24), material);
    this.dome.frustumCulled = false;
    this.group.add(this.dome);

    this.sun = new DirectionalLight(0xffffff, 2.3);
    this.sun.castShadow = quality.shadowMapSize > 0;
    this.sun.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 260;
    const extent = 85;
    this.sun.shadow.camera.left = -extent;
    this.sun.shadow.camera.right = extent;
    this.sun.shadow.camera.top = extent;
    this.sun.shadow.camera.bottom = -extent;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.05;

    // Flat, not hemispherical: the shade band wants to be one colour everywhere,
    // or the two-tone read breaks up across a large surface.
    this.ambient = new AmbientLight(0xffffff, 0.85);
    this.group.add(this.sun, this.sun.target, this.ambient);

    this.apply(time);
  }

  apply(time: TimeOfDay): void {
    const m = MOODS[time];
    this.params = m;

    const tint = new Color();
    const set = (target: { value: Vector3 }, hex: number): void => {
      tint.setHex(hex);
      target.value.set(tint.r, tint.g, tint.b);
    };
    set(this.zenith, m.zenith);
    set(this.horizon, m.horizon);
    set(this.cloudColour, m.cloud);
    set(this.cloudShadeColour, m.cloudShade);
    this.coverage.value = m.cloudCover;

    const phi = (90 - m.sunElevation) * (Math.PI / 180);
    const theta = m.sunAzimuth * (Math.PI / 180);
    this.sunDirection.setFromSphericalCoords(1, phi, theta);

    this.sun.color.setHex(m.sunColour);
    this.sun.intensity = m.sunIntensity;
    this.sun.position.copy(this.sunDirection).multiplyScalar(140);

    this.ambient.color.setHex(m.ambientColour);
    this.ambient.intensity = m.ambientIntensity;
  }

  /** Flat backdrop and distance fog matched to the sky. */
  applyFog(scene: Scene): void {
    scene.fog = new FogExp2(this.params.fogColour, this.params.fogDensity);
    scene.background = new Color(this.params.horizon);
  }

  get exposure(): number {
    return this.params.exposure;
  }

  get mood(): SkyMood {
    return this.params;
  }

  /**
   * Sets tone-mapping exposure for the current hour.
   *
   * No environment map is baked -- see the note at the top of this file. The
   * name is kept because levels call it at the same point in their setup, and
   * the scene's environment is explicitly cleared so a stale one from the
   * earlier art direction cannot linger and tint everything.
   */
  bake(renderer: WebGPURenderer, scene: Scene): void {
    renderer.toneMappingExposure = this.params.exposure;
    scene.environment = null;
  }

  /** Keeps the shadow frustum and the dome centred on the player. */
  follow(target: Vector3): void {
    this.dome.position.set(target.x, 0, target.z);
    this.sun.position.copy(this.sunDirection).multiplyScalar(140).add(target);
    this.sun.target.position.copy(target);
    this.sun.target.updateMatrixWorld();
  }

  dispose(): void {
    this.dome.geometry.dispose();
    this.material.dispose();
  }
}
