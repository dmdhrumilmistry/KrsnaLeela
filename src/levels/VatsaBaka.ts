import { Group, Mesh, Vector3 } from 'three';
import { SceneBase, type GameContext } from '../core/SceneBase';
import { Stage } from './Stage';
import { Yamuna } from '../world/Yamuna';
import { buildCow, type Figure } from '../world/Characters';
import { capsule, cone, cylinder, mat, sphere } from '../core/Factory';
import { PALETTE } from '../world/palette';
import { damp, planarDistance } from '../gameplay/Physics';

/**
 * Chapter 11 -- Killing the Demons Vatsasura and Bakasura.
 *
 * Two demons, two entirely different problems.
 *
 *   1. HERD  one of the calves is not a calf. The flute is the test: every real
 *            animal in Vraja turns towards it, and the one that does not is the
 *            one to take hold of. Guessing wrong costs you.
 *   2. CRANE a giant crane swallows you whole. You cannot cut your way out, so
 *            you become too hot to keep down, and then pry the beak apart.
 */

const HERD_SIZE = 12;
const RIVER_X = -46;

type Phase = 'herd' | 'swallowed' | 'beak' | 'won';

interface Calf {
  figure: Figure;
  target: Vector3;
  /** The imposter. */
  demon: boolean;
  /** 0..1 how strongly it is currently turning to the flute. */
  attention: number;
}

/** The crane: legs, body, a long neck and a beak that can be pried open. */
function buildCrane(): {
  group: Group;
  neck: Group;
  upperBeak: Mesh;
  lowerBeak: Mesh;
  pose(time: number, gape: number): void;
} {
  const group = new Group();
  const white = mat({ colour: 0xe8e2d4, roughness: 0.72 });
  const dark = mat({ colour: 0x2a2a33, roughness: 0.7 });

  const body = new Mesh(capsule(2.6, 3.4, 12), white);
  body.rotation.z = Math.PI / 2;
  body.position.y = 7;
  body.castShadow = true;
  group.add(body);

  for (const side of [-1, 1]) {
    const wing = new Mesh(capsule(0.5, 5.4, 8), white);
    wing.rotation.set(0, 0, Math.PI / 2);
    wing.position.set(side * 2.4, 7.4, 0);
    wing.scale.set(1, 1, 2.6);
    wing.castShadow = true;
    group.add(wing);

    const leg = new Mesh(cylinder(0.24, 0.3, 6.4, 7), dark);
    leg.position.set(side * 1.1, 3.4, 0);
    leg.castShadow = true;
    group.add(leg);
  }

  const neck = new Group();
  neck.position.set(0, 8.4, 1.6);
  group.add(neck);

  const throat = new Mesh(cylinder(0.7, 1.1, 6, 9), white);
  throat.position.y = 3;
  throat.castShadow = true;
  neck.add(throat);

  const skull = new Mesh(sphere(1.1, 12), white);
  skull.position.y = 6.2;
  neck.add(skull);

  // The beak halves pivot at the skull, so a single `gape` value opens both.
  const upperBeak = new Mesh(cone(0.55, 4.4, 8), mat({ colour: PALETTE.marigold, roughness: 0.5 }));
  upperBeak.rotation.x = Math.PI / 2;
  upperBeak.position.set(0, 6.4, 2.2);
  neck.add(upperBeak);

  const lowerBeak = new Mesh(cone(0.5, 4.2, 8), mat({ colour: 0xd08a2a, roughness: 0.55 }));
  lowerBeak.rotation.x = Math.PI / 2;
  lowerBeak.position.set(0, 6, 2.1);
  neck.add(lowerBeak);

  return {
    group,
    neck,
    upperBeak,
    lowerBeak,
    pose(time, gape): void {
      neck.rotation.x = -0.3 + Math.sin(time * 0.9) * 0.12;
      upperBeak.rotation.x = Math.PI / 2 - gape * 0.55;
      lowerBeak.rotation.x = Math.PI / 2 + gape * 0.7;
      group.position.y = Math.sin(time * 1.4) * 0.14;
    },
  };
}

