import { InstancedMesh, Matrix4, Mesh, Quaternion, Vector3 } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { instanceIndex, mix, mx_noise_float, positionLocal, time, vec3 } from 'three/tsl';
import { SceneBase, type GameContext } from '../core/SceneBase';
import { Stage } from './Stage';
import { buildCow, buildVillager, type Figure } from '../world/Characters';
import { cone, mat, torus } from '../core/Factory';
import { PALETTE } from '../world/palette';
import { planarDistance } from '../gameplay/Physics';

/**
 * Chapters 17 and 19 -- the forest fire.
 *
 * The fire is a real cellular automaton on a grid, not a scripted set piece: it
 * spreads into whatever fuel is next to it, the wind gives it a direction, and
 * it will reach the herd on its own schedule if you spend too long. That makes
 * the rescue a genuine race rather than a timer with flames drawn on it.
 *
 * Note on the backend: the automaton runs on the CPU on both WebGPU and WebGL2.
 * At this grid size a tick is a few thousand array reads four times a second,
 * which is far cheaper than the dispatch would be -- a compute-shader version
 * would be a rewrite that bought nothing. The rendering of the fire is instanced
 * and shader-animated on both backends.
 *
 *   1. RESCUE  drive the boys and cows into the ring while the fire closes
 *   2. DRINK   face the fire fronts and swallow them
 */

/** Cells per side. */
const GRID = 40;
/** World units per cell. */
const CELL = 3.4;
const WORLD = GRID * CELL;
/** Seconds between automaton ticks. Slow enough to read, fast enough to bite. */
const TICK = 0.26;
/** Radius of the safe clearing at the centre. */
const SAFE_RADIUS = 11;

const enum Cell {
  /** Bare, or already burnt out. */
  Empty = 0,
  Fuel = 1,
  Burning = 2,
  Burnt = 3,
}

type Phase = 'rescue' | 'drink' | 'won';

interface Ward {
  figure: Figure;
  saved: boolean;
  /** Following the player. */
  called: boolean;
  cow: boolean;
}

class ForestFire extends SceneBase {
  private stage!: Stage;
  private cells = new Uint8Array(GRID * GRID);
  private next = new Uint8Array(GRID * GRID);
  /** Ticks a cell has been burning, so fires burn out instead of lasting forever. */
  private burnAge = new Uint8Array(GRID * GRID);
  private flames!: InstancedMesh;
  private ring!: Mesh;
  private readonly wards: Ward[] = [];

  private phase: Phase = 'rescue';
  private tickTimer = 0;
  private tickCount = 0;
  private saved = 0;
  private health = 3;
  private invulnerable = 0;
  private inhaled = 0;
  private burningCount = 0;
  private outcomeSent = false;
  private endTimer = 0;

  private readonly matrix = new Matrix4();
  private readonly quat = new Quaternion();
  private readonly scaleVec = new Vector3();
  private readonly posVec = new Vector3();
  private scratch = new Vector3();

