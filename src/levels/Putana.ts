import { Mesh, PointLight, Vector3 } from 'three';
import { SceneBase, type GameContext } from '../core/SceneBase';
import { Atmosphere } from '../world/Atmosphere';
import { Terrain } from '../world/Terrain';
import { buildKrsna, buildVillager } from '../world/Characters';
import { buildGovardhana, buildHut, buildShrine } from '../world/Props';
import { cylinder, mat } from '../core/Factory';
import { PALETTE } from '../world/palette';
import { damp } from '../gameplay/Physics';

/**
 * Chapter 6 -- Putana Killed.
 *
 * The child does not walk in this one, so there is no controller: the entire
 * level is one held input against her breathing. She rises as she realises what
 * she is holding, and the courtyard drops away beneath -- which is the only
 * progress bar that matters here.
 *
 * Hold while she breathes out and the poison she brought is drawn off her. Hold
 * while she breathes in and it is your grip that goes instead.
 */

/** Seconds for one full breath. Shortens as she panics. */
const BREATH_BASE = 2.6;
const MAX_GRIP = 1;

class Putana extends SceneBase {
  private atmosphere!: Atmosphere;
  private terrain!: Terrain;
  private krsna!: ReturnType<typeof buildKrsna>;
  private putana!: ReturnType<typeof buildVillager>;
  private readonly cradleAt = new Vector3(0, 0, 0);

  /** Position within the breath cycle, 0..1. Exhale is the second half. */
  private breath = 0;
  private drained = 0;
  private grip = MAX_GRIP;
  private altitude = 0;
  private outcomeSent = false;
  private wasInWindow = false;
  private punish = 0;
  private lastBeatFlag = false;
  private scratch = new Vector3();

  override async load(): Promise<void> {

    this.atmosphere = new Atmosphere(this.ctx.caps.quality, 'night');
    this.scene.add(this.atmosphere.group);
    this.atmosphere.applyFog(this.scene);
    // Bake the sky into an environment map so PBR surfaces have something
    // real to reflect and to pick up bounce light from.
    this.atmosphere.bake(this.ctx.renderer, this.scene);
    this.onDispose(() => this.atmosphere.dispose());

    this.terrain = new Terrain({
      size: 240,
      segments: 110,
      seed: 15,
      relief: 3,
      frequency: 0.018,
      colour: 0x3b4a2a,
      accent: PALETTE.earth,
      // Flat immediately around the courtyard, rolling further out.
      shape: (x, z, height) => {
        const d = Math.hypot(x, z);
        return d < 22 ? height * 0.1 : height;
      },
    });
    this.scene.add(this.terrain.mesh);

    this.cradleAt.set(0, this.terrain.heightAt(0, 0), 0);

    // The courtyard: huts in a ring, lamps between them. It is night, so the
    // lamps are doing most of the lighting work.
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2 + 0.3;
      const r = 13;
      const at = new Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      at.y = this.terrain.heightAt(at.x, at.z);
      const hut = buildHut(at, Math.atan2(-at.x, -at.z), 0.9);
      this.scene.add(hut.group);

      if (i % 2 === 0) {
        const lampAt = new Vector3(Math.cos(a + 0.45) * (r - 4.5), 0, Math.sin(a + 0.45) * (r - 4.5));
        lampAt.y = this.terrain.heightAt(lampAt.x, lampAt.z);
        const shrine = buildShrine(lampAt, true);
        this.scene.add(shrine.group);
      }
    }

    // Govardhana on the horizon, so the place is identifiably Vraja even at night.
    const hill = buildGovardhana(1.4);
    hill.group.position.set(-30, this.terrain.heightAt(-30, -120) - 5, -120);
    this.scene.add(hill.group);

    // The cradle the child was left in.
    const cradle = new Mesh(cylinder(0.9, 0.7, 0.5, 10), mat({ colour: 0x6b4a2f, roughness: 0.9, flat: true }));
    cradle.position.copy(this.cradleAt).setY(this.cradleAt.y + 0.25);
    this.scene.add(cradle);

    // Putana, as an over-tall villager in mourning colours -- the shape is meant
    // to be slightly wrong for a nurse.
    this.putana = buildVillager({ scale: 1.9, seed: 3, cloth: 0x4a2233, skin: 0x8a6a5a });
    this.putana.root.position.copy(this.cradleAt);
    this.scene.add(this.putana.root);

    this.krsna = buildKrsna(0.42);
    this.scene.add(this.krsna.root);

