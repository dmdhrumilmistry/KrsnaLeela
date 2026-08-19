import { Group, Mesh, Vector3 } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { float, mix, mx_noise_float, positionLocal, positionWorld, time, uniform, vec3 } from 'three/tsl';
import { SceneBase, type GameContext } from '../core/SceneBase';
import { Atmosphere } from '../world/Atmosphere';
import { cylinder, mat, rock, torus } from '../core/Factory';
import { buildKrsna } from '../world/Characters';
import { PALETTE } from '../world/palette';
import { damp } from '../gameplay/Physics';

/**
 * Chapter 7 -- The Salvation of Trnavarta.
 *
 * A demon in the shape of a whirlwind carries the child off. You are inside the
 * column, and the way out is not to escape it: it is to become heavier than the
 * wind can hold. Weight is the whole mechanic, and it costs steering, so the
 * level is a running trade between control and progress.
 *
 * Vertical, so there is no terrain and no walking -- the controller is bypassed
 * entirely and the child is flown directly.
 */

const COLUMN_RADIUS = 9;
/** Height the whirlwind starts at and is dragged down from. */
const START_ALTITUDE = 120;
const GROUND_Y = 0;

interface Debris {
  mesh: Mesh;
  angle: number;
  radius: number;
  /** World height. */
  y: number;
  spin: Vector3;
  /** Vertical gap the player can pass through, in radians around the ring. */
  gapAngle: number;
  gapWidth: number;
  passed: boolean;
}

class Trnavarta extends SceneBase {
  private atmosphere!: Atmosphere;
  private krsna!: ReturnType<typeof buildKrsna>;
  private column!: Mesh;
  private dust!: Group;

  /** Player position within the column: angle and radius, plus world height. */
  private angle = 0;
  private radius = 0;
  private altitude = START_ALTITUDE;
  private lateral = new Vector3();

  /** 0 = light and nimble, 1 = immovably heavy. */
  private weight = 0;
  private health = 3;
  private invulnerable = 0;
  private outcomeSent = false;
  private descent = 0;

  private readonly debris: Debris[] = [];
  private spawnTimer = 0;
  private readonly windPower = uniform(float(1));
  private scratch = new Vector3();

  override async load(): Promise<void> {

    this.atmosphere = new Atmosphere(this.ctx.caps.quality, 'dusk');
    this.scene.add(this.atmosphere.group);
    this.atmosphere.applyFog(this.scene);
    // Bake the sky into an environment map so PBR surfaces have something
    // real to reflect and to pick up bounce light from.
    this.atmosphere.bake(this.ctx.renderer, this.scene);
    this.onDispose(() => this.atmosphere.dispose());

    // The ground exists only to be seen approaching from above.
    const ground = new Mesh(
      cylinder(320, 320, 2, 40),
      mat({ colour: PALETTE.earth, roughness: 0.96, flat: true }),
    );
    ground.position.y = GROUND_Y - 1;
    this.scene.add(ground);

    for (let i = 0; i < 40; i += 1) {
      const a = (i / 40) * Math.PI * 2;
      const r = 40 + (i % 7) * 22;
      const hut = new Mesh(rock(4 + (i % 3), 0), mat({ colour: PALETTE.sandstone, roughness: 0.95, flat: true }));
      hut.position.set(Math.cos(a) * r, GROUND_Y + 1, Math.sin(a) * r);
      this.scene.add(hut);
    }

    // The whirlwind itself: a tall cone of scrolling noise, transparent enough
    // to see the debris rings through, opaque enough to feel enclosing.
    const windMat = new MeshStandardNodeMaterial();
    windMat.transparent = true;
    windMat.depthWrite = false;
    windMat.roughness = 1;

    const swirl = mx_noise_float(vec3(
      positionWorld.x.mul(0.09).add(time.mul(1.6)),
      positionWorld.y.mul(0.04).sub(time.mul(2.4)),
      positionWorld.z.mul(0.09),
    ));
    const grit = swirl.mul(0.5).add(0.5);
    windMat.colorNode = mix(vec3(0.42, 0.31, 0.21), vec3(0.68, 0.54, 0.38), grit);
    windMat.opacityNode = grit.mul(0.34).add(0.1).mul(this.windPower);
    // Twist the surface as it rises, so the column reads as rotating.
    windMat.positionNode = positionLocal.add(vec3(
      swirl.mul(1.6),
      0,
      swirl.mul(1.6),
    ));

    this.column = new Mesh(cylinder(COLUMN_RADIUS * 2.4, COLUMN_RADIUS * 0.7, START_ALTITUDE * 1.5, 26), windMat);
    this.column.position.y = START_ALTITUDE * 0.6;
    this.scene.add(this.column);
    this.onDispose(() => windMat.dispose());

    this.dust = new Group();
    this.scene.add(this.dust);

    this.krsna = buildKrsna(0.55);
    this.scene.add(this.krsna.root);

    this.angle = 0;
    this.radius = COLUMN_RADIUS * 0.4;
  }