  override async load(): Promise<void> {

    this.stage = new Stage({
      quality: this.ctx.caps.quality,
      time: 'dusk',
      start: new Vector3(0, 0, 0),
      camera: { distance: 13, height: 2, pitch: 0.6, maxDistance: 20 },
      tuning: { runSpeed: 10.4, walkSpeed: 5.2 },
      grass: { count: 1200, seed: 61, colour: 0x8a7a3a },
      // The thicket is drawn by the fuel grid, so no separate grove here.
      trees: false,
      ground: {
        size: WORLD + 40,
        segments: 130,
        seed: 71,
        relief: 3,
        frequency: 0.015,
        colour: 0x6d5a2f,
        accent: 0x4a3a1f,
        shape: (x, z, height) => (Math.hypot(x, z) < SAFE_RADIUS + 3 ? height * 0.1 : height),
      },
    });
    this.scene.add(this.stage.group);
    // Sky -> cube map -> prefiltered environment. Every PBR surface in the level
    // lights from this; without it they fall back to flat ambient.
    this.stage.light(this.ctx.renderer, this.scene);
    this.onDispose(() => this.stage.dispose());

    this.seedGrid();

    // Fire, instanced: one cone per cell, hidden when that cell is not burning.
    const flameMat = new MeshStandardNodeMaterial();
    flameMat.transparent = true;
    flameMat.depthWrite = false;
    flameMat.roughness = 1;

    // Per-instance phase from instanceIndex, so every flame flickers differently
    // without a single per-frame upload.
    const seed = instanceIndex.toFloat().mul(0.137);
    const flicker = mx_noise_float(vec3(seed, time.mul(6.5), positionLocal.y.mul(2)));
    const heat = positionLocal.y.mul(1.4).add(0.5).clamp(0, 1);
    flameMat.colorNode = mix(vec3(1.0, 0.88, 0.42), vec3(0.95, 0.24, 0.05), heat);
    flameMat.emissiveNode = mix(vec3(1.0, 0.7, 0.2), vec3(0.9, 0.18, 0.02), heat).mul(2.6);
    flameMat.opacityNode = heat.oneMinus().mul(flicker.mul(0.3).add(0.75));
    flameMat.positionNode = positionLocal.mul(vec3(
      flicker.mul(0.18).add(0.9),
      flicker.mul(0.3).add(1),
      flicker.mul(0.18).add(0.9),
    ));

    this.flames = new InstancedMesh(cone(1.5, 5.2, 7), flameMat, GRID * GRID);
    this.flames.frustumCulled = false;
    this.scene.add(this.flames);
    this.onDispose(() => {
      this.flames.dispose();
      flameMat.dispose();
    });

    // The safe ring, which is the only thing on screen that is not on fire.
    this.ring = new Mesh(torus(SAFE_RADIUS, 0.3, 6, 48), mat({
      colour: PALETTE.peacock,
      roughness: 0.5,
      emissive: PALETTE.peacock,
      emissiveIntensity: 0.7,
      transparent: true,
      opacity: 0.65,
    }));
    this.ring.rotation.x = Math.PI / 2;
    this.ring.position.y = this.stage.ground.heightAt(0, 0) + 0.2;
    this.scene.add(this.ring);

    // The boys and the herd, scattered out in the thicket where the fire is.
    const spots = this.stage.terrain?.scatter(20, 33, SAFE_RADIUS + 8, WORLD / 2 - 12) ?? [];
    spots.slice(0, 10).forEach((spot, i) => {
      const cow = i % 2 === 0;
      const figure = cow
        ? buildCow({ scale: 0.92, seed: i })
        : buildVillager({ scale: 0.9, seed: 70 + i, cloth: i % 3 === 0 ? 0xc4762a : 0x2f7d8c });
      figure.root.position.copy(spot);
      this.scene.add(figure.root);
      this.wards.push({ figure, saved: false, called: false, cow });
    });
  }

  /** Lays out fuel, clears the ring, and lights the edges. */
  private seedGrid(): void {
    for (let z = 0; z < GRID; z += 1) {
      for (let x = 0; x < GRID; x += 1) {
        const i = z * GRID + x;
        const wx = (x - GRID / 2 + 0.5) * CELL;
        const wz = (z - GRID / 2 + 0.5) * CELL;
        const d = Math.hypot(wx, wz);

        if (d < SAFE_RADIUS + 2) {
          this.cells[i] = Cell.Empty;
          continue;
        }
        // Patchy fuel: hashed, so the thicket is the same shape every attempt.
        const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
        const density = h - Math.floor(h);
        this.cells[i] = density > 0.22 ? Cell.Fuel : Cell.Empty;
      }
    }

    // It starts on every edge at once, which is the situation in the chapter.
    for (let k = 0; k < GRID; k += 1) {
      for (const i of [k, (GRID - 1) * GRID + k, k * GRID, k * GRID + GRID - 1]) {
        if (this.cells[i] === Cell.Fuel) this.cells[i] = Cell.Burning;
      }
    }
  }

  private index(wx: number, wz: number): number {
    const x = Math.floor(wx / CELL + GRID / 2);
    const z = Math.floor(wz / CELL + GRID / 2);
    if (x < 0 || z < 0 || x >= GRID || z >= GRID) return -1;
    return z * GRID + x;
  }

  override enter(): void {
    this.ctx.hud.objective(
      'Extinguishing the Forest Fire',
      'The thicket is alight on every side. Call the boys and the cows and get them inside the ring — then deal with the fire.',
    );
    this.ctx.hud.hints(['WASD run', 'Shift sprint', 'E call', 'LMB hold to inhale']);
    this.updateMeters();
    this.ctx.hud.say('The dry season and a careless wind. It is coming in from all four sides.', 7);
  }

  private updateMeters(): void {
    this.ctx.hud.meter('saved', {
      label: `Brought in ${this.saved} / ${this.wards.length}`,
      value: this.saved / this.wards.length,
      colour: 'var(--marigold)',
    });
    this.ctx.hud.meter('fire', {
      label: `Fire fronts ${this.burningCount}`,
      value: Math.min(1, this.burningCount / 180),
      colour: 'var(--saffron)',
      urgent: this.burningCount > 120,
    });
    this.ctx.hud.meter('health', {
      label: 'Scorched',
      value: this.health / 3,
      colour: 'var(--peacock)',
      urgent: this.health <= 1,
    });
  }

