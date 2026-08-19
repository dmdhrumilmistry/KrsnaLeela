import { Group, Mesh, Vector3 } from 'three';
import { SceneBase, type GameContext } from '../core/SceneBase';
import { Stage } from './Stage';
import { buildVillager } from '../world/Characters';
import { buildHut, buildMortar, buildPot } from '../world/Props';
import { buildTree } from '../world/Flora';
import { cylinder, mat } from '../core/Factory';
import { PALETTE } from '../world/palette';
import { damp, planarDistance } from '../gameplay/Physics';

/**
 * Chapters 9 and 10 -- Mother Yasoda Binds Lord Krsna, and the twin arjuna trees.
 *
 * Four beats, and the third is the one the level is really about: having spent
 * the whole level avoiding being caught, the player has to choose to be caught.
 * The rope is famously always a little too short, so it is not her strength that
 * settles it.
 *
 *   1. STEAL   empty the butter pots while she is looking elsewhere
 *   2. CHASE   she has the rope out; keep away from her
 *   3. BOUND   walk into her on purpose
 *   4. TREES   drag the mortar between the twin arjuna trees
 */

const POT_COUNT = 5;
/** How wide her cone of attention is, in radians either side of her facing. */
const SIGHT_HALF_ANGLE = 0.62;
const SIGHT_RANGE = 15;

type Phase = 'steal' | 'chase' | 'bound' | 'trees' | 'won';

interface Pot {
  mesh: Mesh;
  taken: boolean;
  at: Vector3;
}

class Damodara extends SceneBase {
  private stage!: Stage;
  private yasoda!: ReturnType<typeof buildVillager>;
  private mortar!: Mesh;
  private readonly pots: Pot[] = [];
  private readonly waypoints: Vector3[] = [];
  private readonly trees: Group[] = [];

  private phase: Phase = 'steal';
  private taken = 0;
  private seen = 0;
  private alert = 0;
  private waypoint = 0;
  private yasodaFacing = 0;
  private caught = 0;
  private treeFall = 0;
  private outcomeSent = false;
  private scratch = new Vector3();

  override async load(): Promise<void> {

    this.stage = new Stage({
      quality: this.ctx.caps.quality,
      time: 'morning',
      start: new Vector3(0, 0, 20),
      camera: { distance: 9, height: 1.6, pitch: 0.46 },
      // A child, and one carrying a stone mortar by the end.
      playerScale: 0.72,
      tuning: { walkSpeed: 4.6, runSpeed: 8.2, jumpSpeed: 8 },
      grass: { count: 700, seed: 6 },
      trees: { count: 24, seed: 8, minRadius: 44 },
      ground: {
        size: 160,
        segments: 120,
        seed: 22,
        relief: 2.2,
        frequency: 0.02,
        colour: 0x7d6a44,
        accent: PALETTE.earth,
        shape: (x, z, height) => (Math.hypot(x, z) < 26 ? height * 0.12 : height),
      },
    });
    this.scene.add(this.stage.group);
    // Sky -> cube map -> prefiltered environment. Every PBR surface in the level
    // lights from this; without it they fall back to flat ambient.
    this.stage.light(this.ctx.renderer, this.scene);
    this.onDispose(() => this.stage.dispose());

    const ground = this.stage.ground;

    // The household: huts around a swept yard, with the churning post at the middle.
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 + 0.6;
      const at = new Vector3(Math.cos(a) * 17, 0, Math.sin(a) * 17);
      at.y = ground.heightAt(at.x, at.z);
      const hut = buildHut(at, Math.atan2(-at.x, -at.z));
      this.scene.add(hut.group);
      this.stage.colliders.push(...hut.colliders);
    }

    const post = new Mesh(cylinder(0.24, 0.3, 2.4, 8), mat({ colour: 0x6b4a2f, roughness: 0.92, flat: true }));
    post.position.set(0, ground.heightAt(0, 0) + 1.2, 0);
    post.castShadow = true;
    this.scene.add(post);

    // Butter pots, on the ground and on low shelves around the yard.
    for (let i = 0; i < POT_COUNT; i += 1) {
      const a = (i / POT_COUNT) * Math.PI * 2 + 0.25;
      const r = 9 + (i % 2) * 3.5;
      const at = new Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      at.y = ground.heightAt(at.x, at.z) + 0.4;

      const shelf = new Mesh(cylinder(0.6, 0.7, 0.5, 8), mat({ colour: 0x8a6a44, roughness: 0.9, flat: true }));
      shelf.position.copy(at).setY(at.y - 0.4);
      this.scene.add(shelf);

      const pot = buildPot(1);
      pot.position.copy(at).setY(at.y + 0.3);
      this.scene.add(pot);
      this.pots.push({ mesh: pot, taken: false, at: pot.position.clone() });
    }

