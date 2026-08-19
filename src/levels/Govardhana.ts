import { InstancedMesh, Matrix4, Mesh, PointLight, Quaternion, Vector3 } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { float, instanceIndex, mix, mx_noise_float, positionLocal, time, uniform, vec3 } from 'three/tsl';
import { SceneBase, type GameContext } from '../core/SceneBase';
import { Stage } from './Stage';
import { buildCow, buildVillager, type Figure } from '../world/Characters';
import { buildGovardhana } from '../world/Props';
import { cylinder, mat } from '../core/Factory';
import { PALETTE } from '../world/palette';
import { damp, planarDistance } from '../gameplay/Physics';

/**
 * Chapters 24 to 27 -- Worshiping Govardhana Hill, and the storm that followed.
 *
 * The hill goes up as an umbrella and stays up for a week. That is an endurance
 * beat, and endurance is only interesting if there is something to do while you
 * endure, so the lift asks for three things at once:
 *
 *   LMB    bear the weight. Let go and the hill comes down on everyone.
 *   Mouse  tilt it, so the rain sheds away from where the village is standing.
 *          They shuffle around underneath, so this is not set once.
 *   Shift  brace, to turn a lightning strike. Bracing costs strength.
 *
 * Phase one is the storm breaking and the village being gathered in. Phase two
 * is the seven days.
 */

const HILL_AT = new Vector3(0, 0, -6);
const HILL_SCALE = 1.15;
/** Radius of the sheltered area under the raised hill. */
const SHELTER_RADIUS = 20;
/** Seconds per in-game day of the storm. */
const DAY_LENGTH = 10;
const DAYS = 7;
const VILLAGERS = 12;

type Phase = 'gather' | 'lift' | 'won';

interface Ward {
  figure: Figure;
  gathered: boolean;
  called: boolean;
  /** Cows move slower than the boys do. */
  cow: boolean;
  /** Offset from the crowd's centre angle once sheltered. */
  seat: number;
  seatRadius: number;
}

class Govardhana extends SceneBase {
  private stage!: Stage;
  private hill!: ReturnType<typeof buildGovardhana>;
  private rain!: InstancedMesh;
  private readonly wards: Ward[] = [];
  private readonly rainAmount = uniform(float(0));

  private phase: Phase = 'gather';
  private gathered = 0;
  private gatherClock = 45;

  private lifted = 0;
  private strength = 1;
  private soak = 0;
  private stormTime = 0;
  private day = 0;
  /** Where the rain currently runs off, in radians. */
  private shed = Math.PI;
  private tilt = new Vector3();
  /** Where the crowd is bunched, in radians. Moves through the storm. */
  private crowdAngle = 0;
  private crowdShiftTimer = 8;

  private boltTimer = 6;
  private boltAngle = 0;
  private boltWarning = 0;
  private boltStriking = false;
  private bolt!: Mesh;
  private boltLight!: PointLight;

  private outcomeSent = false;
  private endTimer = 0;
  private readonly matrix = new Matrix4();
  private readonly quat = new Quaternion();
  private readonly scaleVec = new Vector3(1, 1, 1);
  private readonly posVec = new Vector3();
  private scratch = new Vector3();

