import { Group, type PerspectiveCamera, Vector3 } from 'three';
import { Atmosphere } from '../world/Atmosphere';
import { Terrain, type TerrainOptions } from '../world/Terrain';
import { buildGrass, buildGrove, type Grove } from '../world/Flora';
import { buildKrsna } from '../world/Characters';
import { KrsnaController, type ControllerTuning } from '../gameplay/KrsnaController';
import { CameraRig, type RigOptions } from '../gameplay/CameraRig';
import { FlatGround, type Collider, type Ground } from '../gameplay/Physics';
import type { Input } from '../core/Input';
import type { TimeOfDay } from '../data/levels';
import type { QualitySettings } from '../core/Quality';
import type { Scene } from 'three';
import type { WebGPURenderer } from 'three/webgpu';

/**
 * The bits every level needs: ground, sky, a player, a camera behind them.
 *
 * Nine levels each rebuilding terrain, lighting, a controller and a spring arm
 * would be nine chances to get it subtly different. This composes them once, and
 * levels are left to be about their own mechanic.
 */
export interface StageOptions {
  /** Drives shadow resolution, scene density and mesh detail. */
  quality: QualitySettings;
  time: TimeOfDay;
  /** A heightfield, or flat ground at the given height for interiors and arenas. */
  ground: TerrainOptions | { flat: number };
  start: Vector3;
  /** Scale of the player figure -- the infant pastimes use a small one. */
  playerScale?: number;
  camera?: RigOptions;
  tuning?: Partial<ControllerTuning>;
  /** Skip the player entirely, for levels that drive Krsna themselves. */
  noPlayer?: boolean;
  grass?: { count: number; seed?: number; colour?: number } | false;
  trees?: {
    count: number;
    seed?: number;
    species?: 'kadamba' | 'tala' | 'arjuna';
    minRadius?: number;
    reject?: (x: number, z: number) => boolean;
  } | false;
  skyRadius?: number;
}

export class Stage {
  readonly group = new Group();
  readonly atmosphere: Atmosphere;
  readonly ground: Ground;
  /** Present only when `ground` was a heightfield. */
  readonly terrain: Terrain | null;
  readonly colliders: Collider[] = [];
  /** Camera-only occluders (tree canopies). Never player collision. */
  readonly cameraBlockers: Collider[] = [];
  readonly player: KrsnaController;
  readonly krsna: ReturnType<typeof buildKrsna>;
  readonly rig: CameraRig;
  private readonly groves: Grove[] = [];
  private readonly playerScale: number;
  private readonly hasPlayer: boolean;
  private readonly quality: QualitySettings;
  private readonly time: TimeOfDay;

  constructor(opts: StageOptions) {
    this.playerScale = opts.playerScale ?? 1;
    this.hasPlayer = opts.noPlayer !== true;
    this.quality = opts.quality;
    this.time = opts.time;

    if ('flat' in opts.ground) {
      this.ground = new FlatGround(opts.ground.flat);
      this.terrain = null;
    } else {
      const terrain = new Terrain({
        ...opts.ground,
        segments: Math.round((opts.ground.segments ?? 128) * (opts.quality.terrainSegments / 200)),
      });
      this.group.add(terrain.mesh);
      this.ground = terrain;
      this.terrain = terrain;
    }

    this.atmosphere = new Atmosphere(opts.quality, opts.time);
    this.group.add(this.atmosphere.group);

    if (this.terrain && opts.trees) {
      const grove = buildGrove({
        terrain: this.terrain,
        count: Math.round(opts.trees.count * opts.quality.treeDensity),
        seed: opts.trees.seed ?? 3,
        species: opts.trees.species ?? 'kadamba',
        minRadius: opts.trees.minRadius ?? 0,
        reject: opts.trees.reject,
      });
      this.group.add(grove.group);
      this.colliders.push(...grove.colliders);
      this.cameraBlockers.push(...grove.canopies);
      this.groves.push(grove);
    }

    if (this.terrain && opts.grass) {
      const grass = buildGrass({
        terrain: this.terrain,
        count: Math.round(opts.grass.count * opts.quality.grassDensity),
        seed: opts.grass.seed ?? 11,
        colour: opts.grass.colour,
      });
      this.group.add(grass.group);
      this.groves.push(grass);
    }

    const start = opts.start.clone();
    start.y = this.ground.heightAt(start.x, start.z);

    this.krsna = buildKrsna(this.playerScale);
    this.krsna.root.position.copy(start);
    if (this.hasPlayer) this.group.add(this.krsna.root);

    const tuning = { ...defaultTuning(), ...opts.tuning };
    this.player = new KrsnaController(start.x, start.y, start.z, tuning);
    this.rig = new CameraRig({ distance: 8, height: 1.5 * this.playerScale, ...opts.camera });
  }