  override enter(): void {
    this.ctx.hud.objective(
      'The Salvation of Trnavarta',
      'You are inside the column. Steer through the gaps in the debris, and hold to grow heavy — heavy enough that the wind cannot keep you up.',
    );
    this.ctx.hud.hints(['WASD steer', 'LMB hold to grow heavy']);
    this.updateMeters();
    this.ctx.hud.say('The dust closed over the courtyard and took the child up with it.', 6);
  }

  private updateMeters(): void {
    this.ctx.hud.meter('weight', {
      label: 'Weight',
      value: this.weight,
      colour: 'var(--marigold)',
    });
    this.ctx.hud.meter('altitude', {
      label: `Altitude ${Math.round(this.altitude)} m`,
      value: this.altitude / START_ALTITUDE,
      colour: 'var(--peacock)',
    });
    this.ctx.hud.meter('health', {
      label: 'Grip',
      value: this.health / 3,
      colour: 'var(--lotus)',
      urgent: this.health <= 1,
    });
  }

  override update(step: number): void {
    if (this.outcomeSent) return;
    const { input } = this.ctx;
    this.invulnerable = Math.max(0, this.invulnerable - step);

    // Weight builds while held and bleeds off when released, so it has to be
    // maintained through the debris rather than banked once.
    const wants = input.isDown('hold') || input.isDown('act');
    this.weight = Math.max(0, Math.min(1, this.weight + (wants ? step * 0.42 : -step * 0.55)));

    // Heavy means sluggish. This is the trade the level is built on.
    const agility = 1 - this.weight * 0.72;
    this.angle += input.move.x * step * 2.6 * agility;
    this.radius = Math.max(
      0,
      Math.min(COLUMN_RADIUS, this.radius - input.move.y * step * 9 * agility),
    );

    // The whirlwind lifts, and weight drags it down. Above 0.55 the net is
    // downward, which is the threshold the player has to learn to hold.
    const lift = 6.5 * (1 - this.weight * 1.85);
    this.altitude = Math.max(GROUND_Y, this.altitude + lift * step);
    this.descent = -lift;

    this.windPower.value = damp(this.windPower.value, 1 - this.weight * 0.55, 3, step);

    const x = Math.cos(this.angle) * this.radius;
    const z = Math.sin(this.angle) * this.radius;
    this.lateral.set(x, this.altitude, z);
    this.krsna.root.position.copy(this.lateral);
    // Tumbling, not walking.
    this.krsna.root.rotation.set(
      Math.sin(this.elapsed * 3.1) * 0.4,
      this.angle + Math.PI / 2,
      Math.cos(this.elapsed * 2.4) * 0.5 - this.weight * 0.5,
    );
    this.krsna.pose(this.elapsed * 0.6, 0);

    this.column.position.y = this.altitude * 0.6 + 10;
    this.column.rotation.y += step * 1.8;

    this.updateDebris(step);
    this.updateMeters();

    if (this.altitude <= GROUND_Y + 1.2) this.win();
  }

