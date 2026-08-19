import {
  Color,
  DirectionalLight,
  FogExp2,
  Group,
  HemisphereLight,
  Scene,
  Vector3,
  type Texture,
} from 'three';
import { PMREMGenerator, type WebGPURenderer } from 'three/webgpu';
import { SkyMesh } from 'three/addons/objects/SkyMesh.js';
import type { TimeOfDay } from '../data/levels';
import type { QualitySettings } from '../core/Quality';

/**
 * Sky, sun, and the image-based lighting baked from them.
 *
 * This replaces the hand-mixed gradient the game started with, and it is the
 * single largest difference between the old look and the new one. Two things
 * are going on:
 *
 * 1. The sky is a real atmospheric scattering model -- Rayleigh scattering for
 *    the blue, Mie for the haze around the sun -- so the horizon, the sun's
 *    colour and the way dusk goes orange all fall out of the sun's elevation
 *    instead of being art-directed by hand.
 *
 * 2. That sky is then rendered to a cube map and prefiltered into an
 *    environment map. Every PBR surface in the scene lights from it. A metal
 *    pot picks up the actual sky above it and the actual ground bounce below;
 *    shaded sides stop being flat ambient grey. Without this step PBR materials
 *    look like plastic, and it is most of why untextured real-time work reads
 *    as "3D render" rather than "photograph".
 *
 * Both are node-based, so they compile on WebGPU and on the WebGL2 fallback.
 */

export interface AtmosphereParams {
  /** Degrees above the horizon. Negative is below it. */
  elevation: number;
  /** Degrees around the compass. */
  azimuth: number;
  /** Haze. Low is a clear day, high is dusty or humid. */
  turbidity: number;
  /** Strength of the blue. Drops at dusk as the path through air lengthens. */
  rayleigh: number;
  mieCoefficient: number;
  /** Forward-scattering: how tight the glow around the sun is. */
  mieDirectionalG: number;
  /** Direct sunlight colour and strength. */
  sunColour: number;
  sunIntensity: number;
  /** How strongly the baked environment lights the scene. */
  envIntensity: number;
  /**
   * Sky and ground colours for the hemisphere fill.
   *
   * Kept to a trace by day: the environment map already supplies sky and bounce
   * light, and stacking a hemisphere light on top of it is double-counting --
   * which is exactly what washed the first build out to milk. It earns its keep
   * at night, where the environment is nearly black.
   */
  skyFill: number;
  groundFill: number;
  fillIntensity: number;
  fogColour: number;
  fogDensity: number;
  /**
   * Tone-mapping exposure.
   *
   * A physically-based sky emits values far above 1, so this sits well below it.
   * Without that the sky clips to white and every lit surface goes pastel --
   * which is what the first pass at this looked like.
   */
  exposure: number;
}

/**
 * Per time of day. Elevation is doing most of the work -- the scattering model
 * derives the rest -- so these are mostly small nudges for mood.
 */
export const ATMOSPHERES: Readonly<Record<TimeOfDay, AtmosphereParams>> = {
  dawn: {
    elevation: 3.5,
    azimuth: 110,
    turbidity: 6,
    rayleigh: 2.6,
    mieCoefficient: 0.012,
    mieDirectionalG: 0.86,
    sunColour: 0xffcfa0,
    sunIntensity: 1.7,
    envIntensity: 0.4,
    skyFill: 0x8aa0c8,
    groundFill: 0x6b5a44,
    fillIntensity: 0.1,
    fogColour: 0xc9a882,
    fogDensity: 0.0085,
    exposure: 0.38,
  },
  morning: {
    elevation: 26,
    azimuth: 125,
    turbidity: 3.2,
    rayleigh: 1.6,
    mieCoefficient: 0.005,
    mieDirectionalG: 0.8,
    sunColour: 0xfff3e0,
    sunIntensity: 2.2,
    envIntensity: 0.45,
    skyFill: 0x9fc0e8,
    groundFill: 0x6f6a4a,
    fillIntensity: 0.08,
    fogColour: 0xc4d8e8,
    fogDensity: 0.0042,
    exposure: 0.32,
  },
  noon: {
    elevation: 62,
    azimuth: 175,
    turbidity: 2.4,
    rayleigh: 1.1,
    mieCoefficient: 0.004,
    mieDirectionalG: 0.78,
    sunColour: 0xffffff,
    sunIntensity: 2.6,
    envIntensity: 0.45,
    skyFill: 0xb0d0f0,
    groundFill: 0x77704e,
    fillIntensity: 0.06,
    fogColour: 0xcfe2ee,
    fogDensity: 0.0028,
    exposure: 0.28,
  },
  dusk: {
    elevation: 1.6,
    azimuth: 285,
    turbidity: 8,
    rayleigh: 3.2,
    mieCoefficient: 0.02,
    mieDirectionalG: 0.9,
    sunColour: 0xffa055,
    sunIntensity: 1.6,
    envIntensity: 0.4,
    skyFill: 0x6a5f8c,
    groundFill: 0x4a3a30,
    fillIntensity: 0.14,
    fogColour: 0xb8703f,
    fogDensity: 0.011,
    exposure: 0.42,
  },
  night: {
    // Below the horizon: the scattering model then gives a genuinely dark sky
    // rather than a dimmed blue one, and the moon does the lighting.
    elevation: -6,
    azimuth: 300,
    turbidity: 4,
    rayleigh: 0.6,
    mieCoefficient: 0.004,
    mieDirectionalG: 0.82,
    sunColour: 0x9fb4e8,
    sunIntensity: 0.3,
    envIntensity: 0.3,
    skyFill: 0x2e3a63,
    groundFill: 0x181828,
    fillIntensity: 0.3,
    fogColour: 0x141a2e,
    fogDensity: 0.014,
    exposure: 0.75,
  },
};