    // A sickly light on her, so the player's eye stays where the timing is.
    const aura = new PointLight(0x8a4a6a, 5, 14, 2);
    aura.position.copy(this.cradleAt).setY(this.cradleAt.y + 3);
    this.putana.root.add(aura);
  }

  override enter(): void {
    this.ctx.hud.objective(
      'Putana Killed',
      'She is carrying you off. Hold while she breathes out — the bright band — and let go while she draws breath in.',
    );
    this.ctx.hud.hints(['LMB hold on the bright band']);
    this.updateMeters();
    this.ctx.hud.say(
      'A woman nobody recognised came smiling to the cradle, and everyone let her pick the child up.',
      7,
    );
  }

  private updateMeters(): void {
    const exhaling = this.isExhaling();
    this.ctx.hud.meter('breath', {
      label: exhaling ? 'Breathing out — hold' : 'Breathing in — let go',
      value: this.breath,
      colour: exhaling ? 'var(--marigold)' : 'var(--lotus)',
      urgent: exhaling,
    });
    this.ctx.hud.meter('drained', {
      label: 'Poison drawn off',
      value: this.drained,
      colour: 'var(--peacock)',
    });
    this.ctx.hud.meter('grip', {
      label: 'Your grip',
      value: this.grip,
      colour: 'var(--parchment)',
      urgent: this.grip < 0.35,
    });
  }

  private isExhaling(): boolean {
    return this.breath > 0.5;
  }

  override update(step: number): void {
    if (this.outcomeSent) return;
    const { input } = this.ctx;

    // She breathes faster as more is drawn out of her, so the window narrows
    // just as the player is getting used to it.
    const period = BREATH_BASE * (1 - this.drained * 0.42);
    this.breath = (this.breath + step / period) % 1;

    const exhaling = this.isExhaling();
    if (exhaling && !this.wasInWindow) this.ctx.audio.drum(90, 0.22, 0.3);
    this.wasInWindow = exhaling;

    const holding = input.isDown('hold') || input.isDown('act');
    this.punish = Math.max(0, this.punish - step);

    if (holding) {
      if (exhaling) {
        this.drained = Math.min(1, this.drained + step * 0.3);
        // Each tenth is a beat, so progress is audible as well as visible.
        const beat = Math.floor(this.drained * 10) % 2 === 0;
        if (beat !== this.lastBeatFlag) {
          this.lastBeatFlag = beat;
          this.ctx.audio.flute(Math.min(7, Math.floor(this.drained * 8)) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7, 0.3, 0.2);
        }
      } else if (this.punish <= 0) {
        this.punish = 0.35;
        this.grip = Math.max(0, this.grip - 0.09);
        this.ctx.audio.whoosh(220, 0.25, 0.16);
      }
    }

    // She climbs while she still has strength, and sags as it is taken.
    const climbRate = 5.5 * (1 - this.drained);
    this.altitude = damp(this.altitude, 26 * (1 - this.drained * 0.75), 1.4, step);
    this.altitude += climbRate * step * 0.12;

    const shake = this.drained * 0.5;
    this.putana.root.position.set(
      this.cradleAt.x + Math.sin(this.elapsed * 7) * shake,
      this.cradleAt.y + this.altitude,
      this.cradleAt.z + Math.cos(this.elapsed * 6.2) * shake,
    );
    this.putana.root.rotation.y = this.elapsed * 0.5;
    // Her chest swells and empties with the cycle, in step with the input window.
    const swell = 1 + Math.sin(this.breath * Math.PI * 2) * 0.09;
    this.putana.root.scale.set(swell, 1 - (1 - swell) * 0.5, swell);
    this.putana.pose(this.elapsed, this.drained * 0.6);

    // The child rides in her arms, in front of her chest.
    this.krsna.root.position.copy(this.putana.root.position);
    this.krsna.root.position.y += 2.1;
    this.krsna.root.position.x += Math.sin(this.putana.root.rotation.y) * 0.9;
    this.krsna.root.position.z += Math.cos(this.putana.root.rotation.y) * 0.9;
    this.krsna.root.rotation.y = this.putana.root.rotation.y + Math.PI;
    this.krsna.pose(this.elapsed * 0.8, 0);

    this.updateMeters();

    if (this.drained >= 1) this.win();
    else if (this.grip <= 0) this.lose();
  }

  private win(): void {
    if (this.outcomeSent) return;
    this.outcomeSent = true;
    this.ctx.audio.whoosh(120, 1.8, 0.34);
    this.ctx.hud.say(
      'What she brought to the cradle went back into her, and she fell out of her disguise on the way down.',
      7,
    );
    this.ctx.finish({ kind: 'victory', seconds: this.elapsed });
  }

  private lose(): void {
    if (this.outcomeSent) return;
    this.outcomeSent = true;
    this.ctx.finish({ kind: 'defeat', reason: 'Your grip failed' });
  }

  override render(_alpha: number, dt: number): void {
    // The camera pulls back and up as she climbs, so the courtyard shrinking is
    // the thing the player actually watches.
    const target = this.scratch.copy(this.krsna.root.position);
    const back = 5 + this.altitude * 0.16;
    const orbit = this.elapsed * 0.16;
    this.camera.position.set(
      target.x + Math.sin(orbit) * back,
      target.y + 1.6 + this.altitude * 0.06,
      target.z + Math.cos(orbit) * back,
    );
    this.camera.lookAt(target);
    this.atmosphere.follow(target);
    void dt;
  }
}

export function create(ctx: GameContext): SceneBase {
  return new Putana(ctx);
}