  override update(step: number): void {
    if (this.outcomeSent) return;
    this.invulnerable = Math.max(0, this.invulnerable - step);

    this.stage.update(step, this.ctx.input, this.elapsed);

    this.tickTimer += step;
    if (this.tickTimer >= TICK) {
      this.tickTimer -= TICK;
      if (this.phase !== 'won') this.tickFire();
      this.syncFlames();
    }

    switch (this.phase) {
      case 'rescue':
        this.updateRescue(step);
        break;
      case 'drink':
        this.updateDrink(step);
        break;
      case 'won':
        this.endTimer += step;
        if (this.endTimer > 4) {
          this.outcomeSent = true;
          this.ctx.finish({ kind: 'victory', seconds: this.elapsed });
        }
        break;
      default:
        break;
    }

    this.checkBurns();
    this.updateMeters();
  }

  /* ----------------------------------------------------------- the automaton */

  private tickFire(): void {
    this.tickCount += 1;
    this.next.set(this.cells);
    let burning = 0;

    // Wind, rotating slowly, biases which neighbours catch.
    const windAngle = this.tickCount * 0.035;
    const windX = Math.cos(windAngle);
    const windZ = Math.sin(windAngle);

    for (let z = 0; z < GRID; z += 1) {
      for (let x = 0; x < GRID; x += 1) {
        const i = z * GRID + x;
        const state = this.cells[i];

        if (state === Cell.Burning) {
          burning += 1;
          const age = (this.burnAge[i] ?? 0) + 1;
          this.burnAge[i] = age;
          // Fuel is finite: a cell burns for a few ticks and then goes out.
          if (age > 6) {
            this.next[i] = Cell.Burnt;
            continue;
          }

          // Spread to the four neighbours, weighted by the wind.
          for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
            const nx = x + dx;
            const nz = z + dz;
            if (nx < 0 || nz < 0 || nx >= GRID || nz >= GRID) continue;
            const n = nz * GRID + nx;
            if (this.cells[n] !== Cell.Fuel) continue;

            // Downwind neighbours catch sooner. Deterministic: derived from the
            // cell and the tick, never Math.random, so a retry is the same fire.
            const alignment = dx * windX + dz * windZ;
            const threshold = 0.52 - alignment * 0.34;
            const h = Math.sin(n * 45.164 + this.tickCount * 7.31) * 43758.5453;
            if (h - Math.floor(h) > threshold) this.next[n] = Cell.Burning;
          }
        }
      }
    }

    const swap = this.cells;
    this.cells = this.next;
    this.next = swap;
    this.burningCount = burning;

