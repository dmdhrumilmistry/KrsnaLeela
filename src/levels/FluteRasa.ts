import { Mesh, PointLight, Vector3 } from 'three';
import { SceneBase, type GameContext } from '../core/SceneBase';
import { Stage } from './Stage';
import { buildCow, buildVillager, type Figure } from '../world/Characters';
import { mat, sphere, torus } from '../core/Factory';
import type { FluteNote } from '../core/Audio';
import { PALETTE } from '../world/palette';
import { damp } from '../gameplay/Physics';

/**
 * Chapters 21 and 33 -- The Gopis Attracted by the Flute, and the Rasa Dance.
 *
 * The only pastime here with nothing to fight. The flute is played, and what it
 * does is gather things: the notes come in from the four sides and are answered
 * on the beat, and every clean answer brings the grove another step closer.
 * Fill the circle and it turns into the dance.
 *
 * Lanes are the four compass directions and the four arrow keys, so a note
 * drifting in from the left is answered with Left. Read as raw keys rather than
 * through the action map, because here they are notes, not movement.
 */

const LANES = [
  { code: 'ArrowUp', dir: new Vector3(0, 0, -1), note: 0 as FluteNote, label: '↑' },
  { code: 'ArrowRight', dir: new Vector3(1, 0, 0), note: 2 as FluteNote, label: '→' },
  { code: 'ArrowDown', dir: new Vector3(0, 0, 1), note: 4 as FluteNote, label: '↓' },
  { code: 'ArrowLeft', dir: new Vector3(-1, 0, 0), note: 5 as FluteNote, label: '←' },
] as const;

/** Where a note has to be answered, in world units from the player. */
const RING_RADIUS = 3.4;
const SPAWN_RADIUS = 26;
/** How far off the ring a press still counts. */
const HIT_WINDOW = 1.5;
const BEAT = 0.62;
/** Clean answers needed to open the dance. */
const RASA_TARGET = 24;
const DANCE_BEATS = 16;

type Phase = 'melody' | 'dance' | 'won';

interface Note {
  mesh: Mesh;
  lane: number;
  /** Distance remaining to the ring centre. */
  distance: number;
  live: boolean;
  judged: boolean;
}

interface Listener {
  figure: Figure;
  /** Resting spot, out in the grove. */
  home: Vector3;
  /** Spot in the circle, once gathered. */
  seat: Vector3;
  /** 0 at home, 1 fully gathered. */
  drawn: number;
}

class FluteRasa extends SceneBase {
  private stage!: Stage;
  private ring!: Mesh;
  private readonly notes: Note[] = [];
  private readonly listeners: Listener[] = [];
  private readonly centre = new Vector3();

  private phase: Phase = 'melody';
  private beatClock = 0;
  private beatIndex = 0;
  private clean = 0;
  private combo = 0;
  private bestCombo = 0;
  private missed = 0;
  private danceBeats = 0;
  private danceSpin = 0;
  private outcomeSent = false;
  private endTimer = 0;
  private scratch = new Vector3();