  private updateDebris(step: number): void {
    this.spawnTimer -= step;
    if (this.spawnTimer <= 0) {
      // Rings arrive faster the lower you get, so the run tightens as it ends.
      this.spawnTimer = 1.5 + (this.altitude / START_ALTITUDE) * 1.4;
      this.spawnRing();
    }

    for (const d of this.debris) {
      d.angle += step * 1.3;
      // Debris falls; the player descends into it.
      d.y -= step * 4;
      d.mesh.rotation.x += d.spin.x * step;
      d.mesh.rotation.y += d.spin.y * step;
      d.mesh.rotation.z += d.spin.z * step;
      d.mesh.position.set(
        Math.cos(d.angle) * d.radius,
        d.y,
        Math.sin(d.angle) * d.radius,
      );

      // A ring is only dangerous while it is level with the player.
      const gap = Math.abs(d.y - this.altitude);
      if (!d.passed && gap < 1.6) {
        d.passed = true;
        const relative = normaliseAngle(this.angle - d.gapAngle);
        const safe = Math.abs(relative) < d.gapWidth && Math.abs(d.radius - this.radius) > 2.2;
        if (!safe && Math.abs(d.radius - this.radius) < 2.6) {
          this.hurt('The debris catches you');
        }
      }
      if (d.y < GROUND_Y - 6) d.mesh.visible = false;
    }
  }

  private spawnRing(): void {
    const count = 7;
    const gapAngle = normaliseAngle(this.elapsed * 2.1);
    const gapWidth = 0.62;
    const radius = 2.5 + ((this.debris.length * 37) % 5) * 1.4;

    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      if (Math.abs(normaliseAngle(a - gapAngle)) < gapWidth) continue;

      const reused = this.debris.find((d) => !d.mesh.visible);
      const mesh = reused?.mesh ?? new Mesh(
        (this.debris.length % 3 === 0 ? rock(1.1, 0) : torus(0.9, 0.3, 6, 10)),
        mat({ colour: PALETTE.earth, roughness: 0.94, flat: true }),
      );
      mesh.visible = true;
      if (!reused) this.dust.add(mesh);

      const entry: Debris = {
        mesh,
        angle: a,
        radius,
        y: this.altitude + 34,
        spin: new Vector3(1.4, 2.1, 0.9),
        gapAngle,
        gapWidth,
        passed: false,
      };
      if (reused) Object.assign(reused, entry);
      else this.debris.push(entry);
    }
  }

  private hurt(reason: string): void {
    if (this.invulnerable > 0 || this.outcomeSent) return;
    this.invulnerable = 1.2;
    this.health -= 1;
    this.updateMeters();
    this.ctx.audio.drum(64, 0.5, 0.45);
    // A hit costs weight as well as grip, which is the real punishment.
    this.weight = Math.max(0, this.weight - 0.35);

    if (this.health <= 0) {
      this.outcomeSent = true;
      this.ctx.finish({ kind: 'defeat', reason: 'The whirlwind shakes you loose' });
    } else {
      this.ctx.hud.say(reason, 2);
    }
  }

  private win(): void {
    if (this.outcomeSent) return;
    this.outcomeSent = true;
    this.ctx.audio.whoosh(160, 1.6, 0.34);
    this.ctx.hud.say(
      'The demon could not carry the weight, and could not put it down either. He came apart on the rocks below.',
      7,
    );
    this.ctx.finish({ kind: 'victory', seconds: this.elapsed });
  }

  override render(_alpha: number, dt: number): void {
    // Fixed frame that rides the child: an orbit camera in a vortex is unusable.
    const look = this.scratch.copy(this.lateral);
    const behind = 7 + this.weight * 2;
    this.camera.position.set(
      look.x - Math.cos(this.angle) * behind,
      look.y + 2.6 + this.descent * 0.1,
      look.z - Math.sin(this.angle) * behind,
    );
    this.camera.lookAt(look.x, look.y + 0.4, look.z);
    this.atmosphere.follow(look);
    void dt;
  }
}

/** Wraps an angle into (-pi, pi]. */
function normaliseAngle(a: number): number {
  let x = a % (Math.PI * 2);
  if (x > Math.PI) x -= Math.PI * 2;
  if (x < -Math.PI) x += Math.PI * 2;
  return x;
}

export function create(ctx: GameContext): SceneBase {
  return new Trnavarta(ctx);
}