  override async load(): Promise<void> {

    this.stage = new Stage({
      quality: this.ctx.caps.quality,
      time: 'dawn',
      start: new Vector3(0, 0, 26),
      camera: { distance: 14, height: 2.4, pitch: 0.5, maxDistance: 24 },
      tuning: { runSpeed: 10 },
      grass: { count: 900, seed: 81, colour: 0x4f6a34 },
      trees: { count: 34, seed: 84, minRadius: 60 },
      ground: {
        size: 220,
        segments: 140,
        seed: 91,
        relief: 4,
        frequency: 0.014,
        colour: 0x5d6b34,
        accent: PALETTE.earth,
        shape: (x, z, height) => {
          // Flat under the hill, so the shelter reads as a floor.
          const d = Math.hypot(x - HILL_AT.x, z - HILL_AT.z);
          return d < SHELTER_RADIUS + 6 ? height * 0.08 : height;
        },
      },
    });
    this.scene.add(this.stage.group);
    // Sky -> cube map -> prefiltered environment. Every PBR surface in the level
    // lights from this; without it they fall back to flat ambient.
    this.stage.light(this.ctx.renderer, this.scene);
    this.onDispose(() => this.stage.dispose());

    this.hill = buildGovardhana(HILL_SCALE);
    this.hill.group.position.copy(HILL_AT).setY(this.stage.ground.heightAt(HILL_AT.x, HILL_AT.z) - 8);
    this.scene.add(this.hill.group);

    // Rain, instanced: streaks falling on a loop, with the noise offset per
    // instance so no two fall together. Density rides a uniform, so the storm
    // can arrive rather than just switch on.
    const rainMat = new MeshStandardNodeMaterial();
    rainMat.transparent = true;
    rainMat.depthWrite = false;
    rainMat.roughness = 0.2;

    const seed = instanceIndex.toFloat().mul(0.0173);
    const streak = mx_noise_float(vec3(seed, seed.mul(3.1), 0));
    // Fall by wrapping local Y against time -- one expression, no CPU per drop.
    const fall = time.mul(26).add(streak.mul(40)).mod(60);
    rainMat.positionNode = positionLocal.add(vec3(0, fall.negate(), 0));
    rainMat.colorNode = mix(vec3(0.62, 0.72, 0.82), vec3(0.85, 0.9, 0.95), streak.mul(0.5).add(0.5));
    rainMat.opacityNode = this.rainAmount.mul(0.5);

    const drops = 2400;
    this.rain = new InstancedMesh(cylinder(0.035, 0.035, 1.6, 3), rainMat, drops);
    this.rain.frustumCulled = false;
    for (let i = 0; i < drops; i += 1) {
      // Golden-angle disc, so the rain covers the area evenly.
      const a = i * 2.399963;
      const r = 90 * Math.sqrt((i + 0.5) / drops);
      this.posVec.set(Math.cos(a) * r, 46 + (i % 60), Math.sin(a) * r);
      this.rain.setMatrixAt(i, this.matrix.compose(this.posVec, this.quat, this.scaleVec));
    }
    this.rain.instanceMatrix.needsUpdate = true;
    this.scene.add(this.rain);
    this.onDispose(() => {
      this.rain.dispose();
      rainMat.dispose();
    });

    // The lightning bolt, reused: one tapered column plus a flash light.
    this.bolt = new Mesh(cylinder(0.1, 1.4, 90, 5), mat({
      colour: 0xffffff,
      roughness: 0.1,
      emissive: 0xdfe8ff,
      emissiveIntensity: 3,
      transparent: true,
      opacity: 0.9,
    }));
    this.bolt.visible = false;
    this.scene.add(this.bolt);
    this.boltLight = new PointLight(0xdfe8ff, 0, 140, 2);
    this.scene.add(this.boltLight);

    // The village, out in the fields when the storm breaks.
    const spots = this.stage.terrain?.scatter(VILLAGERS * 2, 27, SHELTER_RADIUS + 10, 80) ?? [];
    spots.slice(0, VILLAGERS).forEach((spot, i) => {
      const cow = i % 3 === 2;
      const figure = cow
        ? buildCow({ scale: 0.94, seed: i })
        : buildVillager({
          scale: i % 5 === 0 ? 1.35 : 0.95,
          seed: 90 + i,
          cloth: [0xb03a4a, 0x2f7d8c, 0xd08a2a, 0x5b3a6e][i % 4] ?? 0xb03a4a,
        });
      figure.root.position.copy(spot);
      this.scene.add(figure.root);
      this.wards.push({
        figure,
        gathered: false,
        called: false,
        cow,
        seat: (i / VILLAGERS) * Math.PI * 2,
        seatRadius: 6 + (i % 3) * 4.5,
      });
    });
  }

  override enter(): void {
    this.ctx.hud.objective(
      'Lifting Govardhana Hill',
      'Indra has taken the slight personally and the sky is coming down. Get everyone under the hill first.',
    );
    this.ctx.hud.hints(['WASD run', 'Shift sprint', 'E call them in']);
    this.updateMeters();
    this.ctx.hud.say(
      'The offering went to the hill and the cows instead of to Indra, and Indra has sent a week of weather about it.',
      8,
    );
  }