  override async load(): Promise<void> {

    this.stage = new Stage({
      quality: this.ctx.caps.quality,
      time: 'dusk',
      start: new Vector3(0, 0, 0),
      // Fixed, high, and looking down: the lanes have to be readable, which an
      // over-the-shoulder camera would not make them.
      camera: { distance: 15, height: 2.2, pitch: 0.78, minDistance: 12, maxDistance: 20 },
      noPlayer: false,
      grass: { count: 1800, seed: 26 },
      trees: { count: 60, seed: 30, minRadius: 30 },
      ground: {
        size: 180,
        segments: 120,
        seed: 51,
        relief: 2.6,
        frequency: 0.016,
        colour: 0x59703a,
        accent: PALETTE.earth,
        // Flat clearing in the middle: the dance floor.
        shape: (x, z, height) => (Math.hypot(x, z) < 24 ? height * 0.06 : height),
      },
    });
    this.scene.add(this.stage.group);
    // Sky -> cube map -> prefiltered environment. Every PBR surface in the level
    // lights from this; without it they fall back to flat ambient.
    this.stage.light(this.ctx.renderer, this.scene);
    this.onDispose(() => this.stage.dispose());

    this.centre.set(0, this.stage.ground.heightAt(0, 0), 0);
    // The player stands still for this one; the level is entirely in the timing.
    this.stage.player.teleport(this.centre.x, this.centre.y, this.centre.z);
    this.stage.player.freeze();

    this.ring = new Mesh(torus(RING_RADIUS, 0.08, 6, 48), mat({
      colour: PALETTE.marigold,
      roughness: 0.4,
      emissive: PALETTE.marigold,
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.5,
    }));
    this.ring.rotation.x = Math.PI / 2;
    this.ring.position.copy(this.centre).setY(this.centre.y + 0.14);
    this.scene.add(this.ring);

    const lamp = new PointLight(PALETTE.marigold, 12, 30, 2);
    lamp.position.copy(this.centre).setY(this.centre.y + 4);
    this.scene.add(lamp);

    // Everything that will come when called: gopis, cowherds, cows, deer.
    const spots = this.stage.terrain?.scatter(26, 88, 22, 60) ?? [];
    spots.forEach((spot, i) => {
      const kind = i % 4;
      const figure = kind === 3
        ? buildCow({ scale: 0.85, seed: i, colour: 0xd8c9a8 })
        : buildVillager({
          scale: 0.95,
          seed: i,
          cloth: [0xb0446a, 0x2f7d8c, 0xd08a2a][kind] ?? 0xb0446a,
          skin: PALETTE.sandstone,
        });
      figure.root.position.copy(spot);
      this.scene.add(figure.root);

      // Their seat in the circle, evenly spaced so a full gather looks composed.
      const a = (i / spots.length) * Math.PI * 2;
      const seatR = 8.5 + (i % 3) * 1.6;
      const seat = new Vector3(Math.cos(a) * seatR, 0, Math.sin(a) * seatR);
      seat.y = this.stage.ground.heightAt(seat.x, seat.z);

      this.listeners.push({ figure, home: spot.clone(), seat, drawn: 0 });
    });
  }

  override enter(): void {
    this.ctx.hud.objective(
      'The Flute and the Rasa Dance',
      'Notes come in from the four sides. Answer each one with its arrow as it reaches the ring. Fill the circle and the dance begins.',
    );
    this.ctx.hud.hints(['← ↑ → ↓ answer the note', 'Timing is the whole thing']);
    this.updateMeters();
    this.ctx.hud.say('He put the flute to his mouth, and everything in the grove stopped what it was doing.', 7);
  }

  private updateMeters(): void {
    if (this.phase === 'melody') {
      this.ctx.hud.meter('rasa', {
        label: `The grove gathers ${this.clean} / ${RASA_TARGET}`,
        value: this.clean / RASA_TARGET,
        colour: 'var(--marigold)',
      });
      this.ctx.hud.meter('combo', {
        label: this.combo > 1 ? `${this.combo} in a row` : 'Combo',
        value: Math.min(1, this.combo / 12),
        colour: 'var(--peacock)',
      });
      this.ctx.hud.meter('missed', {
        label: `Notes let fall ${this.missed} / 10`,
        value: 1 - this.missed / 10,
        colour: 'var(--lotus)',
        urgent: this.missed >= 7,
      });
    }
  }

  override update(step: number): void {
    if (this.outcomeSent) return;

    switch (this.phase) {
      case 'melody':
        this.updateMelody(step);
        break;
      case 'dance':
        this.updateDance(step);
        break;
      case 'won':
        this.endTimer += step;
        this.updateListeners(step);
        if (this.endTimer > 4) {
          this.outcomeSent = true;
          this.ctx.finish({ kind: 'victory', seconds: this.elapsed });
        }
        break;
      default:
        break;
    }

    this.stage.krsna.pose(this.elapsed, 0);
    // Flute raised to the mouth throughout.
    this.stage.krsna.root.rotation.y = this.phase === 'dance' ? this.danceSpin : 0;
    this.ring.scale.setScalar(1 + Math.sin(this.elapsed * (Math.PI / BEAT)) * 0.03);
  }

  /* ------------------------------------------------------------ the melody */

