import { BackSide, Group, Mesh, PointLight, Vector3 } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { float, mix, mx_noise_float, positionLocal, positionWorld, time, uniform, vec3 } from 'three/tsl';
import { SceneBase, type GameContext } from '../core/SceneBase';
import { Stage } from './Stage';
import { buildVillager, type Figure } from '../world/Characters';
import { cylinder, mat, sphere, torus } from '../core/Factory';
import { PALETTE } from '../world/palette';
import { damp, planarDistance } from '../gameplay/Physics';

/**
 * Chapter 12 -- The Killing of the Aghasura Demon.
 *
 * The cave the boys walked into is a mouth. The level is therefore a rescue with
 * a clock on it, not a fight: you go in, you get them out, and only then does it
 * matter that the way out has closed behind you.
 *
 *   1. RESCUE  find the boys down the throat and send them back out
 *   2. SWELL   the mouth shuts; grow until the throat cannot hold you
 */

const BOY_COUNT = 6;
/** The throat runs along -Z; the mouth is at Z = MOUTH_Z. */
const MOUTH_Z = 26;
const THROAT_END_Z = -96;
const THROAT_RADIUS = 11;
/** Seconds before he closes his mouth whether or not everyone is out. */
const CLOSING_TIME = 95;

type Phase = 'rescue' | 'swell' | 'burst';

interface Boy {
  figure: Figure;
  /** Called; walking out under its own steam. */
  freed: boolean;
  /** Out of the mouth entirely. */
  escaped: boolean;
  at: Vector3;
}

class Aghasura extends SceneBase {
  private stage!: Stage;
  private readonly boys: Boy[] = [];
  private throat!: Group;
  private jaw!: Group;
  private readonly swellAmount = uniform(float(0));
  private readonly irritation = uniform(float(0));

  private phase: Phase = 'rescue';
  /** Countdown until the mouth shuts. Distinct from SceneBase's own clock. */
  private closing = CLOSING_TIME;
  private freed = 0;
  private escaped = 0;
  private swell = 0;
  private health = 3;
  private invulnerable = 0;
  private burstTimer = 0;
  private outcomeSent = false;
  private readonly dripAt = new Vector3();
  private dripTimer = 3;
  private drips: Array<{ mesh: Mesh; at: Vector3; fall: number; live: boolean }> = [];
  private scratch = new Vector3();

  override async load(): Promise<void> {

    this.stage = new Stage({
      quality: this.ctx.caps.quality,
      time: 'night',
      // Flat floor: this is an interior, and a heightfield would fight the tube.
      ground: { flat: 0 },
      start: new Vector3(0, 0, MOUTH_Z - 4),
      camera: { distance: 9, height: 1.6, pitch: 0.28, maxDistance: 11 },
      tuning: { runSpeed: 9.4, jumpSpeed: 9.6 },
      grass: false,
      trees: false,
      skyRadius: 400,
    });
    this.scene.add(this.stage.group);
    // Sky -> cube map -> prefiltered environment. Every PBR surface in the level
    // lights from this; without it they fall back to flat ambient.
    this.stage.light(this.ctx.renderer, this.scene);
    this.onDispose(() => this.stage.dispose());

    // Flesh: wet, veined, and breathing. The swell uniform pushes the walls
    // inward as Krsna expands, so phase two is legible without any dialogue.
    const flesh = new MeshStandardNodeMaterial();
    flesh.roughness = 0.34;
    // We are inside the tube, so only the inward-facing surfaces matter.
    flesh.side = BackSide;

    const grain = mx_noise_float(vec3(
      positionWorld.x.mul(0.12),
      positionWorld.y.mul(0.12),
      positionWorld.z.mul(0.06).add(time.mul(0.1)),
    ));
    const wet = mix(vec3(0.32, 0.09, 0.12), vec3(0.55, 0.20, 0.19), grain.mul(0.5).add(0.5));
    const angry = mix(vec3(0.52, 0.10, 0.10), vec3(0.75, 0.26, 0.14), grain.mul(0.5).add(0.5));
    flesh.colorNode = mix(wet, angry, this.irritation);
    flesh.emissiveNode = vec3(0.28, 0.04, 0.05).mul(this.irritation).mul(0.6);

    // Peristalsis, plus the squeeze as the swell rises.
    const pulse = mx_noise_float(vec3(0, positionLocal.z.mul(0.08), time.mul(0.8)));
    const squeeze = float(1).sub(this.swellAmount.mul(0.42)).add(pulse.mul(0.045));
    flesh.positionNode = positionLocal.mul(vec3(squeeze, squeeze, 1));

    this.throat = new Group();
    const tube = new Mesh(
      cylinder(THROAT_RADIUS, THROAT_RADIUS * 0.72, MOUTH_Z - THROAT_END_Z, 26),
      flesh,
    );
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, THROAT_RADIUS * 0.5, (MOUTH_Z + THROAT_END_Z) / 2);
    this.throat.add(tube);
    this.scene.add(this.throat);
    this.onDispose(() => flesh.dispose());