  private updateMeters(): void {
    if (this.phase === 'gather') {
      this.ctx.hud.meter('gathered', {
        label: `Under shelter ${this.gathered} / ${this.wards.length}`,
        value: this.gathered / this.wards.length,
        colour: 'var(--marigold)',
      });
      this.ctx.hud.meter('storm', {
        label: 'Before the worst of it',
        value: Math.max(0, this.gatherClock / 45),
        colour: 'var(--lotus)',
        urgent: this.gatherClock < 12,
      });
      return;
    }

    this.ctx.hud.meter('strength', {
      label: 'Strength',
      value: this.strength,
      colour: 'var(--marigold)',
      urgent: this.strength < 0.25,
    });
    this.ctx.hud.meter('soak', {
      label: this.isSoaking() ? 'The rain is running onto them' : 'They are dry',
      value: 1 - this.soak,
      colour: 'var(--peacock)',
      urgent: this.isSoaking(),
    });
    this.ctx.hud.meter('days', {
      label: `Day ${Math.min(DAYS, this.day + 1)} of ${DAYS}`,
      value: this.stormTime / (DAY_LENGTH * DAYS),
      colour: 'var(--lotus)',
    });
  }

  /** True when the shed direction points at the crowd. */
  private isSoaking(): boolean {
    let delta = this.shed - this.crowdAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    return Math.abs(delta) < 0.95;
  }

  override update(step: number): void {
    if (this.outcomeSent) return;

    if (this.phase !== 'lift') this.stage.update(step, this.ctx.input, this.elapsed);

    switch (this.phase) {
      case 'gather':
        this.updateGather(step);
        break;
      case 'lift':
        this.updateLift(step);
        break;
      case 'won':
        this.endTimer += step;
        this.rainAmount.value = damp(this.rainAmount.value, 0, 1.2, step);
        if (this.endTimer > 4.5) {
          this.outcomeSent = true;
          this.ctx.finish({ kind: 'victory', seconds: this.elapsed });
        }
        break;
      default:
        break;
    }

    this.updateBolt(step);
    this.updateMeters();
  }

  /* ------------------------------------------------------------ phase one */

  private updateGather(step: number): void {
    this.gatherClock -= step;
    this.ctx.hud.timer(this.gatherClock);
    // The storm builds through the whole gather, so the pressure is visible.
    this.rainAmount.value = damp(this.rainAmount.value, 1 - this.gatherClock / 60, 1.5, step);

    if (this.gatherClock <= 0) {
      if (this.gathered < this.wards.length) {
        this.outcomeSent = true;
        this.ctx.finish({ kind: 'defeat', reason: 'The storm broke with the village still in the open' });
        return;
      }
      this.beginLift();
      return;
    }

    const player = this.stage.player.position;

    for (const ward of this.wards) {
      if (ward.gathered) {
        ward.figure.pose(this.elapsed, 0.15);
        continue;
      }
      const pos = ward.figure.root.position;

      if (!ward.called) {
        ward.figure.pose(this.elapsed, 0);
        if (planarDistance(player, pos) < 3.6 && this.ctx.input.wasPressed('act')) {
          ward.called = true;
          this.ctx.audio.flute(ward.cow ? 1 : 3, 0.4, 0.22);
        }
        continue;
      }

      const dx = HILL_AT.x - pos.x;
      const dz = HILL_AT.z - pos.z;
      const d = Math.hypot(dx, dz) || 1;
      const speed = ward.cow ? 5 : 6.4;
      pos.x += (dx / d) * speed * step;
      pos.z += (dz / d) * speed * step;
      pos.y = this.stage.ground.heightAt(pos.x, pos.z);
      ward.figure.root.rotation.y = Math.atan2(dx, dz);
      ward.figure.pose(this.elapsed, 1);

      if (d < SHELTER_RADIUS - 2) {
        ward.gathered = true;
        this.gathered += 1;
        this.ctx.audio.drum(160, 0.3, 0.2);
        this.ctx.hud.toast(`${this.gathered} of ${this.wards.length} in`, 1.3);
        if (this.gathered >= this.wards.length) this.beginLift();
      }
    }
  }

  /* ------------------------------------------------------------ phase two */

