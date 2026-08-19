import { Vector3 } from 'three';
import { SceneBase, type GameContext } from '../core/SceneBase';
import { Terrain } from '../world/Terrain';
import { Atmosphere } from '../world/Atmosphere';
import { Yamuna } from '../world/Yamuna';
import { buildGrass, buildGrove, type Grove } from '../world/Flora';
import { buildGovardhana, buildShrine, buildVillage, type Shrine } from '../world/Props';
import { buildCow, buildKrsna, buildVillager, type Figure } from '../world/Characters';
import { KrsnaController } from '../gameplay/KrsnaController';
import { CameraRig } from '../gameplay/CameraRig';
import type { Collider } from '../gameplay/Physics';
import { planarDistance } from '../gameplay/Physics';
import { LEVELS, type LevelDef, type LevelId } from '../data/levels';

/**
 * Vrindavan: the hub.
 *
 * Not a level -- there is nothing to win here. It exists so the pastimes have
 * somewhere to be, and so progress is something you can see standing in a field
 * rather than a row of ticks in a menu. One lamp shrine per pastime, unlit until
 * you have played it.
 *
 * The hub also serves as the menu backdrop, in which case the director hands it
 * a context whose `requestLevel` does nothing.
 */

/** Where the river sits, and how wide its channel is cut. */
const RIVER_X = -74;
const RIVER_HALF_WIDTH = 20;
const RIVER_BED = -3.4;
const WATER_LEVEL = -2.1;

const HILL_AT = new Vector3(0, 0, -132);
/** Where Krsna starts, and the centre of the clearing kept free of trees. */
const SPAWN_AT = new Vector3(6, 0, 18);

interface Wanderer {
  figure: Figure;
  /** Current destination on the ground. */
  target: Vector3;
  speed: number;
  idle: number;
}

class VrindavanHub extends SceneBase {
  private terrain!: Terrain;
  private atmosphere!: Atmosphere;
  private river!: Yamuna;
  private player!: KrsnaController;
  private krsna!: ReturnType<typeof buildKrsna>;
  private rig!: CameraRig;
  private readonly colliders: Collider[] = [];
  /** Camera-only occluders, so the view never ends up inside a canopy. */
  private readonly cameraBlockers: Collider[] = [];
  private occluders: Collider[] = [];
  private readonly groves: Grove[] = [];
  private readonly shrines = new Map<LevelId, Shrine>();
  private readonly herd: Wanderer[] = [];
  private nearest: LevelDef | null = null;
  private promptCooldown = 0;