    // Ribs: arches the player can read distance against, and platform on.
    for (let i = 0; i < 14; i += 1) {
      const z = MOUTH_Z - 8 - i * ((MOUTH_Z - THROAT_END_Z - 12) / 14);
      const rib = new Mesh(torus(THROAT_RADIUS * 0.82, 0.7, 6, 18), mat({
        colour: 0x8a4a44,
        roughness: 0.5,
        flat: true,
      }));
      rib.position.set(0, THROAT_RADIUS * 0.4, z);
      this.throat.add(rib);

      if (i % 3 === 1) {
        const ledge = new Mesh(sphere(2.6, 10), mat({ colour: 0x6d3a36, roughness: 0.6, flat: true }));
        ledge.scale.set(1.4, 0.4, 1);
        ledge.position.set((i % 2 === 0 ? 1 : -1) * 5.2, 1.4, z);
        this.throat.add(ledge);
        this.stage.colliders.push({
          kind: 'cylinder',
          centre: ledge.position.clone(),
          radius: 3,
          height: 2,
        });
      }
    }

    // The mouth: two jaw halves that close at the end of the clock.
    this.jaw = new Group();
    for (const sign of [1, -1]) {
      const half = new Mesh(sphere(THROAT_RADIUS * 1.25, 14), mat({
        colour: 0x3a2530,
        roughness: 0.6,
        flat: true,
      }));
      half.scale.set(1, 0.35, 1.1);
      half.position.set(0, sign * THROAT_RADIUS * 0.95 + THROAT_RADIUS * 0.5, MOUTH_Z);
      this.jaw.add(half);

      for (let t = 0; t < 9; t += 1) {
        const tooth = new Mesh(cylinder(0.05, 0.5, 2.4, 6), mat({ colour: PALETTE.parchment, roughness: 0.4 }));
        const a = -1.1 + t * 0.275;
        tooth.position.set(
          Math.sin(a) * THROAT_RADIUS * 0.95,
          sign * THROAT_RADIUS * 0.62 + THROAT_RADIUS * 0.5,
          MOUTH_Z + Math.cos(a) * 1.6,
        );
        tooth.rotation.x = sign > 0 ? Math.PI : 0;
        this.jaw.add(tooth);
      }
    }
    this.scene.add(this.jaw);

    // Daylight at the mouth, which is the only navigational aid in here.
    const daylight = new PointLight(0xffe0a8, 40, 60, 2);
    daylight.position.set(0, THROAT_RADIUS * 0.6, MOUTH_Z + 2);
    this.scene.add(daylight);