export class Atmosphere {
  readonly group = new Group();
  readonly sun: DirectionalLight;
  /** Cheap fill under the IBL, so shadowed sides are not pure black. */
  readonly fill: HemisphereLight;
  /** Direction the sunlight arrives from, normalised. */
  readonly sunDirection = new Vector3();

  private readonly sky: SkyMesh;
  private readonly quality: QualitySettings;
  private environment: Texture | null = null;
  private params: AtmosphereParams;

  constructor(quality: QualitySettings, time: TimeOfDay = 'morning') {
    this.quality = quality;
    this.params = ATMOSPHERES[time];

    this.sky = new SkyMesh();
    // Large enough to sit outside any level's far plane.
    this.sky.scale.setScalar(45000);
    this.group.add(this.sky);

    this.sun = new DirectionalLight(0xffffff, 3);
    this.sun.castShadow = quality.shadowMapSize > 0;
    this.sun.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 260;
    const extent = 85;
    this.sun.shadow.camera.left = -extent;
    this.sun.shadow.camera.right = extent;
    this.sun.shadow.camera.top = extent;
    this.sun.shadow.camera.bottom = -extent;
    // Slope-scaled bias: without it, large flat lit surfaces stipple.
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.05;

    this.fill = new HemisphereLight(0xffffff, 0xffffff, 0.3);
    this.group.add(this.sun, this.sun.target, this.fill);

    this.apply(time);
  }

  /** Sets the time of day. Does not rebake the environment -- call `bake` after. */
  apply(time: TimeOfDay): void {
    const p = ATMOSPHERES[time];
    this.params = p;

    this.sky.turbidity.value = p.turbidity;
    this.sky.rayleigh.value = p.rayleigh;
    this.sky.mieCoefficient.value = p.mieCoefficient;
    this.sky.mieDirectionalG.value = p.mieDirectionalG;

    const phi = (90 - p.elevation) * (Math.PI / 180);
    const theta = p.azimuth * (Math.PI / 180);
    this.sunDirection.setFromSphericalCoords(1, phi, theta);
    this.sky.sunPosition.value.copy(this.sunDirection);

    this.sun.color.setHex(p.sunColour);
    this.sun.intensity = p.sunIntensity;
    this.sun.position.copy(this.sunDirection).multiplyScalar(140);

    this.fill.color.setHex(p.skyFill);
    this.fill.groundColor.setHex(p.groundFill);
    this.fill.intensity = p.fillIntensity;
  }

  /** Distance fog matched to the current sky, applied to a scene. */
  applyFog(scene: Scene): void {
    scene.fog = new FogExp2(this.params.fogColour, this.params.fogDensity);
    scene.background = new Color(this.params.fogColour);
  }

  get exposure(): number {
    return this.params.exposure;
  }

  /**
   * Renders the sky to a cube map, prefilters it, and hangs the result on the
   * scene as its environment.
   *
   * Done once per level rather than per frame: it costs a handful of draws, and
   * the sun does not move during a pastime. Levels that change the sky mid-play
   * (Govardhana's storm) rebake explicitly.
   */
  bake(renderer: WebGPURenderer, scene: Scene): void {
    renderer.toneMappingExposure = this.params.exposure;

    const pmrem = new PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader?.();

    // The sky has to be alone in the scene it is baked from, or the geometry
    // around it bleeds into the lighting.
    const capture = new Scene();
    const sky = new SkyMesh();
    sky.scale.setScalar(45000);
    sky.turbidity.value = this.sky.turbidity.value;
    sky.rayleigh.value = this.sky.rayleigh.value;
    sky.mieCoefficient.value = this.sky.mieCoefficient.value;
    sky.mieDirectionalG.value = this.sky.mieDirectionalG.value;
    sky.sunPosition.value.copy(this.sunDirection);
    capture.add(sky);

    this.environment?.dispose();
    const target = pmrem.fromScene(capture, 0.04, 0.1, 100000);
    this.environment = target.texture;

    scene.environment = this.environment;
    scene.environmentIntensity = this.params.envIntensity;

    sky.geometry.dispose();
    sky.material.dispose();
    pmrem.dispose();
  }

  /** Keeps the shadow frustum tight around the player. */
  follow(target: Vector3): void {
    this.sun.position.copy(this.sunDirection).multiplyScalar(140).add(target);
    this.sun.target.position.copy(target);
    this.sun.target.updateMatrixWorld();
  }

  dispose(): void {
    this.sky.geometry.dispose();
    this.sky.material.dispose();
    this.environment?.dispose();
    this.environment = null;
    void this.quality;
  }
}