  override async load(): Promise<void> {

    // The riverbed is carved by the shape callback rather than modelled, so
    // collision and rendering agree about where the bank is.
    this.terrain = new Terrain({
      size: 340,
      segments: 200,
      seed: 7,
      relief: 5.5,
      frequency: 0.013,
      shape: (x, _z, height) => {
        const toRiver = Math.abs(x - RIVER_X);
        if (toRiver < RIVER_HALF_WIDTH) {
          // Smooth cosine channel: a linear one leaves a visible crease.
          const t = toRiver / RIVER_HALF_WIDTH;
          const depth = (Math.cos(t * Math.PI) + 1) * 0.5;
          return height * (1 - depth) + RIVER_BED * depth;
        }
        // Flatten the village so huts and shrines sit level.
        const toCentre = Math.hypot(x, _z);
        if (toCentre < 30) {
          const t = Math.min(1, toCentre / 30);
          return height * (0.25 + t * 0.75);
        }
        return height;
      },
    });
    this.scene.add(this.terrain.mesh);

    this.atmosphere = new Atmosphere(this.ctx.caps.quality, 'morning');
    this.scene.add(this.atmosphere.group);
    this.atmosphere.applyFog(this.scene);
    // Bake the sky into an environment map so PBR surfaces have something
    // real to reflect and to pick up bounce light from.
    this.atmosphere.bake(this.ctx.renderer, this.scene);
    this.onDispose(() => this.atmosphere.dispose());

    this.river = new Yamuna({ width: 46, depth: 340, level: WATER_LEVEL, flowSpeed: 0.8 });
    this.river.mesh.position.x = RIVER_X;
    this.scene.add(this.river.mesh);
    this.onDispose(() => this.river.dispose());

    const govardhana = buildGovardhana(1.6);
    govardhana.group.position.copy(HILL_AT).setY(this.terrain.heightAt(HILL_AT.x, HILL_AT.z) - 4);
    this.scene.add(govardhana.group);

    // Keep trees out of the river, off the shrine plinths and out of the village.
    const shrineSpots = LEVELS.map((l) => new Vector3(l.shrine[0], 0, l.shrine[1]));
    const reject = (x: number, z: number): boolean => {
      if (Math.abs(x - RIVER_X) < RIVER_HALF_WIDTH + 4) return true;
      if (Math.hypot(x, z) < 13) return true;
      // Keep a clearing around the spawn, so the opening shot is not a close-up
      // of the inside of a tree.
      if (Math.hypot(x - SPAWN_AT.x, z - SPAWN_AT.z) < 12) return true;
      return shrineSpots.some((s) => Math.hypot(x - s.x, z - s.z) < 7);
    };

    const grove = buildGrove({
      terrain: this.terrain,
      count: 150,
      seed: 21,
      minRadius: 12,
      reject,
      species: 'kadamba',
    });
    this.scene.add(grove.group);
    this.colliders.push(...grove.colliders);
    this.cameraBlockers.push(...grove.canopies);
    this.groves.push(grove);

    const palms = buildGrove({
      terrain: this.terrain,
      count: 26,
      seed: 44,
      minRadius: 60,
      reject,
      species: 'tala',
      scale: 0.9,
    });
    this.scene.add(palms.group);
    this.colliders.push(...palms.colliders);
    this.cameraBlockers.push(...palms.canopies);
    this.groves.push(palms);

    const grass = buildGrass({ terrain: this.terrain, count: 2600, seed: 9, fadeDistance: 62 });
    this.scene.add(grass.group);
    this.groves.push(grass);

    const village = buildVillage(this.terrain, 9, 5, new Vector3(0, 0, 0));
    this.scene.add(village.group);
    this.colliders.push(...village.colliders);

    for (const level of LEVELS) {
      const [x, z] = level.shrine;
      const at = new Vector3(x, this.terrain.heightAt(x, z), z);
      const shrine = buildShrine(at, this.ctx.save.isCompleted(level.id));
      this.scene.add(shrine.group);
      this.colliders.push(...shrine.colliders);
      this.shrines.set(level.id, shrine);
    }

    // Cows and cowherd boys, wandering. They carry the place more than the
    // geometry does -- an empty Vrindavan reads as a level that failed to load.
    const spots = this.terrain.scatter(30, 77, 16, 70).filter((p) => !reject(p.x, p.z));
    spots.forEach((spot, i) => {
      const isCow = i % 3 !== 0;
      const figure = isCow
        ? buildCow({ scale: 0.9 + (i % 4) * 0.08, seed: i })
        : buildVillager({ scale: 0.92, seed: i, cloth: i % 2 === 0 ? 0x8c3f3f : 0x147a7a });
      figure.root.position.copy(spot);
      this.scene.add(figure.root);
      this.herd.push({
        figure,
        target: this.pickTarget(spot),
        speed: isCow ? 1.1 : 1.9,
        idle: (i % 5) * 0.7,
      });
    });

    this.krsna = buildKrsna(1);
    const start = SPAWN_AT.clone();
    start.y = this.terrain.heightAt(start.x, start.z);
    this.krsna.root.position.copy(start);
    this.scene.add(this.krsna.root);

    this.player = new KrsnaController(start.x, start.y, start.z);
    this.rig = new CameraRig({ distance: 8.5, height: 1.6 });
    this.rig.faceFrom(Math.PI);

    this.onDispose(() => {
      for (const g of this.groves) g.dispose();
    });
  }

