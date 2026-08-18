import { Group, type PerspectiveCamera, Vector3 } from 'three';
import { Sky } from '../world/Sky';
import { Terrain, type TerrainOptions } from '../world/Terrain';
import { buildGrass, buildGrove, type Grove } from '../world/Flora';
import { buildKrsna } from '../world/Characters';
import { KrsnaController, type ControllerTuning } from '../gameplay/KrsnaController';
import { CameraRig, type RigOptions } from '../gameplay/CameraRig';
import { FlatGround, type Collider, type Ground } from '../gameplay/Physics';
import type { Input } from '../core/Input';
import type { TimeOfDay } from '../data/levels';

/**
 * The bits every level needs: ground, sky, a player, a camera behind them.
 *
 * Nine levels each rebuilding terrain, lighting, a controller and a spring arm
 * would be nine chances to get it subtly different. This composes them once, and
 * levels are left to be about their own mechanic.
 */
export interface StageOptions {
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
  readonly sky: Sky;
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

  constructor(opts: StageOptions) {
    this.playerScale = opts.playerScale ?? 1;
    this.hasPlayer = opts.noPlayer !== true;

    if ('flat' in opts.ground) {
      this.ground = new FlatGround(opts.ground.flat);
      this.terrain = null;
    } else {
      const terrain = new Terrain(opts.ground);
      this.group.add(terrain.mesh);
      this.ground = terrain;
      this.terrain = terrain;
    }

    this.sky = new Sky(opts.skyRadius ?? 700);
    this.sky.apply(opts.time);
    this.group.add(this.sky.group);

    if (this.terrain && opts.trees) {
      const grove = buildGrove({
        terrain: this.terrain,
        count: opts.trees.count,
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
        count: opts.grass.count,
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

  /** Follows with the camera and keeps the sun frustum on the player. */
  render(camera: PerspectiveCamera, dt: number, input: Input, focus?: Vector3): void {
    const target = focus ?? this.player.position;
    // Trunks and canopies both push the camera in; only trunks stop the player.
    this.rig.update(camera, target, dt, input, this.terrain, this.cameraOccluders());
    this.sky.follow(target);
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

  dispose(): void {
    for (const g of this.groves) g.dispose();
    this.sky.dispose();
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