  private beginLift(): void {
    this.phase = 'lift';
    this.stormTime = 0;
    this.day = 0;
    this.strength = 1;
    this.soak = 0;
    this.ctx.hud.timer(null);
    this.ctx.hud.removeMeter('gathered');
    this.ctx.hud.removeMeter('storm');
    this.ctx.hud.toast('Lift it', 2.6);
    this.ctx.hud.objective(
      'Lifting Govardhana Hill',
      'Hold to bear the weight. Tilt so the rain runs off away from them — they move about underneath. Brace when the lightning comes.',
    );
    this.ctx.hud.hints(['LMB hold to bear', 'Mouse tilt', 'Shift brace']);
    this.ctx.hud.say('He put a hand under the edge of it and took the whole hill up like an umbrella.', 8);
    this.rainAmount.value = 1;

    // He stands still under the hill for the rest of the level.
    this.stage.player.teleport(HILL_AT.x, this.stage.ground.heightAt(HILL_AT.x, HILL_AT.z), HILL_AT.z + 2);
    this.stage.player.freeze();
    this.ctx.audio.drum(38, 0.7, 1.2);
    this.stage.rig.addShake(1);
  }

  private updateLift(step: number): void {
    const { input } = this.ctx;
    const holding = input.isDown('hold') || input.isDown('act');
    const bracing = input.isDown('sprint');

    // Tilt from mouse movement. Accumulated, not absolute, so it holds position
    // when the mouse is still.
    this.tilt.x = Math.max(-1, Math.min(1, this.tilt.x + input.look.x * 0.004));
    this.tilt.z = Math.max(-1, Math.min(1, this.tilt.z + input.look.y * 0.004));
    // Wind keeps nudging it, so the tilt has to be maintained.
    const gust = Math.sin(this.stormTime * 0.7) * Math.sin(this.stormTime * 0.23);
    this.tilt.x = Math.max(-1, Math.min(1, this.tilt.x + gust * step * 0.42));
    if (this.tilt.lengthSq() > 0.0004) this.shed = Math.atan2(this.tilt.x, this.tilt.z);

    // Bearing the weight costs strength; bracing costs more.
    if (holding) {
      const drain = (1 / (DAY_LENGTH * DAYS)) * (bracing ? 2.1 : 1) * 0.92;
      this.strength = Math.max(0, this.strength - drain * step);
      this.stormTime += step;
      this.lifted = damp(this.lifted, 1, 2.4, step);
    } else {
      // Letting go is not instant death, but the hill sags onto them.
      this.lifted = damp(this.lifted, 0.45, 2, step);
      this.soak = Math.min(1, this.soak + step * 0.34);
      this.stage.rig.addShake(0.1);
    }

    if (this.isSoaking() && holding) this.soak = Math.min(1, this.soak + step * 0.16);
    else if (holding) this.soak = Math.max(0, this.soak - step * 0.12);

    // Hill pose: raised, and leaning the way the player is tilting.
    const base = this.stage.ground.heightAt(HILL_AT.x, HILL_AT.z);
    this.hill.group.position.y = base - 8 + this.lifted * 26;
    this.hill.group.rotation.z = -this.tilt.x * 0.2;
    this.hill.group.rotation.x = this.tilt.z * 0.2;

    // The crowd shuffles, which is what makes the tilt an ongoing job.
    this.crowdShiftTimer -= step;
    if (this.crowdShiftTimer <= 0) {
      this.crowdShiftTimer = 9 + (this.day % 3) * 2;
      this.crowdAngle = (this.crowdAngle + 1.9) % (Math.PI * 2);
      this.ctx.hud.say('They have moved. Tilt it the other way.', 3);
    }

    for (const ward of this.wards) {
      const a = this.crowdAngle + ward.seat * 0.34;
      const r = ward.seatRadius;
      const pos = ward.figure.root.position;
      this.scratch.set(HILL_AT.x + Math.cos(a) * r, 0, HILL_AT.z + Math.sin(a) * r);
      this.scratch.y = this.stage.ground.heightAt(this.scratch.x, this.scratch.z);
      pos.lerp(this.scratch, Math.min(1, step * 1.6));
      ward.figure.root.rotation.y = Math.atan2(HILL_AT.x - pos.x, HILL_AT.z - pos.z);
      ward.figure.pose(this.elapsed, 0.2);
    }

    // Days tick over, which is the progress the chapter measures in.
    const currentDay = Math.floor(this.stormTime / DAY_LENGTH);
    if (currentDay > this.day) {
      this.day = currentDay;
      this.ctx.audio.flute((this.day % 8) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7, 0.6, 0.24);
      this.ctx.hud.toast(`Day ${Math.min(DAYS, this.day + 1)}`, 1.6);
    }

    this.stage.krsna.root.position.copy(this.stage.player.position);
    // Arms up, holding the hill.
    this.stage.krsna.pose(this.elapsed * 0.4, 0);
    this.stage.krsna.root.rotation.y = this.shed;

    if (this.stormTime >= DAY_LENGTH * DAYS) this.win();
    else if (this.strength <= 0) {
      this.outcomeSent = true;
      this.ctx.finish({ kind: 'defeat', reason: 'Your strength gave out before the storm did' });
    } else if (this.soak >= 1) {
      this.outcomeSent = true;
      this.ctx.finish({ kind: 'defeat', reason: 'The village was washed out from under the hill' });
    }
  }