class VatsaBaka extends SceneBase {
  private stage!: Stage;
  private river!: Yamuna;
  private crane!: ReturnType<typeof buildCrane>;
  private readonly herd: Calf[] = [];

  private phase: Phase = 'herd';
  private flutePulse = 0;
  private fluteCooldown = 0;
  private wrongGuesses = 0;

  private heat = 0;
  private gape = 0;
  private pryProgress = 0;
  private expectLeft = true;
  private outcomeSent = false;
  private endTimer = 0;
  private scratch = new Vector3();

  override async load(): Promise<void> {

    this.stage = new Stage({
      quality: this.ctx.caps.quality,
      time: 'noon',
      start: new Vector3(0, 0, 24),
      camera: { distance: 10, height: 1.7 },
      grass: { count: 1400, seed: 13 },
      trees: { count: 40, seed: 17, minRadius: 46, reject: (x) => x < RIVER_X + 14 },
      ground: {
        size: 200,
        segments: 140,
        seed: 31,
        relief: 3.4,
        frequency: 0.017,
        colour: PALETTE.grass,
        accent: 0x8a7a3a,
        shape: (x, _z, height) => {
          // The pasture runs down to the river on the west.
          const toRiver = x - RIVER_X;
          if (toRiver < 16) return height * Math.max(0.1, toRiver / 16) - 2 * (1 - toRiver / 16);
          return height;
        },
      },
    });
    this.scene.add(this.stage.group);
    // Sky -> cube map -> prefiltered environment. Every PBR surface in the level
    // lights from this; without it they fall back to flat ambient.
    this.stage.light(this.ctx.renderer, this.scene);
    this.onDispose(() => this.stage.dispose());

    this.river = new Yamuna({ width: 34, depth: 200, level: -1.6, flowSpeed: 0.9 });
    this.river.mesh.position.x = RIVER_X - 12;
    this.scene.add(this.river.mesh);
    this.onDispose(() => this.river.dispose());

    // The herd. Which one is the demon moves with the attempt count, so a retry
    // is a fresh search rather than a memorised answer -- but it is derived, not
    // random, so a given attempt always plays out the same way.
    const attempts = this.ctx.save.record('vatsa-baka').attempts;
    const demonIndex = (attempts * 5 + 3) % HERD_SIZE;
    const spots = this.stage.terrain?.scatter(HERD_SIZE * 2, 5, 8, 34) ?? [];
    spots.slice(0, HERD_SIZE).forEach((spot, i) => {
      const demon = i === demonIndex;
      const figure = buildCow({
        scale: demon ? 0.98 : 0.9 + (i % 3) * 0.05,
        seed: i,
        // The imposter is very slightly off-colour. Not enough to give it away.
        colour: demon ? 0xe2d2b8 : PALETTE.cow,
      });
      figure.root.position.copy(spot);
      this.scene.add(figure.root);
      this.herd.push({ figure, target: spot.clone(), demon, attention: 0 });
    });

    this.crane = buildCrane();
    this.crane.group.position.set(18, this.stage.ground.heightAt(18, -34), -34);
    this.crane.group.visible = false;
    this.scene.add(this.crane.group);
  }

  override enter(): void {
    this.ctx.hud.objective(
      'Vatsasura and Bakasura',
      'One of the calves is not one. Play the flute — the real animals will turn to it. Take hold of the one that does not.',
    );
    this.ctx.hud.hints(['F flute', 'E seize', 'WASD move']);
    this.updateMeters();
    this.ctx.hud.say('Count them again. There is one more calf in the herd than there was this morning.', 7);
  }

  private updateMeters(): void {
    if (this.phase === 'herd') {
      this.ctx.hud.meter('flute', {
        label: this.fluteCooldown > 0 ? 'Flute — catching breath' : 'Flute ready',
        value: 1 - this.fluteCooldown / 2.5,
        colour: 'var(--peacock)',
      });
      this.ctx.hud.meter('wrong', {
        label: `Wrong guesses ${this.wrongGuesses} / 3`,
        value: 1 - this.wrongGuesses / 3,
        colour: 'var(--lotus)',
        urgent: this.wrongGuesses >= 2,
      });
    }
  }