  private updateMelody(step: number): void {
    this.beatClock += step;
    if (this.beatClock >= BEAT) {
      this.beatClock -= BEAT;
      this.spawnNote(this.beatIndex);
      this.beatIndex += 1;
      this.ctx.audio.drum(96, 0.16, 0.22);
    }

    // Notes travel at exactly the speed that puts them on the ring one bar after
    // they spawn, so the rhythm is learnable rather than reactive.
    const travel = (SPAWN_RADIUS - RING_RADIUS) / (BEAT * 4);

    for (const note of this.notes) {
      if (!note.live) continue;
      note.distance -= travel * step;

      const lane = LANES[note.lane];
      if (!lane) continue;
      note.mesh.position.copy(this.centre)
        .addScaledVector(lane.dir, Math.max(0, note.distance))
        .setY(this.centre.y + 1.1);
      note.mesh.rotation.y += step * 3;

      if (!note.judged && note.distance < RING_RADIUS - HIT_WINDOW) {
        // Drifted past the window without an answer.
        note.judged = true;
        this.registerMiss();
      }
      if (note.distance < -2) {
        note.live = false;
        note.mesh.visible = false;
      }
    }

    for (let i = 0; i < LANES.length; i += 1) {
      const lane = LANES[i];
      if (!lane) continue;
      if (!this.ctx.input.wasKeyPressed(lane.code)) continue;

      // Judge the nearest unjudged note in that lane.
      let best: Note | null = null;
      let bestError = Infinity;
      for (const note of this.notes) {
        if (!note.live || note.judged || note.lane !== i) continue;
        const error = Math.abs(note.distance - RING_RADIUS);
        if (error < bestError) {
          bestError = error;
          best = note;
        }
      }

      if (best && bestError <= HIT_WINDOW) {
        best.judged = true;
        best.live = false;
        best.mesh.visible = false;
        this.registerHit(lane.note, bestError);
      } else {
        // Pressing a lane with nothing in it breaks the run: the level is about
        // playing the melody, not mashing.
        this.combo = 0;
        this.ctx.audio.whoosh(240, 0.18, 0.12);
      }
    }

    this.updateListeners(step);
    this.updateMeters();

    if (this.clean >= RASA_TARGET) this.beginDance();
    else if (this.missed >= 10) {
      this.outcomeSent = true;
      this.ctx.finish({ kind: 'defeat', reason: 'The melody came apart and the grove drifted off' });
    }
  }

  private registerHit(note: FluteNote, error: number): void {
    this.clean += 1;
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    // Cleaner timing gets a longer, louder note.
    const quality = 1 - error / HIT_WINDOW;
    this.ctx.audio.flute(note, 0.4 + quality * 0.35, 0.2 + quality * 0.16);
    if (this.combo > 0 && this.combo % 6 === 0) this.ctx.hud.toast(`${this.combo} in a row`, 1.2);
  }

  private registerMiss(): void {
    this.missed += 1;
    this.combo = 0;
    this.ctx.audio.whoosh(180, 0.24, 0.14);
  }

  private spawnNote(index: number): void {
    // A fixed pattern rather than a random one, so it can be learned. The
    // sequence walks around the compass with an occasional double-back.
    const laneIndex = index % 3 === 2
      ? (index * 3 + 1) % LANES.length
      : index % LANES.length;
    const lane = LANES[laneIndex];
    if (!lane) return;

    const reused = this.notes.find((n) => !n.live);
    if (reused) {
      reused.lane = laneIndex;
      reused.distance = SPAWN_RADIUS;
      reused.live = true;
      reused.judged = false;
      reused.mesh.visible = true;
      return;
    }

    // A lotus bud, which is a nicer note-head than an arrow.
    const mesh = new Mesh(sphere(0.5, 10), mat({
      colour: PALETTE.lotus,
      roughness: 0.4,
      emissive: PALETTE.lotus,
      emissiveIntensity: 0.7,
    }));
    mesh.scale.set(1, 1.4, 1);
    this.scene.add(mesh);
    this.notes.push({ mesh, lane: laneIndex, distance: SPAWN_RADIUS, live: true, judged: false });
  }