  /* ------------------------------------------------------------- lightning */

  private updateBolt(step: number): void {
    if (this.phase !== 'lift') {
      this.bolt.visible = false;
      this.boltLight.intensity = damp(this.boltLight.intensity, 0, 6, step);
      return;
    }

    this.boltTimer -= step;

    if (this.boltWarning > 0) {
      this.boltWarning -= step;
      // Telegraph: the strike point glows before anything lands.
      this.boltLight.position.set(
        HILL_AT.x + Math.sin(this.boltAngle) * 26,
        60,
        HILL_AT.z + Math.cos(this.boltAngle) * 26,
      );
      this.boltLight.intensity = 30 * (1 - this.boltWarning / 1.3);

      if (this.boltWarning <= 0) this.strike();
      return;
    }

    if (this.boltStriking) {
      this.bolt.visible = false;
      this.boltStriking = false;
      this.boltLight.intensity = 0;
    }

    if (this.boltTimer <= 0) {
      this.boltTimer = 7 - Math.min(3, this.day * 0.4);
      this.boltWarning = 1.3;
      this.boltAngle = (this.boltAngle + 2.3) % (Math.PI * 2);
      this.ctx.hud.say('Lightning — brace.', 1.6);
      this.ctx.audio.whoosh(140, 1, 0.2);
    }
  }

  private strike(): void {
    this.boltStriking = true;
    this.bolt.position.set(
      HILL_AT.x + Math.sin(this.boltAngle) * 26,
      45,
      HILL_AT.z + Math.cos(this.boltAngle) * 26,
    );
    this.bolt.visible = true;
    this.boltLight.intensity = 160;
    this.ctx.audio.drum(52, 0.7, 0.7);
    this.stage.rig.addShake(0.9);

    const bracing = this.ctx.input.isDown('sprint');
    if (bracing) {
      this.ctx.hud.toast('Turned', 1.2);
      return;
    }
    // Unbraced strikes take a real bite out of a bar that is already draining.
    this.strength = Math.max(0, this.strength - 0.14);
    this.soak = Math.min(1, this.soak + 0.1);
    this.ctx.hud.say('That one got through.', 2.2);
  }

  private win(): void {
    if (this.phase === 'won') return;
    this.phase = 'won';
    this.endTimer = 0;
    this.ctx.hud.removeMeter('strength');
    this.ctx.hud.removeMeter('soak');
    this.ctx.hud.removeMeter('days');
    this.ctx.hud.say(
      'On the seventh day the rain stopped because it had run out, not because it had won. Indra came down afterwards '
      + 'to say so himself.',
      9,
    );
    this.ctx.audio.whoosh(600, 2, 0.26);
  }

  override render(_alpha: number, dt: number): void {
    // During the lift the camera sits back and low so the hill fills the frame.
    const focus = this.phase === 'gather'
      ? undefined
      : this.scratch.copy(HILL_AT).setY(this.stage.ground.heightAt(HILL_AT.x, HILL_AT.z) + 6);
    this.stage.render(this.camera, dt, this.ctx.input, focus);

    // Rain follows the camera so the volume is always populated around the view.
    this.rain.position.set(this.camera.position.x, 0, this.camera.position.z);
  }
}

export function create(ctx: GameContext): SceneBase {
  return new Govardhana(ctx);
}