  override update(step: number): void {
    if (this.outcomeSent) return;
    const { input } = this.ctx;

    if (this.phase !== 'swallowed') this.stage.update(step, input, this.elapsed);

    switch (this.phase) {
      case 'herd':
        this.updateHerd(step);
        break;
      case 'swallowed':
        this.updateSwallowed(step);
        break;
      case 'beak':
        this.updateBeak(step);
        break;
      case 'won':
        this.endTimer += step;
        if (this.endTimer > 3.5) {
          this.outcomeSent = true;
          this.ctx.finish({ kind: 'victory', seconds: this.elapsed });
        }
        break;
      default:
        break;
    }

    this.crane.pose(this.elapsed, this.gape);
    this.updateMeters();
  }

  /* ------------------------------------------------------------ phase one */

  private updateHerd(step: number): void {
    const { input } = this.ctx;
    this.fluteCooldown = Math.max(0, this.fluteCooldown - step);
    this.flutePulse = Math.max(0, this.flutePulse - step);

    if (input.wasPressed('flute') && this.fluteCooldown <= 0) {
      this.fluteCooldown = 2.5;
      this.flutePulse = 2.2;
      this.ctx.audio.flute(2, 0.9, 0.32);
      this.ctx.hud.say('Watch which of them does not turn.', 3);
    }

    const player = this.stage.player.position;

    for (const calf of this.herd) {
      // Real animals answer the flute; the demon has no reason to.
      const wants = this.flutePulse > 0 && !calf.demon ? 1 : 0;
      calf.attention = damp(calf.attention, wants, 4, step);

      const pos = calf.figure.root.position;
      if (calf.attention > 0.25) {
        // Turn towards the player and walk in a little.
        const toPlayer = Math.atan2(player.x - pos.x, player.z - pos.z);
        calf.figure.root.rotation.y = damp(calf.figure.root.rotation.y, toPlayer, 5, step);
        const d = planarDistance(pos, player);
        if (d > 4) {
          pos.x += Math.sin(toPlayer) * 1.6 * step * calf.attention;
          pos.z += Math.cos(toPlayer) * 1.6 * step * calf.attention;
        }
        pos.y = this.stage.ground.heightAt(pos.x, pos.z);
        calf.figure.pose(this.elapsed, calf.attention * 0.5);
      } else {
        // Grazing drift.
        const dx = calf.target.x - pos.x;
        const dz = calf.target.z - pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 1) {
          calf.target.set(
            pos.x + Math.sin(pos.x * 3.1 + this.elapsed) * 7,
            0,
            pos.z + Math.cos(pos.z * 2.7 + this.elapsed) * 7,
          );
          this.stage.terrain?.clamp(calf.target, 30);
        } else {
          pos.x += (dx / d) * 0.8 * step;
          pos.z += (dz / d) * 0.8 * step;
          pos.y = this.stage.ground.heightAt(pos.x, pos.z);
          calf.figure.root.rotation.y = Math.atan2(dx, dz);
        }
        calf.figure.pose(this.elapsed, 0.18);
      }
    }

    if (!input.wasPressed('act')) return;

    let nearest: Calf | null = null;
    let best = 3.4;
    for (const calf of this.herd) {
      const d = planarDistance(player, calf.figure.root.position);
      if (d < best) {
        best = d;
        nearest = calf;
      }
    }
    if (!nearest) return;

