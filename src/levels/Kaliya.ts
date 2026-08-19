import { Group, Mesh, PointLight, Sprite, SpriteMaterial, Vector3 } from 'three';
import { SceneBase, type GameContext } from '../core/SceneBase';
import { Stage } from './Stage';
import { Yamuna } from '../world/Yamuna';
import { Serpent } from '../world/Serpent';
import { buildVillager } from '../world/Characters';
import { glow, mat, rock, sphere } from '../core/Factory';
import { PALETTE } from '../world/palette';
import { planarDistance } from '../gameplay/Physics';

/**
 * Chapter 16 -- Subduing Kaliya.
 *
 * Three phases, and the ending is the point of the whole level: Kaliya is beaten
 * but not killed. His wives ask for him, he is spared, and he leaves for the
 * ocean. The level cannot be won by killing him, and there is no input that
 * would let you.
 *
 *   1. COILS   the pool is his; strike the coil that surfaces glowing
 *   2. GRIP    he wraps you; break the hold on the beat
 *   3. HOODS   his heads rise as platforms; dance across them
 */

const POOL_CENTRE = new Vector3(0, 0, -18);
const POOL_RADIUS = 30;
const WATER_LEVEL = -1.2;
const BANK_Y = 1.2;

/** Coil strikes needed to force him to grapple. */
const COIL_HITS = 3;
/** Successful beats needed to break the grip. */
const GRIP_BEATS = 4;
const MAX_HEALTH = 3;

type Phase = 'coils' | 'grip' | 'hoods' | 'won';

interface Coil {
  mesh: Mesh;
  /** Angle around the pool. */
  angle: number;
  /** 0 submerged, 1 fully arced out of the water. */
  risen: number;
  rising: boolean;
}

interface Plume {
  group: Group;
  at: Vector3;
  /** Counts up; the plume is a telegraph until `armed`, then it hurts. */
  age: number;
  armed: boolean;
  spent: boolean;
}

class Kaliya extends SceneBase {
  private stage!: Stage;
  private river!: Yamuna;
  private serpent!: Serpent;
  private phase: Phase = 'coils';
  private health = MAX_HEALTH;
  private resolve = 1;

  private readonly coils: Coil[] = [];
  private glowingCoil = 0;
  private coilHits = 0;
  private coilSwapTimer = 0;

  private readonly plumes: Plume[] = [];
  /** Long enough that the level does not open by damaging a standing player. */
  private plumeTimer = 7;

  private gripBeats = 0;
  private gripPhase = 0;
  private gripWindowHit = false;
  private gripPunished = 0;

  /** 0..1 per hood: how far it has risen. Stamped hoods sink. */
  private readonly hoodRise: number[] = [];
  private readonly hoodStamped: boolean[] = [];
  private hoodPhase = 0;

  private readonly wives: Group[] = [];
  private outcomeSent = false;
  private invulnerable = 0;
  private readonly marker = new Group();
  private scratch = new Vector3();