    // The boys, scattered down the throat. Deeper ones are worth more clock.
    for (let i = 0; i < BOY_COUNT; i += 1) {
      const z = MOUTH_Z - 20 - i * ((MOUTH_Z - THROAT_END_Z - 26) / BOY_COUNT);
      const x = Math.sin(i * 2.1) * 5.4;
      const figure = buildVillager({
        scale: 0.86,
        seed: 60 + i,
        cloth: i % 2 === 0 ? 0xc4762a : 0x2f7d8c,
      });
      const at = new Vector3(x, 0, z);
      figure.root.position.copy(at);
      this.scene.add(figure.root);
      this.boys.push({ figure, freed: false, escaped: false, at });
    }
  }

  override enter(): void {
    this.ctx.hud.objective(
      'The Killing of Aghasura',
      'Six of them walked in here. Reach each one and send him back towards the light before the mouth closes.',
    );
    this.ctx.hud.hints(['WASD run', 'Space jump', 'E call a boy', 'Shift sprint']);
    this.updateMeters();
    this.ctx.hud.say('This is not a cave. Keep going anyway — they are further in.', 7);
  }

  private updateMeters(): void {
    this.ctx.hud.meter('boys', {
      label: `Sent out ${this.escaped} / ${BOY_COUNT}`,
      value: this.escaped / BOY_COUNT,
      colour: 'var(--marigold)',
    });
    if (this.phase === 'rescue') {
      this.ctx.hud.meter('clock', {
        label: 'Before the mouth closes',
        value: this.closing / CLOSING_TIME,
        colour: 'var(--lotus)',
        urgent: this.closing < 22,
      });
    }
    this.ctx.hud.meter('health', {
      label: 'Breath',
      value: this.health / 3,
      colour: 'var(--peacock)',
      urgent: this.health <= 1,
    });
  }

  override update(step: number): void {
    if (this.outcomeSent) return;
    const { input } = this.ctx;
    this.invulnerable = Math.max(0, this.invulnerable - step);

    this.stage.update(step, input, this.elapsed);
    // Keep the player inside the tube.
    const p = this.stage.player.position;
    const radial = Math.hypot(p.x, p.y - THROAT_RADIUS * 0.2);
    const limit = THROAT_RADIUS * 0.78 * (1 - this.swell * 0.3);
    if (radial > limit && radial > 0) {
      const k = limit / radial;
      p.x *= k;
    }
    p.z = Math.max(THROAT_END_Z + 4, Math.min(MOUTH_Z + 8, p.z));

    switch (this.phase) {
      case 'rescue':
        this.updateRescue(step);
        break;
      case 'swell':
        this.updateSwell(step);
        break;
      case 'burst':
        this.updateBurst(step);
        break;
      default:
        break;
    }

    this.updateDrips(step);
    this.updateMeters();
  }

  /* ------------------------------------------------------------ phase one */

  private updateRescue(step: number): void {
    this.closing -= step;
    this.ctx.hud.timer(this.closing);

    if (this.closing <= 0) {
      // He closes regardless. Anyone still inside is why you lose.
      if (this.escaped < BOY_COUNT) {
        this.outcomeSent = true;
        this.ctx.finish({ kind: 'defeat', reason: 'The mouth closed with the boys still inside' });
        return;
      }
      this.beginSwell();
      return;
    }

    const player = this.stage.player.position;

    for (const boy of this.boys) {
      if (boy.escaped) continue;

      if (!boy.freed) {
        boy.figure.pose(this.elapsed, 0);
        // Huddled, facing the wrong way, which is why they need calling.
        boy.figure.root.rotation.y = Math.PI + Math.sin(this.elapsed + boy.at.z) * 0.3;

        if (planarDistance(player, boy.at) < 3 && this.ctx.input.wasPressed('act')) {
          boy.freed = true;
          this.freed += 1;
          this.ctx.audio.flute((this.freed % 8) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7, 0.45, 0.26);
          this.ctx.hud.say('He has heard you. Send the next one.', 2.6);
        }
        continue;
      }

      // Freed boys run for the light on their own.
      const pos = boy.figure.root.position;
      pos.z += 7.5 * step;
      pos.x = damp(pos.x, 0, 2, step);
      boy.figure.root.rotation.y = 0;
      boy.figure.pose(this.elapsed, 1);
      boy.at.copy(pos);

      if (pos.z > MOUTH_Z + 6) {
        boy.escaped = true;
        boy.figure.root.visible = false;
        this.escaped += 1;
        this.ctx.audio.drum(180, 0.3, 0.2);
        this.ctx.hud.toast(`${this.escaped} of ${BOY_COUNT} out`, 1.4);
        // Each rescue makes him angrier, which is the drip rate going up.
        this.irritation.value = this.escaped / BOY_COUNT;

        if (this.escaped >= BOY_COUNT) this.beginSwell();
      }
    }
  }

  /* ------------------------------------------------------------ phase two */

  private beginSwell(): void {
    this.phase = 'swell';
    this.ctx.hud.removeMeter('clock');
    this.ctx.hud.timer(null);
    this.ctx.hud.toast('The mouth closes', 2.6);
    this.ctx.hud.objective(
      'The Killing of Aghasura',
      'Everyone is out but you, and the way out has shut. Hold, and keep holding.',
    );
    this.ctx.hud.hints(['LMB hold to swell']);
    this.ctx.hud.say(
      'He waited until the last of them was clear, and then closed his mouth on the one who had stayed behind.',
      8,
    );
    this.ctx.audio.drum(40, 0.7, 1.1);
    this.stage.rig.addShake(1);
    this.irritation.value = 1;
  }

  private updateSwell(step: number): void {
    // The jaws shut over the mouth and stay shut.
    const shut = Math.min(1, 0.85 + this.swell * 0.15);
    this.jaw.children.forEach((child, i) => {
      const sign = i < this.jaw.children.length / 2 ? 1 : -1;
      child.position.y = sign * THROAT_RADIUS * 0.95 * (1 - shut * 0.86) + THROAT_RADIUS * 0.5;
    });

    const holding = this.ctx.input.isDown('hold') || this.ctx.input.isDown('act');
    // Swell decays slowly rather than instantly: this is an endurance beat, not
    // a tap-check.
    this.swell = Math.max(0, Math.min(1, this.swell + (holding ? step * 0.22 : -step * 0.16)));
    this.swellAmount.value = damp(this.swellAmount.value, this.swell, 6, step);

    this.ctx.hud.meter('swell', {
      label: holding ? 'Swelling' : 'Slipping — hold',
      value: this.swell,
      colour: 'var(--saffron)',
      urgent: !holding,
    });

    // Squeezed harder the bigger you get, so the last stretch actually bites.
    // Driven off the clock rather than Math.random, to keep the level reproducible.
    if (this.swell > 0.55 && Math.sin(this.elapsed * 9) > 0.94) {
      this.stage.rig.addShake(0.2 * this.swell);
    }
    void step;

    if (this.swell >= 1) {
      this.phase = 'burst';
      this.burstTimer = 0;
      this.ctx.hud.removeMeter('swell');
      this.ctx.hud.toast('He cannot hold you', 2.6);
      this.ctx.audio.drum(36, 0.8, 1.3);
      this.stage.rig.addShake(1);
      this.ctx.hud.say(
        'There was nowhere left for him to put what he had swallowed, and he came apart from the inside. '
        + 'The boys outside were still arguing about whose idea the cave had been.',
        9,
      );
    }
  }

  private updateBurst(step: number): void {
    this.burstTimer += step;
    // Blow the throat open and let the daylight in.
    this.swellAmount.value = 1 + this.burstTimer * 0.9;
    this.throat.scale.setScalar(1 + this.burstTimer * 0.35);
    this.jaw.position.y += step * 9;

    if (this.burstTimer > 3.2 && !this.outcomeSent) {
      this.outcomeSent = true;
      this.ctx.finish({ kind: 'victory', seconds: this.elapsed });
    }
  }

  /* --------------------------------------------------------------- hazard */

  private updateDrips(step: number): void {
    if (this.phase !== 'rescue') return;

    this.dripTimer -= step;
    if (this.dripTimer <= 0) {
      // Faster as he gets angrier.
      this.dripTimer = 2.4 - this.irritation.value * 1.5;
      this.spawnDrip();
    }

    for (const drip of this.drips) {
      if (!drip.live) continue;
      drip.fall += step;
      drip.mesh.position.y = drip.at.y - drip.fall * drip.fall * 9;

      if (drip.mesh.position.y < 0.4) {
        drip.live = false;
        drip.mesh.visible = false;
        if (planarDistance(this.stage.player.position, drip.at) < 2.4) {
          this.hurt('It burns');
        }
      }
    }
  }

  private spawnDrip(): void {
    const player = this.stage.player.position;
    this.dripAt.set(player.x, THROAT_RADIUS * 1.4, player.z - 2 + this.stage.player.body.velocity.z * 0.4);

    const reused = this.drips.find((d) => !d.live);
    if (reused) {
      reused.at.copy(this.dripAt);
      reused.fall = 0;
      reused.live = true;
      reused.mesh.position.copy(this.dripAt);
      reused.mesh.visible = true;
      return;
    }

    const mesh = new Mesh(sphere(0.5, 8), mat({
      colour: 0x9fd14a,
      roughness: 0.3,
      emissive: 0x6fa02a,
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.85,
    }));
    mesh.scale.y = 1.8;
    mesh.position.copy(this.dripAt);
    this.scene.add(mesh);
    this.drips.push({ mesh, at: this.dripAt.clone(), fall: 0, live: true });
  }

  private hurt(reason: string): void {
    if (this.invulnerable > 0 || this.outcomeSent) return;
    this.invulnerable = 1.2;
    this.health -= 1;
    this.ctx.audio.drum(60, 0.5, 0.4);
    this.stage.rig.addShake(0.6);
    this.updateMeters();

    if (this.health <= 0) {
      this.outcomeSent = true;
      this.ctx.finish({ kind: 'defeat', reason: 'You were burned out of him' });
    } else {
      this.ctx.hud.say(reason, 2);
    }
  }

  override render(_alpha: number, dt: number): void {
    const focus = this.phase === 'burst'
      ? this.scratch.set(0, THROAT_RADIUS * 0.6, 0)
      : undefined;
    this.stage.render(this.camera, dt, this.ctx.input, focus);
  }
}

export function create(ctx: GameContext): SceneBase {
  return new Aghasura(ctx);
}