    if (burning === 0 && this.phase === 'drink') this.win();
  }

  /** Pushes the current grid into the instanced flame mesh. */
  private syncFlames(): void {
    let used = 0;
    for (let z = 0; z < GRID; z += 1) {
      for (let x = 0; x < GRID; x += 1) {
        if (this.cells[z * GRID + x] !== Cell.Burning) continue;
        const wx = (x - GRID / 2 + 0.5) * CELL;
        const wz = (z - GRID / 2 + 0.5) * CELL;
        this.posVec.set(wx, this.stage.ground.heightAt(wx, wz) + 2, wz);
        this.scaleVec.setScalar(0.8 + ((x * 7 + z * 3) % 5) * 0.1);
        this.flames.setMatrixAt(used, this.matrix.compose(this.posVec, this.quat, this.scaleVec));
        used += 1;
      }
    }
    this.flames.count = used;
    this.flames.instanceMatrix.needsUpdate = true;
  }

  /* -------------------------------------------------------------- the rescue */

  private updateRescue(step: number): void {
    const player = this.stage.player.position;
    const groundY = this.stage.ground.heightAt(0, 0);

    for (const ward of this.wards) {
      if (ward.saved) {
        ward.figure.pose(this.elapsed, 0.2);
        continue;
      }
      const pos = ward.figure.root.position;

      if (!ward.called) {
        // Frozen where they are. Reaching them is the work.
        ward.figure.pose(this.elapsed, 0);
        if (planarDistance(player, pos) < 3.4 && this.ctx.input.wasPressed('act')) {
          ward.called = true;
          this.ctx.audio.flute(ward.cow ? 1 : 4, 0.4, 0.24);
        }
        continue;
      }

      // Called ones head for the ring on their own.
      const dx = -pos.x;
      const dz = -pos.z;
      const d = Math.hypot(dx, dz) || 1;
      const speed = ward.cow ? 5.4 : 6.6;
      pos.x += (dx / d) * speed * step;
      pos.z += (dz / d) * speed * step;
      pos.y = this.stage.ground.heightAt(pos.x, pos.z);
      ward.figure.root.rotation.y = Math.atan2(dx, dz);
      ward.figure.pose(this.elapsed, 1);

      if (d < SAFE_RADIUS - 1.5) {
        ward.saved = true;
        this.saved += 1;
        pos.y = groundY;
        this.ctx.audio.drum(170, 0.3, 0.2);
        this.ctx.hud.toast(`${this.saved} of ${this.wards.length} in`, 1.3);
        if (this.saved >= this.wards.length) this.beginDrink();
        continue;
      }

      // Anyone still out in it can be caught by the fire.
      const cell = this.index(pos.x, pos.z);
      if (cell >= 0 && this.cells[cell] === Cell.Burning) {
        this.outcomeSent = true;
        this.ctx.finish({ kind: 'defeat', reason: 'The fire reached the herd' });
        return;
      }
    }
  }

  /* --------------------------------------------------------- drinking the fire */

  private beginDrink(): void {
    this.phase = 'drink';
    this.ctx.hud.toast('Everyone is in', 2.4);
    this.ctx.hud.objective(
      'Extinguishing the Forest Fire',
      'They are all inside the ring. Now face the fire and hold — take it in until there is none left to take.',
    );
    this.ctx.hud.hints(['LMB hold to inhale', 'Turn to face each front']);
    this.ctx.hud.say(
      'He told them to shut their eyes, and then dealt with the fire the way he dealt with everything else that came at Vraja.',
      8,
    );
  }

  private updateDrink(step: number): void {
    const holding = this.ctx.input.isDown('hold') || this.ctx.input.isDown('act');
    this.inhaled = Math.max(0, Math.min(1, this.inhaled + (holding ? step * 0.9 : -step * 1.6)));

    this.ctx.hud.meter('inhale', {
      label: holding ? 'Drawing it in' : 'Hold to inhale',
      value: this.inhaled,
      colour: 'var(--saffron)',
      urgent: !holding,
    });

    if (!holding || this.inhaled < 0.35) return;

    // Extinguish burning cells inside a cone in front of the player. Facing
    // matters, so the player has to turn through the fire rather than stand still.
    const player = this.stage.player.position;
    const facing = this.stage.player.facing;
    const fx = Math.sin(facing);
    const fz = Math.cos(facing);
    const reach = 20 + this.inhaled * 26;
    let taken = 0;

    for (let z = 0; z < GRID; z += 1) {
      for (let x = 0; x < GRID; x += 1) {
        const i = z * GRID + x;
        if (this.cells[i] !== Cell.Burning) continue;
        const wx = (x - GRID / 2 + 0.5) * CELL;
        const wz = (z - GRID / 2 + 0.5) * CELL;
        const dx = wx - player.x;
        const dz = wz - player.z;
        const d = Math.hypot(dx, dz);
        if (d > reach || d < 0.01) continue;
        // Roughly a 70-degree cone.
        if ((dx / d) * fx + (dz / d) * fz < 0.62) continue;

        this.cells[i] = Cell.Burnt;
        taken += 1;
        // Two at a time per frame keeps it a sweep rather than an instant clear.
        if (taken >= 2) break;
      }
      if (taken >= 2) break;
    }

    if (taken > 0) {
      this.ctx.audio.whoosh(1100, 0.2, 0.1);
      this.syncFlames();
      this.burningCount = Math.max(0, this.burningCount - taken);
      if (this.burningCount === 0) this.win();
    }
  }

  private win(): void {
    if (this.phase === 'won') return;
    this.phase = 'won';
    this.endTimer = 0;
    this.ctx.hud.removeMeter('inhale');
    this.flames.count = 0;
    this.flames.instanceMatrix.needsUpdate = true;
    this.ctx.audio.whoosh(300, 1.6, 0.28);
    this.ctx.hud.say('When they opened their eyes the thicket was black and cold, and not one of them was singed.', 8);
  }

  /* -------------------------------------------------------------- the player */

  private checkBurns(): void {
    if (this.phase === 'won') return;
    const player = this.stage.player.position;
    const cell = this.index(player.x, player.z);
    if (cell < 0 || this.cells[cell] !== Cell.Burning) return;
    if (this.invulnerable > 0) return;

    this.invulnerable = 1.4;
    this.health -= 1;
    this.stage.rig.addShake(0.5);
    this.ctx.audio.drum(66, 0.5, 0.4);

    if (this.health <= 0) {
      this.outcomeSent = true;
      this.ctx.finish({ kind: 'defeat', reason: 'The fire closed over you' });
    } else {
      this.ctx.hud.say('Do not stand in it.', 2);
    }
  }

  override render(_alpha: number, dt: number): void {
    const focus = this.phase === 'won'
      ? this.scratch.set(0, this.stage.ground.heightAt(0, 0) + 1.5, 0)
      : undefined;
    this.stage.render(this.camera, dt, this.ctx.input, focus);
  }
}

export function create(ctx: GameContext): SceneBase {
  return new ForestFire(ctx);
}