  /** Moves and poses the player. Levels that need custom motion skip this. */
  update(step: number, input: Input, time: number): { landed: boolean; blocked: boolean } {
    const result = this.player.update(step, input, this.rig.yaw, this.ground, this.colliders);
    this.terrain?.clamp(this.player.position, 5);
    this.krsna.root.position.copy(this.player.position);
    this.krsna.root.rotation.y = this.player.facing;
    this.krsna.pose(time, this.player.gait);
    return result;
  }

  /**
   * Art-review camera: `?portrait=1` frames the player from the front instead of
   * following from behind.
   *
   * Purely a development aid, and it exists because reviewing character work
   * through the gameplay camera meant driving the orbit into place with
   * synthetic mouse drags -- which was slow, unreliable, and kept ending up
   * looking at the top of the head.
   */
  private readonly portrait = new URLSearchParams(location.search).has('portrait');

  /** Follows with the camera and keeps the sun frustum on the player. */
  render(camera: PerspectiveCamera, dt: number, input: Input, focus?: Vector3): void {
    const target = focus ?? this.player.position;

    if (this.portrait) {
      const head = target.y + 1.25 * this.playerScale;
      camera.position.set(target.x + 1.0, head + 0.15, target.z + 2.3);
      camera.lookAt(target.x, head - 0.25, target.z);
      this.atmosphere.follow(target);
      return;
    }
    // Trunks and canopies both push the camera in; only trunks stop the player.
    this.rig.update(camera, target, dt, input, this.terrain, this.cameraOccluders());
    this.atmosphere.follow(target);
  }

  private occluders: Collider[] = [];

  /** Colliders plus canopies, rebuilt only when either list changes length. */
  private cameraOccluders(): readonly Collider[] {
    const total = this.colliders.length + this.cameraBlockers.length;
    if (this.occluders.length !== total) {
      this.occluders = [...this.colliders, ...this.cameraBlockers];
    }
    return this.occluders;
  }

  /**
   * Bakes the sky into an environment map and hangs it on the scene.
   *
   * Must be called from the level's `load`, after the stage exists: until the
   * scene has an environment, every PBR surface falls back to flat ambient and
   * the whole point of the lighting rebuild is lost.
   */
  light(renderer: WebGPURenderer, scene: Scene): void {
    this.atmosphere.applyFog(scene);
    this.atmosphere.bake(renderer, scene);
  }

  get timeOfDay(): TimeOfDay {
    return this.time;
  }

  get qualitySettings(): QualitySettings {
    return this.quality;
  }

  dispose(): void {
    for (const g of this.groves) g.dispose();
    this.atmosphere.dispose();
  }
}

function defaultTuning(): ControllerTuning {
  return {
    walkSpeed: 4.4,
    runSpeed: 8.6,
    acceleration: 34,
    turnRate: 12,
    jumpSpeed: 9.4,
    airJumps: 1,
    dashSpeed: 16,
    dashDuration: 0.18,
    dashCooldown: 0.55,
  };
}