  override enter(): void {
    const lit = this.ctx.save.completedCount;
    this.ctx.hud.objective(
      'Vrindavan',
      `Nine lamps stand in the fields. ${lit} of them are lit. Walk to an unlit one and stand at it to enter that pastime.`,
    );
    this.ctx.hud.hints(['WASD walk', 'Shift run', 'Space jump', 'E enter shrine', 'C codex']);
    this.ctx.hud.meter('lamps', { label: `Lamps lit ${lit} / 9`, value: lit / 9, colour: 'var(--marigold)' });
    this.ctx.hud.say('The lamps mark the pastimes. Unlit ones are still to be played.', 6);
  }

  private pickTarget(from: Vector3): Vector3 {
    // Hash the position rather than using Math.random, so a reload wanders the
    // same way and the scene is reproducible.
    const h = Math.sin(from.x * 12.9898 + from.z * 78.233) * 43758.5453;
    const a = (h - Math.floor(h)) * Math.PI * 2;
    const r = 8 + ((h * 7) % 1) * 18;
    const x = from.x + Math.cos(a) * r;
    const z = from.z + Math.sin(a) * r;
    const target = new Vector3(x, 0, z);
    this.terrain.clamp(target, 18);
    // Never send anyone into the river.
    if (Math.abs(target.x - RIVER_X) < RIVER_HALF_WIDTH + 5) target.x = RIVER_X + RIVER_HALF_WIDTH + 8;
    target.y = this.terrain.heightAt(target.x, target.z);
    return target;
  }

  override update(step: number): void {
    const { input } = this.ctx;

    this.player.update(step, input, this.rig.yaw, this.terrain, this.colliders);
    this.terrain.clamp(this.player.position, 6);

    this.krsna.root.position.copy(this.player.position);
    this.krsna.root.rotation.y = this.player.facing;
    this.krsna.pose(this.elapsed, this.player.gait);

    for (const w of this.herd) {
      if (w.idle > 0) {
        w.idle -= step;
        w.figure.pose(this.elapsed, 0);
        continue;
      }
      const pos = w.figure.root.position;
      const dx = w.target.x - pos.x;
      const dz = w.target.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.8) {
        w.target = this.pickTarget(pos);
        w.idle = 1.5 + (Math.abs(Math.sin(pos.x)) * 3);
        continue;
      }
      pos.x += (dx / dist) * w.speed * step;
      pos.z += (dz / dist) * w.speed * step;
      pos.y = this.terrain.heightAt(pos.x, pos.z);
      w.figure.root.rotation.y = Math.atan2(dx, dz);
      w.figure.pose(this.elapsed, Math.min(1, w.speed / 2.2));
    }

    this.findNearestShrine();

    this.promptCooldown = Math.max(0, this.promptCooldown - step);
    if (this.nearest && input.wasPressed('act')) {
      this.ctx.audio.flute(4, 0.7, 0.3);
      this.ctx.requestLevel(this.nearest.id);
    }
  }

  /** Finds the shrine the player is standing at, and prompts for it. */
  private findNearestShrine(): void {
    let best: LevelDef | null = null;
    let bestDistance = 3.6;

    for (const level of LEVELS) {
      const shrine = this.shrines.get(level.id);
      if (!shrine) continue;
      const d = planarDistance(this.player.position, shrine.anchor);
      if (d < bestDistance) {
        bestDistance = d;
        best = level;
      }
    }

    if (best === this.nearest) return;
    this.nearest = best;

    if (best) {
      const played = this.ctx.save.isCompleted(best.id);
      this.ctx.hud.say(
        `${best.title} — chapter ${best.chapter}. ${played ? 'Play it again' : 'Press E to begin'}.`,
        8,
      );
    }
  }

  override render(_alpha: number, dt: number): void {
    if (this.occluders.length !== this.colliders.length + this.cameraBlockers.length) {
      this.occluders = [...this.colliders, ...this.cameraBlockers];
    }
    this.rig.update(
      this.camera,
      this.player.position,
      dt,
      this.ctx.input,
      this.terrain,
      this.occluders,
    );
    this.atmosphere.follow(this.player.position);
  }
}

export function create(ctx: GameContext): SceneBase {
  return new VrindavanHub(ctx);
}