    if (nearest.demon) {
      this.seizeDemon(nearest);
    } else {
      this.wrongGuesses += 1;
      this.ctx.audio.whoosh(200, 0.4, 0.2);
      this.ctx.hud.say('That one is only a calf. It objects.', 3);
      if (this.wrongGuesses >= 3) {
        this.outcomeSent = true;
        this.ctx.finish({ kind: 'defeat', reason: 'The herd scattered and the demon slipped away' });
      }
    }
  }

  private seizeDemon(calf: Calf): void {
    this.ctx.hud.toast('Vatsasura', 2.2);
    this.ctx.audio.drum(72, 0.55, 0.5);
    this.stage.rig.addShake(0.7);
    calf.figure.root.visible = false;

    // The crane arrives immediately, so the level does not go slack between
    // its two halves.
    this.crane.group.visible = true;
    this.phase = 'swallowed';
    this.heat = 0;
    this.ctx.hud.removeMeter('flute');
    this.ctx.hud.removeMeter('wrong');
    this.ctx.hud.objective(
      'Vatsasura and Bakasura',
      'Swallowed. Hold to burn hot enough that he cannot keep you down.',
    );
    this.ctx.hud.hints(['LMB hold to burn']);
    this.ctx.hud.say(
      'The calf came apart in his hands, and the shape that had been standing behind it in the shallows unfolded '
      + 'and took him in one movement.',
      8,
    );
    this.stage.player.freeze();
  }

  /* ------------------------------------------------------------ phase two */

  private updateSwallowed(step: number): void {
    const holding = this.ctx.input.isDown('hold') || this.ctx.input.isDown('act');
    this.heat = Math.max(0, Math.min(1, this.heat + (holding ? step * 0.34 : -step * 0.22)));

    this.ctx.hud.meter('heat', {
      label: holding ? 'Burning' : 'Cooling — hold',
      value: this.heat,
      colour: 'var(--saffron)',
      urgent: !holding,
    });

    // The neck writhes harder the hotter it gets.
    this.crane.neck.rotation.z = Math.sin(this.elapsed * 9) * this.heat * 0.4;
    this.gape = damp(this.gape, this.heat * 0.4, 3, step);

    if (this.heat >= 1) {
      this.phase = 'beak';
      this.pryProgress = 0;
      this.expectLeft = true;
      this.ctx.hud.removeMeter('heat');
      this.ctx.hud.toast('He is opening', 2);
      this.ctx.hud.objective(
        'Vatsasura and Bakasura',
        'The beak is parting. Alternate left and right to pry it the rest of the way.',
      );
      this.ctx.hud.hints(['LMB then RMB, alternating']);
      this.ctx.audio.whoosh(420, 0.7, 0.3);
    }
  }

  /* ---------------------------------------------------------- phase three */

  private updateBeak(step: number): void {
    // Slips back if left alone, so the alternation has to be kept up.
    this.pryProgress = Math.max(0, this.pryProgress - step * 0.18);

    const { input } = this.ctx;
    const pressedLeft = input.wasPressed('act');
    const pressedRight = input.wasPressed('flute');

    if (pressedLeft || pressedRight) {
      const correct = this.expectLeft ? pressedLeft : pressedRight;
      if (correct) {
        this.pryProgress = Math.min(1, this.pryProgress + 0.13);
        this.expectLeft = !this.expectLeft;
        this.ctx.audio.drum(140 + this.pryProgress * 90, 0.4, 0.22);
        this.stage.rig.addShake(0.2);
      } else {
        this.pryProgress = Math.max(0, this.pryProgress - 0.07);
        this.ctx.audio.whoosh(160, 0.25, 0.16);
      }
    }

    this.ctx.hud.meter('pry', {
      label: this.expectLeft ? 'Press LMB' : 'Press RMB',
      value: this.pryProgress,
      colour: 'var(--marigold)',
      urgent: true,
    });

    this.gape = damp(this.gape, 0.4 + this.pryProgress * 1.4, 6, step);

    if (this.pryProgress >= 1) {
      this.phase = 'won';
      this.endTimer = 0;
      this.gape = 2;
      this.ctx.hud.removeMeter('pry');
      this.stage.player.unfreeze();
      this.stage.rig.addShake(1);
      this.ctx.audio.drum(44, 0.7, 0.9);
      this.ctx.hud.say(
        'The beak went past where a beak stops, and the crane came apart along it. The boys were still counting the calves.',
        8,
      );
    }
  }

  override render(_alpha: number, dt: number): void {
    // While swallowed, the camera watches the crane rather than the player, who
    // is inside it and not visible.
    const focus = this.phase === 'swallowed' || this.phase === 'beak'
      ? this.scratch.copy(this.crane.group.position).setY(this.crane.group.position.y + 12)
      : undefined;
    this.stage.render(this.camera, dt, this.ctx.input, focus);
  }
}

export function create(ctx: GameContext): SceneBase {
  return new VatsaBaka(ctx);
}