  /** Draws the grove in towards the circle in proportion to progress. */
  private updateListeners(step: number): void {
    const pull = this.phase === 'melody' ? this.clean / RASA_TARGET : 1;

    for (const listener of this.listeners) {
      listener.drawn = damp(listener.drawn, pull, 1.4, step);
      const pos = listener.figure.root.position;
      this.scratch.copy(listener.home).lerp(listener.seat, listener.drawn);

      if (this.phase !== 'melody') {
        // In the dance the circle turns, so seats orbit the centre.
        const a = Math.atan2(this.scratch.z, this.scratch.x) + this.danceSpin;
        const r = Math.hypot(this.scratch.x, this.scratch.z);
        this.scratch.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        this.scratch.y = this.stage.ground.heightAt(this.scratch.x, this.scratch.z);
      }

      pos.lerp(this.scratch, Math.min(1, step * 3));
      pos.y = this.stage.ground.heightAt(pos.x, pos.z);
      // Everyone faces the middle.
      listener.figure.root.rotation.y = Math.atan2(this.centre.x - pos.x, this.centre.z - pos.z);
      listener.figure.pose(this.elapsed, listener.drawn * (this.phase === 'melody' ? 0.4 : 0.9));
    }
  }

  /* ------------------------------------------------------------- the dance */

  private beginDance(): void {
    this.phase = 'dance';
    this.danceBeats = 0;
    this.beatClock = 0;
    this.ctx.hud.removeMeter('rasa');
    this.ctx.hud.removeMeter('combo');
    this.ctx.hud.removeMeter('missed');
    this.ctx.hud.toast('The circle closes', 2.6);
    this.ctx.hud.objective(
      'The Flute and the Rasa Dance',
      'The circle is formed and turning. Keep the beat — any arrow, on the beat — until the night has had enough of it.',
    );
    this.ctx.hud.hints(['Any arrow, on the beat']);
    this.ctx.hud.say('The circle formed itself on the sand by the river, and the night made room for it.', 7);

    for (const note of this.notes) {
      note.live = false;
      note.mesh.visible = false;
    }
  }

  private updateDance(step: number): void {
    this.beatClock += step;
    this.danceSpin += step * (0.35 + this.danceBeats * 0.02);

    const beatDue = this.beatClock >= BEAT;
    if (beatDue) {
      this.beatClock -= BEAT;
      this.ctx.audio.drum(88, 0.22, 0.26);
    }

    // Window is centred on the beat, either side.
    const distanceToBeat = Math.min(this.beatClock, BEAT - this.beatClock);
    const onBeat = distanceToBeat < 0.16;

    this.ctx.hud.meter('beat', {
      label: onBeat ? 'Now' : 'Keep time',
      value: 1 - distanceToBeat / (BEAT / 2),
      colour: onBeat ? 'var(--marigold)' : 'var(--peacock)',
      urgent: onBeat,
    });
    this.ctx.hud.meter('dance', {
      label: `The dance holds ${this.danceBeats} / ${DANCE_BEATS}`,
      value: this.danceBeats / DANCE_BEATS,
      colour: 'var(--lotus)',
    });

    const pressed = LANES.some((lane) => this.ctx.input.wasKeyPressed(lane.code));
    if (pressed) {
      if (onBeat) {
        this.danceBeats += 1;
        this.ctx.audio.flute(((this.danceBeats * 2) % 8) as FluteNote, 0.42, 0.24);
        this.stage.rig.addShake(0.06);
      } else {
        // Off the beat the circle loses a step rather than ending.
        this.danceBeats = Math.max(0, this.danceBeats - 1);
        this.ctx.audio.whoosh(200, 0.2, 0.12);
      }
    }

    this.updateListeners(step);

    if (this.danceBeats >= DANCE_BEATS) {
      this.phase = 'won';
      this.endTimer = 0;
      this.ctx.hud.removeMeter('beat');
      this.ctx.hud.removeMeter('dance');
      this.ctx.hud.say('Nobody in the circle could say afterwards how long the night had been.', 7);
    }
  }

  override render(_alpha: number, dt: number): void {
    // Locked overhead on the clearing: the lanes are the level, and they have to
    // stay readable, so the player does not get to move the camera off them.
    this.stage.render(this.camera, dt, this.ctx.input, this.centre);
  }
}

export function create(ctx: GameContext): SceneBase {
  return new FluteRasa(ctx);
}