  override async load(): Promise<void> {

    // The pool is carved as a bowl; its lip is the bank you fight from.
    this.stage = new Stage({
      quality: this.ctx.caps.quality,
      time: 'morning',
      start: new Vector3(0, 0, 16),
      camera: { distance: 11, height: 1.9, pitch: 0.42 },
      tuning: { jumpSpeed: 11.5, airJumps: 1, runSpeed: 9.2 },
      grass: { count: 900, seed: 4 },
      trees: {
        count: 46,
        seed: 12,
        minRadius: POOL_RADIUS + 12,
      },
      ground: {
        size: 200,
        segments: 150,
        seed: 3,
        relief: 4,
        frequency: 0.02,
        colour: PALETTE.grass,
        accent: PALETTE.earth,
        shape: (x, z, height) => {
          const d = Math.hypot(x - POOL_CENTRE.x, z - POOL_CENTRE.z);
          if (d > POOL_RADIUS + 8) return height;
          if (d > POOL_RADIUS) {
            // Raised lip, so the bank reads as an edge you can stand on.
            const t = (d - POOL_RADIUS) / 8;
            return BANK_Y * (1 - t) + height * t;
          }
          // Bowl floor, well below the waterline.
          const t = d / POOL_RADIUS;
          return BANK_Y * t * t - 7 * (1 - t * t);
        },
      },
    });
    this.scene.add(this.stage.group);
    // Sky -> cube map -> prefiltered environment. Every PBR surface in the level
    // lights from this; without it they fall back to flat ambient.
    this.stage.light(this.ctx.renderer, this.scene);
    this.onDispose(() => this.stage.dispose());

    this.river = new Yamuna({
      width: POOL_RADIUS * 2.4,
      depth: POOL_RADIUS * 2.4,
      level: WATER_LEVEL,
      poison: 1,
      flowSpeed: 0.35,
    });
    this.river.mesh.position.set(POOL_CENTRE.x, WATER_LEVEL, POOL_CENTRE.z);
    this.scene.add(this.river.mesh);
    this.onDispose(() => this.river.dispose());

    this.serpent = new Serpent({ segments: 26, girth: 1.5, venom: 1, hoods: 5 });
    this.scene.add(this.serpent.group);
    this.onDispose(() => this.serpent.dispose());

    for (let i = 0; i < this.serpent.hoods.length; i += 1) {
      this.hoodRise.push(0);
      this.hoodStamped.push(false);
    }

    // Coils: rocks are the wrong read, so these are thick body arcs that break
    // the surface. Only the glowing one can be struck.
    for (let i = 0; i < 5; i += 1) {
      const mesh = new Mesh(sphere(2.1, 14), mat({ colour: 0x27354a, roughness: 0.4 }));
      mesh.scale.set(1.6, 0.8, 1);
      mesh.castShadow = true;
      mesh.visible = false;
      this.scene.add(mesh);
      this.coils.push({ mesh, angle: (i / 5) * Math.PI * 2, risen: 0, rising: false });
    }

    // The marker that shows which coil is open, and where to stand.
    const halo = new Sprite(new SpriteMaterial({
      map: glow(PALETTE.marigold),
      transparent: true,
      depthWrite: false,
    }));
    halo.scale.set(5, 5, 1);
    this.marker.add(halo);
    const lamp = new PointLight(PALETTE.marigold, 9, 18, 2);
    this.marker.add(lamp);
    this.marker.visible = false;
    this.scene.add(this.marker);

    // Kaliya's wives wait on the far bank from the start. They are the reason
    // the level ends the way it does, so they should be visible throughout.
    for (let i = 0; i < 5; i += 1) {
      const a = -0.5 + i * 0.25;
      const r = POOL_RADIUS + 4;
      const at = new Vector3(
        POOL_CENTRE.x + Math.sin(a) * r,
        0,
        POOL_CENTRE.z - Math.cos(a) * r,
      );
      at.y = this.stage.ground.heightAt(at.x, at.z);
      const wife = buildVillager({ scale: 0.95, seed: 40 + i, cloth: 0x5b3a6e, skin: 0x6b5570 });
      wife.root.position.copy(at);
      wife.root.rotation.y = Math.atan2(POOL_CENTRE.x - at.x, POOL_CENTRE.z - at.z);
      this.scene.add(wife.root);
      this.wives.push(wife.root);
    }

    // A few stones in the shallows to give the platforming something to read against.
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2 + 0.4;
      const r = POOL_RADIUS * 0.55;
      const stone = new Mesh(rock(2.4, 1), mat({ colour: 0x5d5346, roughness: 0.95, flat: true }));
      stone.position.set(
        POOL_CENTRE.x + Math.cos(a) * r,
        WATER_LEVEL - 0.6,
        POOL_CENTRE.z + Math.sin(a) * r,
      );
      stone.scale.y = 0.6;
      stone.castShadow = true;
      this.scene.add(stone);
      this.stage.colliders.push({
        kind: 'cylinder',
        centre: stone.position.clone(),
        radius: 2.2,
        height: 2.4,
      });
    }
  }

  override enter(): void {
    this.ctx.hud.objective(
      'Subduing Kaliya',
      'The bend is poisoned and the herd will not drink. Strike the coil that opens, break his hold, then dance on his hoods.',
    );
    this.ctx.hud.hints(['WASD move', 'Space jump', 'E strike', 'Shift run']);
    this.pickCoil(0);
    this.updateMeters();
    this.ctx.hud.say('The water is black. Something in it is watching the bank.', 6);
  }

  private updateMeters(): void {
    this.ctx.hud.meter('resolve', {
      label: "Kaliya's resolve",
      value: this.resolve,
      colour: 'var(--lotus)',
    });
    this.ctx.hud.meter('health', {
      label: 'Breath',
      value: this.health / MAX_HEALTH,
      colour: 'var(--peacock)',
      urgent: this.health <= 1,
    });
  }

  private pickCoil(index: number): void {
    this.glowingCoil = index % this.coils.length;
    this.coilSwapTimer = 5.5;
    for (const coil of this.coils) coil.rising = false;
    const chosen = this.coils[this.glowingCoil];
    if (chosen) chosen.rising = true;
  }

  private coilPosition(coil: Coil, out: Vector3): Vector3 {
    const r = POOL_RADIUS * 0.62;
    return out.set(
      POOL_CENTRE.x + Math.cos(coil.angle) * r,
      WATER_LEVEL - 2.4 + coil.risen * 3.4,
      POOL_CENTRE.z + Math.sin(coil.angle) * r,
    );
  }

  override update(step: number): void {
    const { input } = this.ctx;
    this.invulnerable = Math.max(0, this.invulnerable - step);

    if (this.phase === 'grip') {
      this.updateGrip(step);
    } else {
      this.stage.update(step, input, this.elapsed);
      this.checkDrowning();
    }

    switch (this.phase) {
      case 'coils':
        this.updateCoils(step);
        break;
      case 'hoods':
        this.updateHoods(step);
        break;
      case 'won':
        this.updateVictory(step);
        break;
      default:
        break;
    }

    this.updatePlumes(step);
    this.poseSerpent();
  }

  /* ------------------------------------------------------------ phase one */

  private updateCoils(step: number): void {
    this.coilSwapTimer -= step;
    if (this.coilSwapTimer <= 0) {
      // He does not wait to be hit: the opening moves on its own.
      this.pickCoil(this.glowingCoil + 1 + Math.floor(this.elapsed) % 3);
      this.ctx.audio.whoosh(280, 0.5, 0.16);
    }

    for (const coil of this.coils) {
      const target = coil.rising ? 1 : 0;
      coil.risen += (target - coil.risen) * Math.min(1, step * 3.4);
      coil.mesh.visible = coil.risen > 0.03;
      this.coilPosition(coil, this.scratch);
      coil.mesh.position.copy(this.scratch);
      coil.mesh.rotation.y = coil.angle;
      coil.mesh.rotation.z = Math.sin(this.elapsed * 1.4 + coil.angle) * 0.2;
    }

    const open = this.coils[this.glowingCoil];
    if (!open) return;

    this.coilPosition(open, this.scratch);
    this.marker.visible = open.risen > 0.5;
    this.marker.position.copy(this.scratch).setY(this.scratch.y + 2.6);

    const reach = planarDistance(this.stage.player.position, this.scratch);
    if (open.risen > 0.55 && reach < 4.6 && this.ctx.input.wasPressed('act')) {
      this.coilHits += 1;
      this.resolve = Math.max(0, 1 - this.coilHits / COIL_HITS * 0.55);
      this.updateMeters();
      this.stage.rig.addShake(0.5);
      this.ctx.audio.drum(70, 0.5, 0.4);
      this.ctx.hud.toast('Struck', 1);

      if (this.coilHits >= COIL_HITS) {
        this.beginGrip();
      } else {
        this.pickCoil(this.glowingCoil + 2);
      }
    }
  }

  /* ------------------------------------------------------------ phase two */

  private beginGrip(): void {
    this.phase = 'grip';
    this.gripBeats = 0;
    this.gripPhase = 0;
    this.marker.visible = false;
    for (const coil of this.coils) {
      coil.rising = false;
      coil.mesh.visible = false;
    }
    this.stage.player.freeze();
    this.ctx.hud.toast('He has you', 2);
    this.ctx.hud.objective(
      'Subduing Kaliya',
      'He has wrapped you. Press E when the marker is inside the bright band — four times, and the coils come apart.',
    );
    this.ctx.hud.hints(['E on the beat']);
    this.ctx.audio.whoosh(180, 0.9, 0.3);
  }

  private updateGrip(step: number): void {
    // A triangle wave rather than a sine: constant speed makes the window a
    // fair target instead of one that crawls at the edges.
    this.gripPhase = (this.gripPhase + step * 0.85) % 1;
    const marker = this.gripPhase < 0.5 ? this.gripPhase * 2 : 2 - this.gripPhase * 2;

    const windowCentre = 0.62;
    const windowHalf = 0.13;
    const inWindow = Math.abs(marker - windowCentre) < windowHalf;

    this.gripPunished = Math.max(0, this.gripPunished - step);

    this.ctx.hud.meter('grip', {
      label: inWindow ? 'Now' : 'Hold',
      value: marker,
      colour: inWindow ? 'var(--marigold)' : 'var(--lotus)',
      urgent: inWindow,
    });
    this.ctx.hud.meter('broken', {
      label: `Coils loosened ${this.gripBeats} / ${GRIP_BEATS}`,
      value: this.gripBeats / GRIP_BEATS,
      colour: 'var(--peacock)',
    });

    if (this.ctx.input.wasPressed('act')) {
      if (inWindow && !this.gripWindowHit) {
        this.gripBeats += 1;
        this.gripWindowHit = true;
        this.resolve = Math.max(0, 0.45 - (this.gripBeats / GRIP_BEATS) * 0.3);
        this.ctx.audio.drum(120, 0.45, 0.3);
        this.stage.rig.addShake(0.28);
        if (this.gripBeats >= GRIP_BEATS) this.beginHoods();
      } else if (!inWindow && this.gripPunished <= 0) {
        // Mistimed presses tighten the hold rather than doing nothing, so the
        // rhythm has stakes without ending the run outright.
        this.gripPunished = 0.6;
        this.ctx.audio.whoosh(140, 0.3, 0.2);
        this.hurt('The coils tighten');
      }
    }
    if (!inWindow) this.gripWindowHit = false;
  }

  /* ---------------------------------------------------------- phase three */

  private beginHoods(): void {
    this.phase = 'hoods';
    this.stage.player.unfreeze();
    this.ctx.hud.removeMeter('grip');
    this.ctx.hud.removeMeter('broken');
    this.updateMeters();
    this.ctx.hud.toast('His heads rise', 2.4);
    this.ctx.hud.objective(
      'Subduing Kaliya',
      'His hoods are out of the water. Land on every one of them.',
    );
    this.ctx.hud.hints(['WASD move', 'Space jump', 'Shift run']);

    for (let i = 0; i < this.hoodRise.length; i += 1) this.hoodRise[i] = 0;

    // Put the player on the first hood's approach, so phase three does not
    // begin with a swim.
    const start = new Vector3(POOL_CENTRE.x, BANK_Y + 1, POOL_CENTRE.z + POOL_RADIUS - 2);
    this.stage.player.teleport(start.x, this.stage.ground.heightAt(start.x, start.z), start.z);
  }

  private updateHoods(step: number): void {
    this.hoodPhase += step * 0.22;

    for (let i = 0; i < this.hoodRise.length; i += 1) {
      const target = this.hoodStamped[i] ? 0 : 1;
      const current = this.hoodRise[i] ?? 0;
      this.hoodRise[i] = current + (target - current) * Math.min(1, step * 2.2);
    }

    // Each risen, unstamped hood is a platform; landing on top stamps it.
    for (let i = 0; i < this.serpent.hoods.length; i += 1) {
      if (this.hoodStamped[i]) continue;
      if ((this.hoodRise[i] ?? 0) < 0.75) continue;

      this.serpent.hoodTop(i, this.scratch);
      const player = this.stage.player.position;
      const near = planarDistance(player, this.scratch) < 3.2;
      const above = player.y > this.scratch.y - 1.4 && player.y < this.scratch.y + 3.5;

      if (near && above) {
        this.hoodStamped[i] = true;
        this.stage.player.body.velocity.y = 9;
        this.stage.rig.addShake(0.6);
        this.ctx.audio.drum(150 + i * 22, 0.5, 0.34);
        this.ctx.audio.flute((i % 8) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7, 0.4, 0.24);
        this.resolve = Math.max(0, 0.15 - (this.stampedCount() / this.hoodRise.length) * 0.15);
        this.updateMeters();
        this.ctx.hud.toast(`${this.stampedCount()} of ${this.hoodRise.length}`, 1.1);

        if (this.stampedCount() >= this.hoodRise.length) this.beginVictory();
      }
    }

    // The hoods double as collision, so the player can stand on them.
    this.syncHoodColliders();
  }

  private hoodColliderStart = -1;

  private syncHoodColliders(): void {
    if (this.hoodColliderStart < 0) {
      this.hoodColliderStart = this.stage.colliders.length;
      for (let i = 0; i < this.serpent.hoods.length; i += 1) {
        this.stage.colliders.push({
          kind: 'sphere',
          centre: new Vector3(0, -999, 0),
          radius: 2.4,
        });
      }
    }
    for (let i = 0; i < this.serpent.hoods.length; i += 1) {
      const collider = this.stage.colliders[this.hoodColliderStart + i];
      if (!collider || collider.kind !== 'sphere') continue;
      const hood = this.serpent.hoods[i];
      if (!hood || (this.hoodRise[i] ?? 0) < 0.6) {
        collider.centre.set(0, -999, 0);
        continue;
      }
      collider.centre.copy(hood.position);
    }
  }

  private stampedCount(): number {
    return this.hoodStamped.filter(Boolean).length;
  }

  /* --------------------------------------------------------------- ending */

  private victoryTimer = 0;

  private beginVictory(): void {
    this.phase = 'won';
    this.victoryTimer = 0;
    this.resolve = 0;
    this.updateMeters();
    this.ctx.hud.objective('Subduing Kaliya', 'His wives are asking for him.');
    this.ctx.hud.say(
      'The serpent gives way. His wives come to the bank and ask that he be let go — and he is, '
      + 'told only to leave the river and take himself to the ocean.',
      9,
    );
    this.ctx.audio.whoosh(520, 1.4, 0.24);
  }

  private updateVictory(step: number): void {
    this.victoryTimer += step;
    // The river clearing is the reward, so it is on screen before the level ends.
    const clearing = Math.min(1, this.victoryTimer / 5);
    this.river.poison = 1 - clearing;
    this.serpent.venom = 1 - clearing * 0.8;

    for (let i = 0; i < this.hoodRise.length; i += 1) {
      const current = this.hoodRise[i] ?? 0;
      this.hoodRise[i] = current + (0 - current) * Math.min(1, step * 1.1);
    }
    this.syncHoodColliders();

    // The wives step towards the water as he is released.
    this.wives.forEach((wife, i) => {
      const pull = Math.min(1, this.victoryTimer / 4);
      const a = -0.5 + i * 0.25;
      const r = POOL_RADIUS + 4 - pull * 5;
      wife.position.x = POOL_CENTRE.x + Math.sin(a) * r;
      wife.position.z = POOL_CENTRE.z - Math.cos(a) * r;
      wife.position.y = this.stage.ground.heightAt(wife.position.x, wife.position.z);
    });

    if (this.victoryTimer > 6 && !this.outcomeSent) {
      this.outcomeSent = true;
      this.ctx.finish({ kind: 'victory', seconds: this.elapsed });
    }
  }

  /* --------------------------------------------------------------- damage */

  private updatePlumes(step: number): void {
    if (this.phase === 'won') return;

    // Grace period: no venom at all until the player has had time to read the
    // objective and take a few steps.
    if (this.elapsed < 5) return;

    this.plumeTimer -= step;
    if (this.plumeTimer <= 0) {
      this.plumeTimer = this.phase === 'hoods' ? 2.2 : 3.2;
      this.spawnPlume();
    }

    for (const plume of this.plumes) {
      if (plume.spent) continue;
      plume.age += step;

      const swell = plume.armed ? 1 : Math.min(1, plume.age / 1.1);
      plume.group.scale.setScalar(0.4 + swell * 1.5);
      plume.group.position.y = plume.at.y + swell * 1.4;

      if (!plume.armed && plume.age > 1.1) {
        plume.armed = true;
        this.ctx.audio.whoosh(900, 0.4, 0.2);
        // Damage lands the instant it arms, once, on whoever is standing in it.
        if (planarDistance(this.stage.player.position, plume.at) < 3.4) {
          this.hurt('The venom catches you');
        }
      }
      if (plume.age > 2.2) {
        plume.spent = true;
        plume.group.visible = false;
      }
    }
  }

  private spawnPlume(): void {
    const player = this.stage.player.position;
    const at = new Vector3(player.x, WATER_LEVEL + 0.2, player.z);
    // Aim slightly ahead of the player, so standing still is not safe but
    // moving is a real answer.
    at.x += this.stage.player.body.velocity.x * 0.35;
    at.z += this.stage.player.body.velocity.z * 0.35;

    const reused = this.plumes.find((p) => p.spent);
    if (reused) {
      reused.at.copy(at);
      reused.age = 0;
      reused.armed = false;
      reused.spent = false;
      reused.group.position.copy(at);
      reused.group.visible = true;
      return;
    }

    const group = new Group();
    const body = new Mesh(sphere(1.7, 12), mat({
      colour: PALETTE.poison,
      roughness: 0.4,
      emissive: 0x7a2ea8,
      emissiveIntensity: 1.1,
      transparent: true,
      opacity: 0.6,
    }));
    body.scale.y = 1.6;
    group.add(body);
    group.position.copy(at);
    this.scene.add(group);
    this.plumes.push({ group, at, age: 0, armed: false, spent: false });
  }

  private checkDrowning(): void {
    const player = this.stage.player.position;
    if (player.y > WATER_LEVEL - 0.5) return;
    if (this.phase === 'won') return;
    // The water itself is poison in this chapter, so falling in costs a breath
    // and puts you back on the bank rather than killing outright.
    this.hurt('The black water takes your breath');
    const bank = new Vector3(POOL_CENTRE.x, 0, POOL_CENTRE.z + POOL_RADIUS + 3);
    this.stage.player.teleport(bank.x, this.stage.ground.heightAt(bank.x, bank.z) + 0.5, bank.z);
  }

  private hurt(reason: string): void {
    if (this.invulnerable > 0 || this.phase === 'won' || this.outcomeSent) return;
    this.invulnerable = 1.1;
    this.health -= 1;
    this.updateMeters();
    this.stage.rig.addShake(0.7);
    this.ctx.audio.drum(58, 0.5, 0.5);

    if (this.health <= 0) {
      this.outcomeSent = true;
      this.ctx.finish({ kind: 'defeat', reason });
    } else {
      this.ctx.hud.say(reason, 2.4);
    }
  }

  /* -------------------------------------------------------------- posing */

  private poseSerpent(): void {
    const hidden = this.phase === 'hoods' || this.phase === 'won';

    // Body: a slow spiral around the pool, sunk to just under the surface.
    this.serpent.poseAlong((t) => {
      const a = this.elapsed * 0.24 + t * Math.PI * 3.1;
      const r = POOL_RADIUS * (0.28 + t * 0.46);
      const bob = Math.sin(this.elapsed * 1.1 + t * 6) * 0.7;
      return this.scratch.set(
        POOL_CENTRE.x + Math.cos(a) * r,
        WATER_LEVEL - 1.4 + bob * (hidden ? 0.3 : 1) - (hidden ? 2.2 : 0),
        POOL_CENTRE.z + Math.sin(a) * r,
      );
    });

    if (this.phase === 'grip') {
      // In the grapple the body cinches in around the player.
      const player = this.stage.player.position;
      this.serpent.poseAlong((t) => {
        const a = this.elapsed * 1.6 + t * Math.PI * 4;
        const r = 1.6 + t * 2.2;
        return this.scratch.set(
          player.x + Math.cos(a) * r,
          player.y + 0.4 + t * 2.4,
          player.z + Math.sin(a) * r,
        );
      });
    }

    this.serpent.poseHoods(
      new Vector3(POOL_CENTRE.x, WATER_LEVEL + 1.2, POOL_CENTRE.z),
      POOL_RADIUS * 0.42,
      3.4,
      this.hoodPhase,
      this.hoodRise,
    );
  }

  override render(_alpha: number, dt: number): void {
    // During the grapple the camera pulls off the player and onto the coils.
    const focus = this.phase === 'grip'
      ? this.scratch.copy(this.stage.player.position).setY(this.stage.player.position.y + 1.2)
      : undefined;
    this.stage.render(this.camera, dt, this.ctx.input, focus);
  }
}

export function create(ctx: GameContext): SceneBase {
  return new Kaliya(ctx);
}