    // Her patrol route. Deliberately looping, so the pattern is learnable --
    // stealth against an unpredictable watcher is just luck.
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const at = new Vector3(Math.cos(a) * 11, 0, Math.sin(a) * 11);
      at.y = ground.heightAt(at.x, at.z);
      this.waypoints.push(at);
    }

    this.yasoda = buildVillager({ scale: 1.5, seed: 1, cloth: 0xb03a4a, skin: 0xc99a63 });
    const first = this.waypoints[0] ?? new Vector3();
    this.yasoda.root.position.copy(first);
    this.scene.add(this.yasoda.root);

    this.mortar = buildMortar(0.9);
    this.mortar.visible = false;
    this.scene.add(this.mortar);

    // The twin arjuna trees, off to one side, waiting for chapter ten.
    for (const side of [-1, 1]) {
      const tree = buildTree('arjuna', 1.5);
      const at = new Vector3(side * 3.2 - 30, 0, -30);
      at.y = ground.heightAt(at.x, at.z);
      tree.position.copy(at);
      this.scene.add(tree);
      this.trees.push(tree);
      this.stage.colliders.push({
        kind: 'cylinder',
        centre: at.clone().setY(at.y + 3.75),
        radius: 0.8,
        height: 7.5,
      });
    }
  }

  override enter(): void {
    this.ctx.hud.objective(
      'Mother Yasoda Binds Krsna',
      'Five pots of butter, and mother is in the yard. Take them while she is looking somewhere else.',
    );
    this.ctx.hud.hints(['WASD move', 'Shift run', 'E take pot']);
    this.updateMeters();
    this.ctx.hud.say('The butter is put up high for a reason.', 5);
  }

  private updateMeters(): void {
    this.ctx.hud.meter('pots', {
      label: `Pots emptied ${this.taken} / ${POT_COUNT}`,
      value: this.taken / POT_COUNT,
      colour: 'var(--marigold)',
    });
    if (this.phase === 'steal') {
      this.ctx.hud.meter('seen', {
        label: this.seen > 0.05 ? 'She is looking at you' : 'Unnoticed',
        value: this.alert,
        colour: 'var(--lotus)',
        urgent: this.seen > 0.05,
      });
    }
  }

  override update(step: number): void {
    if (this.outcomeSent) return;
    const { input } = this.ctx;

    this.stage.update(step, input, this.elapsed);

    switch (this.phase) {
      case 'steal':
        this.patrol(step);
        this.checkSight(step);
        this.checkPots();
        break;
      case 'chase':
        this.pursue(step);
        this.offerCapture();
        break;
      case 'bound':
        this.dragMortar();
        this.checkTrees();
        break;
      case 'trees':
        this.updateTreeFall(step);
        break;
      default:
        break;
    }

    this.yasoda.pose(this.elapsed, this.phase === 'chase' ? 1 : 0.4);
    this.updateMeters();
  }

  /* ------------------------------------------------------------ phase one */

  private patrol(step: number): void {
    const target = this.waypoints[this.waypoint];
    if (!target) return;
    const pos = this.yasoda.root.position;
    const dx = target.x - pos.x;
    const dz = target.z - pos.z;
    const d = Math.hypot(dx, dz);

    if (d < 0.7) {
      this.waypoint = (this.waypoint + 1) % this.waypoints.length;
      return;
    }
    const speed = 2.4;
    pos.x += (dx / d) * speed * step;
    pos.z += (dz / d) * speed * step;
    pos.y = this.stage.ground.heightAt(pos.x, pos.z);

    this.yasodaFacing = Math.atan2(dx, dz);
    this.yasoda.root.rotation.y = damp(this.yasoda.root.rotation.y, this.yasodaFacing, 6, step);
  }

  private checkSight(step: number): void {
    const player = this.stage.player.position;
    const her = this.yasoda.root.position;
    const dx = player.x - her.x;
    const dz = player.z - her.z;
    const distance = Math.hypot(dx, dz);

    let inCone = false;
    if (distance < SIGHT_RANGE) {
      const toPlayer = Math.atan2(dx, dz);
      let delta = toPlayer - this.yasoda.root.rotation.y;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      // Crouching is not modelled, but standing still is: a still child at
      // distance is easier to miss than one sprinting across the yard.
      const moving = this.stage.player.gait > 0.35;
      const widened = SIGHT_HALF_ANGLE * (moving ? 1.25 : 0.8);
      inCone = Math.abs(delta) < widened;
    }

    this.seen = inCone ? Math.min(1, this.seen + step * 2) : Math.max(0, this.seen - step * 1.4);
    if (inCone) {
      this.alert = Math.min(1, this.alert + step * 0.42);
      if (this.alert >= 1) this.beginChase('She has seen quite enough');
    } else {
      this.alert = Math.max(0, this.alert - step * 0.12);
    }
  }

  private checkPots(): void {
    const player = this.stage.player.position;
    for (const pot of this.pots) {
      if (pot.taken) continue;
      if (planarDistance(player, pot.at) > 2.2) continue;
      if (!this.ctx.input.wasPressed('act')) continue;

      pot.taken = true;
      pot.mesh.visible = false;
      this.taken += 1;
      this.ctx.audio.flute((this.taken % 8) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7, 0.35, 0.24);
      this.ctx.hud.toast(`${this.taken} of ${POT_COUNT}`, 1);

      if (this.taken >= POT_COUNT) this.beginChase('The last pot is empty');
    }
  }

  /* ------------------------------------------------------------ phase two */

  private beginChase(reason: string): void {
    if (this.phase !== 'steal') return;
    this.phase = 'chase';
    this.ctx.hud.removeMeter('seen');
    this.ctx.hud.toast(reason, 2.4);
    this.ctx.hud.objective(
      'Mother Yasoda Binds Krsna',
      'She has the rope. Keep out of her reach — until you would rather not.',
    );
    this.ctx.hud.hints(['WASD run', 'Shift sprint', 'E let her catch you']);
    this.ctx.audio.drum(100, 0.5, 0.4);
  }

  private pursue(step: number): void {
    const pos = this.yasoda.root.position;
    const player = this.stage.player.position;
    const dx = player.x - pos.x;
    const dz = player.z - pos.z;
    const d = Math.hypot(dx, dz) || 1;

    // Slower than a sprinting child, faster than a walking one. She is never
    // meant to actually win; the level ends when the player decides it does.
    const speed = 6.4;
    pos.x += (dx / d) * speed * step;
    pos.z += (dz / d) * speed * step;
    pos.y = this.stage.ground.heightAt(pos.x, pos.z);
    this.yasoda.root.rotation.y = Math.atan2(dx, dz);

    this.caught = d;
    this.ctx.hud.meter('reach', {
      label: d < 3 ? 'Within arm’s reach' : 'Out of reach',
      value: Math.max(0, 1 - d / 14),
      colour: 'var(--lotus)',
      urgent: d < 3,
    });
  }

  private offerCapture(): void {
    if (this.caught > 3.2) return;
    if (!this.ctx.input.wasPressed('act')) return;

    this.phase = 'bound';
    this.ctx.hud.removeMeter('reach');
    this.ctx.hud.toast('Bound', 2.4);
    this.ctx.hud.objective(
      'Mother Yasoda Binds Krsna',
      'Tied to the mortar. Drag it out to the two pale trees and walk between them.',
    );
    this.ctx.hud.hints(['WASD drag', 'The trees are to the north-west']);
    this.ctx.hud.say(
      'Every rope in the house came out, and every one of them was two fingers short — until he let it be long enough.',
      8,
    );
    this.ctx.audio.whoosh(300, 0.8, 0.24);

    this.mortar.visible = true;
    // Dragging a stone mortar is slower than running, which is the point.
    this.stage.player.body.velocity.set(0, 0, 0);
  }

  /* ---------------------------------------------------------- phase three */

  private dragMortar(): void {
    const player = this.stage.player.position;
    // Trails behind the player rather than parented to them, so it reads as
    // being dragged on a rope.
    this.scratch.set(
      player.x - Math.sin(this.stage.player.facing) * 1.5,
      this.stage.ground.heightAt(
        player.x - Math.sin(this.stage.player.facing) * 1.5,
        player.z - Math.cos(this.stage.player.facing) * 1.5,
      ) + 0.4,
      player.z - Math.cos(this.stage.player.facing) * 1.5,
    );
    this.mortar.position.lerp(this.scratch, 0.16);
    this.mortar.rotation.y += 0.01;

    // Cap the speed by pushing back on the controller's velocity.
    const v = this.stage.player.body.velocity;
    const planar = Math.hypot(v.x, v.z);
    const cap = 3.4;
    if (planar > cap) {
      v.x *= cap / planar;
      v.z *= cap / planar;
    }
  }

  private checkTrees(): void {
    const a = this.trees[0];
    const b = this.trees[1];
    if (!a || !b) return;

    const player = this.stage.player.position;
    const midX = (a.position.x + b.position.x) / 2;
    const midZ = (a.position.z + b.position.z) / 2;
    if (Math.hypot(player.x - midX, player.z - midZ) > 2.4) return;

    this.phase = 'trees';
    this.treeFall = 0;
    this.ctx.hud.toast('The trees come down', 2.6);
    this.ctx.audio.drum(48, 0.6, 0.8);
    this.stage.rig.addShake(1);
    this.ctx.hud.say(
      'The mortar caught between the trunks, and both trees came up together — and two brothers who had been '
      + 'standing inside them all this time walked out and went on their way.',
      9,
    );
  }

  private updateTreeFall(step: number): void {
    this.treeFall += step;
    this.trees.forEach((tree, i) => {
      const lean = Math.min(1, this.treeFall / 2.2);
      tree.rotation.z = (i === 0 ? -1 : 1) * lean * 1.35;
      tree.position.y -= step * 0.4;
    });

    if (this.treeFall > 3 && !this.outcomeSent) {
      this.outcomeSent = true;
      this.ctx.finish({ kind: 'victory', seconds: this.elapsed });
    }
  }

  override render(_alpha: number, dt: number): void {
    this.stage.render(this.camera, dt, this.ctx.input);
  }
}

export function create(ctx: GameContext): SceneBase {
  return new Damodara(ctx);
}
